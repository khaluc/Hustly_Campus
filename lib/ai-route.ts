import { createHmac } from "node:crypto";
import { db, unavailable } from "./db";
import { ai } from "./server";

// The API key stays in the server runtime. Limit public usage across Vercel instances.
export async function POST(req: Request) {
  const env = {
    AI_API_KEY: process.env.AI_API_KEY,
    AI_MODEL: process.env.AI_MODEL,
    AI_BASE_URL: process.env.AI_BASE_URL,
  };
  if (
    process.env.VERCEL_ENV === "production" &&
    env.AI_API_KEY &&
    env.AI_MODEL
  ) {
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin)
      return Response.json({}, { status: 403 });
    if (!db) return unavailable();
    const ip =
      req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
      "unavailable";
    const bucket = createHmac("sha256", env.AI_API_KEY)
      .update(Math.floor(Date.now() / 60000) + ":" + ip)
      .digest("hex");
    try {
      const rows = await db`with expired as (
        delete from hustly_private.ai_requests where created_at<now()-interval '10 minutes'
      ) insert into hustly_private.ai_requests as counter (bucket,hits) values (${bucket},1)
      on conflict (bucket) do update set hits=counter.hits+1 where counter.hits<20
      returning hits`;
      if (!rows.length)
        return Response.json(
          { error: "Bạn đã gửi nhiều yêu cầu AI. Hãy thử lại sau một phút." },
          { status: 429, headers: { "Retry-After": "60" } },
        );
    } catch {
      return unavailable();
    }
  }
  return ai(req, env);
}
