import { ai } from "@/lib/server";
export function POST(req: Request) {
  return ai(req, {
    AI_API_KEY: process.env.AI_API_KEY,
    AI_MODEL: process.env.AI_MODEL,
    AI_BASE_URL: process.env.AI_BASE_URL,
  });
}
