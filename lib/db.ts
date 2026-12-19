import postgres from "postgres";

// Supabase's transaction pooler doesn't support session-scoped statements.
const url = process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL;
export const db = url
  ? postgres(url, {
      ssl: ["localhost", "127.0.0.1"].includes(new URL(url).hostname)
        ? false
        : "require",
      prepare: false,
      max: 2,
      idle_timeout: 15,
      connect_timeout: 8,
    })
  : null;

export function unavailable() {
  return Response.json(
    { error: "Chưa thể kết nối cơ sở dữ liệu. Vui lòng thử lại." },
    { status: 503 },
  );
}
