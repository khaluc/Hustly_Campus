import postgres from "postgres";
import { readFile } from "node:fs/promises";
const url = process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL;
if (!url) throw new Error("POSTGRES_URL is required");
const db = postgres(url, {
  ssl: ["localhost", "127.0.0.1"].includes(new URL(url).hostname)
    ? false
    : "require",
  max: 1,
  connect_timeout: 10,
  prepare: false,
  onnotice: () => {},
});
try {
  const files = ["202612180001_campus.sql", "202612180002_ai_requests.sql"];
  await db.begin(async (sql) => {
    for (const file of files) {
      const migration = await readFile(
        new URL("../supabase/migrations/" + file, import.meta.url),
        "utf8",
      );
      for (const statement of migration.split(";").filter((s) => s.trim()))
        await sql.unsafe(statement);
    }
  });
  const rows =
    await db`select tablename,rowsecurity from pg_tables where schemaname='hustly_private'`;
  if (rows.length !== 4 || rows.some((t) => !t.rowsecurity))
    throw Error("schema");
  console.log(
    "Verified private tables with RLS:",
    rows.map((t) => t.tablename).join(", "),
  );
} catch (error) {
  console.error("Migration failed:", error.code || "check database settings");
  process.exitCode = 1;
} finally {
  await db.end();
}
