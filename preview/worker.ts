import { ai } from "../lib/server";
import { campaign } from "../lib/campaign-server";
declare const hallArtwork: string,
  mentorArtwork: string,
  campusArtwork: string,
  bundle: string,
  css: string,
  icon: string;
const html =
  '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hustly Campus · Từ giảng đường, vươn ra thế giới</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/app.css"></head><body><div id="app"></div><script src="/app.js" defer></script></body></html>';
function serve(body: string, type: string) {
  return new Response(body, {
    headers: {
      "Content-Type": type + "; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
    },
  });
}
const worker = {
  async fetch(req: Request, env: Parameters<typeof ai>[1]) {
    const path = new URL(req.url).pathname;
    if (path === "/api/attendance") return Response.json({ local: true });
    if (path === "/api/campaign") return campaign(req);
    if (
      req.method === "POST" &&
      [
        "/api/ai/assistant",
        "/api/ai/peers",
        "/api/ai/planner",
        "/api/ai/event-plan",
        "/api/ai/recommendations",
      ].includes(path)
    )
      return ai(req, env);
    const artwork =
      path === "/mentors.webp"
        ? mentorArtwork
        : path === "/workshop-hall.webp"
          ? hallArtwork
          : path === "/campus-poster.webp"
            ? campusArtwork
            : null;
    if (artwork)
      return new Response(
        Uint8Array.from(atob(artwork), (c) => c.charCodeAt(0)),
        {
          headers: {
            "Content-Type": "image/webp",
            "Cache-Control": "public, max-age=3600",
          },
        },
      );
    if (path === "/app.js") return serve(bundle, "text/javascript");
    if (path === "/app.css") return serve(css, "text/css");
    if (path === "/icon.svg" || path === "/favicon.ico")
      return serve(icon, "image/svg+xml");
    return serve(html, "text/html");
  },
};
export default worker;
