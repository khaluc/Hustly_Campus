import { campaign, type RecordData } from "@/lib/campaign-server";
import { db, unavailable } from "@/lib/db";

export async function POST(req: Request) {
  const sql = db;
  if (!sql) return campaign(req);
  try {
    return await campaign(req, (code, run) =>
      sql.begin(async (tx) => {
        const store = new Map<string, RecordData>();
        if (code) {
          const [row] =
            await tx`select payload from hustly_private.campaigns where code=${code} for update`;
          if (row)
            store.set(code, {
              ...row.payload,
              hits: new Set(row.payload.hits),
            });
        } else {
          await tx`delete from hustly_private.campaigns where expires_at <= now()`;
          const [usage] =
            await tx`select count(*)::int as n from hustly_private.campaigns`;
          if (usage.n >= 600) return Response.json({}, { status: 429 });
        }
        const response = run(store);
        if (code && !store.has(code))
          await tx`delete from hustly_private.campaigns where code=${code}`;
        for (const [key, row] of store) {
          if (!response.ok) break;
          const value = JSON.stringify({ ...row, hits: [...row.hits] });
          await tx`insert into hustly_private.campaigns (code,expires_at,payload)
          values (${key},${new Date(row.expires)},${value}::text::jsonb)
          on conflict(code) do update set payload=excluded.payload`;
        }
        return response;
      }),
    );
  } catch {
    return unavailable();
  }
}
