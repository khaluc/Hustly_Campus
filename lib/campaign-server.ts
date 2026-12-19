import { callSchema, type Metrics, type Shared, type Step } from "./promotion";
import { fromLink } from "./share";
// Opaque demo capabilities. No account data or private draft is stored.
export type RecordData = Shared & { owner: string; hits: Set<string> };
const store = new Map<string, RecordData>();
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export type CampaignStorage = (
  code: string | undefined,
  run: (rows: Map<string, RecordData>) => Response,
) => Promise<Response>;
export async function campaign(req: Request, storage?: CampaignStorage) {
  if (req.method !== "POST") return json({}, 405);
  const raw = await req.text();
  if (raw.length > 52000) return json({}, 413);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({}, 400);
  }
  const parsed = callSchema.safeParse(body);
  if (!parsed.success) return json({}, 400);
  const input = parsed.data;
  const run = (store: Map<string, RecordData>) => {
    const now = Date.now();
    for (const [k, v] of store) if (v.expires <= now) store.delete(k);
    if (input.action === "create") {
      if (store.size >= 600) return json({}, 429);
      const data = input.data;
      if (data.type === "event" && !fromLink(data.eventId, data.fragment))
        return json({}, 400);
      const code = crypto.randomUUID(),
        owner = crypto.randomUUID();
      const expires = Math.min(
        now + 7 * 86400000,
        data.type === "sponsor" ? Date.parse(data.start) : Infinity,
      );
      if (expires <= now) return json({}, 400);
      store.set(code, { owner, data, expires, hits: new Set() });
      return json({ code, owner });
    }
    const row = store.get(input.code);
    if (!row)
      return input.action === "revoke" ? json({ ok: true }) : json({}, 404);
    if (input.action === "revoke") {
      if (row.owner !== input.owner) return json({}, 403);
      store.delete(input.code);
      return json({ ok: true });
    }
    if (input.action === "reply") {
      if (row.data.type !== "sponsor") return json({}, 400);
      row.decision ??= input.answer;
      return json({ decision: row.decision });
    }
    if (input.action === "hit") {
      if (row.data.type === "sponsor" || row.hits.size >= 20000)
        return json({}, 400);
      row.hits.add([input.via, input.step, input.session].join(":"));
      return json({ ok: true });
    }
    const metrics: Metrics = {};
    if (input.owner === row.owner)
      for (const v of row.hits) {
        const [via, step] = v.split(":") as [keyof Metrics, Step];
        const count = (metrics[via] ??= {
          open: 0,
          register: 0,
          trial: 0,
          plan: 0,
        });
        count[step]++;
      }
    return json({
      data: row.data,
      expires: row.expires,
      decision: row.decision,
      metrics: input.owner === row.owner ? metrics : undefined,
    });
  };
  return storage
    ? storage(input.action === "create" ? undefined : input.code, run)
    : run(store);
}
