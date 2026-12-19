import { createHash } from "node:crypto";
import { z } from "zod";
import { db, unavailable } from "@/lib/db";
import { fromLink } from "@/lib/share";

const request = z
  .object({
    action: z.enum([
      "publish",
      "get",
      "register",
      "cancel",
      "attend",
      "hide",
      "show",
    ]),
    id: z.string().regex(/^[a-z0-9-]{1,64}-[a-f0-9]{8}$/),
    visitor: z.uuid(),
    owner: z.uuid().optional(),
    fragment: z.string().max(48000).optional(),
    ticket: z.uuid().optional(),
    ref: z
      .string()
      .regex(/^(direct|friend|club|club-[0-8])$/)
      .optional(),
  })
  .strict();
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const json = (v: unknown, status = 200) =>
  Response.json(v, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(req: Request) {
  if (!db) return json({ local: true });
  try {
    const raw = await req.text();
    if (raw.length > 50000) return json({}, 413);
    const parsed = request.safeParse(JSON.parse(raw));
    if (!parsed.success) return json({}, 400);
    const { action, id, owner, fragment, ticket, ref, visitor } = parsed.data;
    const who = hash(id + ":" + visitor);
    if (action === "publish") {
      const e = fragment && fromLink(id, fragment);
      if (!e || !fragment || Date.parse(e.registrationDeadline) <= Date.now())
        return json({}, 400);
      const key = crypto.randomUUID();
      const created =
        await db`insert into hustly_private.events (id,owner_hash,fragment)
          values (${id},${hash(key)},${fragment}) on conflict do nothing returning id`;
      return created.length
        ? json({ owner: key, count: 0, rows: [] })
        : json({}, 409);
    }
    return await db.begin(async (sql) => {
      // Serialize registration, cancellation and check-in for this event only.
      const [event] =
        await sql`select * from hustly_private.events where id=${id} for update`;
      if (!event) return json({ missing: true }, 404);
      const organizer = !!owner && hash(owner) === event.owner_hash;
      if ((owner || ["attend", "hide", "show"].includes(action)) && !organizer)
        return json({}, 403);
      if (action === "hide" || action === "show") {
        event.hidden = action === "hide";
        await sql`update hustly_private.events set hidden=${event.hidden} where id=${id}`;
      }
      if (event.hidden && !organizer) return json({ hidden: true });
      const e = fromLink(id, event.fragment);
      if (!e) return json({}, 409);
      if (action === "register") {
        const [state] =
          await sql`select count(*)::int as n, bool_or(visitor_hash=${who}) as mine from hustly_private.tickets where event_id=${id}`;
        if (
          !state.mine &&
          (event.hidden ||
            state.n >= e.capacity ||
            Date.parse(e.registrationDeadline) <= Date.now())
        )
          return json({ error: "Sự kiện đã đóng hoặc hết chỗ." }, 409);
        await sql`insert into hustly_private.tickets (event_id,visitor_hash,referral)
          values (${id},${who},${ref || "direct"}) on conflict do nothing`;
      }
      if (action === "cancel") {
        const rows =
          await sql`delete from hustly_private.tickets where event_id=${id} and visitor_hash=${who} and attended_at is null returning ticket`;
        if (!rows.length)
          return json({ error: "Không thể hủy vé. Vui lòng tải lại." }, 409);
      }
      if (action === "attend") {
        if (!ticket || event.hidden) return json({}, 400);
        const rows =
          await sql`update hustly_private.tickets set attended_at=coalesce(attended_at,now()) where event_id=${id} and ticket=${ticket} returning ticket`;
        if (!rows.length) return json({ error: "Vé không còn hiệu lực." }, 409);
      }
      const [total] =
        await sql`select count(*)::int as n from hustly_private.tickets where event_id=${id}`;
      const rows =
        await sql`select ticket,referral as ref,visitor_hash=${who} as mine,
        registered_at as registered, attended_at as attended from hustly_private.tickets
        where event_id=${id} and (${organizer} or visitor_hash=${who}) order by registered_at`;
      return json({
        count: total.n,
        fragment: event.fragment,
        hidden: event.hidden,
        rows,
      });
    });
  } catch (err) {
    return err instanceof SyntaxError ? json({}, 400) : unavailable();
  }
}
