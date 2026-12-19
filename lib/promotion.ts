import { z } from "zod";
import { type Activity, type State } from "./model";
export const channels = {
  school: "Fanpage trường",
  group: "Nhóm CLB",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  campus: "Hustly Campus",
  poster: "Poster QR",
} as const;
export type Channel = keyof typeof channels;
export const viaSchema = z.enum(
  Object.keys(channels) as [Channel, ...Channel[]],
);
export const stepSchema = z.enum(["open", "register", "trial", "plan"]);
export type Step = z.infer<typeof stepSchema>;
export const eventLinkSchema = z
  .object({
    type: z.literal("event"),
    eventId: z.string().max(80),
    fragment: z.string().max(48000),
  })
  .strict();
export const sponsorSchema = z
  .object({
    type: z.literal("sponsor"),
    title: z.string().trim().min(1).max(180),
    summary: z.string().max(1600),
    kind: z.string().max(40),
    audience: z.string().max(180),
    capacity: z.number().int().positive().max(2000),
    start: z.iso.datetime({ offset: true }),
    location: z.string().max(180),
    name: z.string().max(100),
    terms: z.string().max(500),
    amount: z.number().int().min(0).max(1e9),
  })
  .strict();
export const payloadSchema = z.discriminatedUnion("type", [
  eventLinkSchema,
  sponsorSchema,
  z.object({ type: z.literal("trial") }).strict(),
]);
export type Payload = z.infer<typeof payloadSchema>;
export type Key = { code: string; owner: string };
export type Metrics = Partial<Record<Channel, Record<Step, number>>>;
export type Shared = {
  data: Payload;
  decision?: "yes" | "no";
  expires: number;
  metrics?: Metrics;
};
export const callSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), data: payloadSchema }).strict(),
  z
    .object({
      action: z.literal("get"),
      code: z.uuid(),
      owner: z.uuid().optional(),
    })
    .strict(),
  z
    .object({ action: z.literal("revoke"), code: z.uuid(), owner: z.uuid() })
    .strict(),
  z
    .object({
      action: z.literal("reply"),
      code: z.uuid(),
      answer: z.enum(["yes", "no"]),
    })
    .strict(),
  z
    .object({
      action: z.literal("hit"),
      code: z.uuid(),
      via: viaSchema,
      step: stepSchema,
      session: z.uuid(),
    })
    .strict(),
]);
export async function request(input: z.infer<typeof callSchema>) {
  const res = await fetch("/api/campaign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(8500),
    keepalive: input.action === "hit" || input.action === "revoke",
  });
  if (!res.ok)
    throw Error(
      res.status === 404
        ? "Liên kết đã hết hạn hoặc bị thu hồi."
        : "Không thể cập nhật liên kết. Vui lòng thử lại.",
    );
  return await res.json();
}
function issued(s: State) {
  const keys: Key[] = [];
  for (const [id, key] of Object.entries(s.campaigns ?? {}))
    if (
      id === "trial" ||
      s.events.some((e) => e.id === id && e.status === "published")
    )
      keys.push(key);
  for (const net of [s.studio?.network, ...Object.values(s.partnerships ?? {})])
    for (const x of net?.invites ?? [])
      if (x.publicLink) keys.push(x.publicLink);
  return keys;
}
export function revokeRemoved(before: State, after: State) {
  const remaining = new Set(issued(after).map((k) => k.code));
  for (const k of issued(before))
    if (!remaining.has(k.code))
      void request({ action: "revoke", ...k }).catch(() => {});
}
export type Attribution = { code: string; via: Channel };
export function hit(
  source: Attribution | undefined,
  session: string,
  step: Step,
) {
  if (source)
    void request({
      action: "hit",
      code: source.code,
      via: source.via,
      session,
      step,
    }).catch(() => {});
}
export function link(key: Key, via: Channel) {
  return location.origin + "/p/" + key.code + "?via=" + via;
}
export function caption(via: Channel, e?: Activity) {
  const title = e ? e.title : "CLB đang lên kế hoạch cho sự kiện tiếp theo?";
  const message = e
    ? "Dành cho " + e.audience + " · " + e.location + "."
    : "Dùng thử Hustly Campus để tạo kế hoạch, dự toán và poster miễn phí. Không cần tài khoản.";
  const cta = e ? "Xem lịch và đăng ký" : "Thử với ý tưởng của CLB";
  const lead = {
    school: "Thông tin dành cho cộng đồng sinh viên",
    group: "Gửi các bạn trong CLB",
    linkedin: "Cơ hội hợp tác cùng cộng đồng sinh viên",
    tiktok: "Bạn đã có ý tưởng chưa?",
    campus: "Khám phá cùng Hustly Campus",
    poster: "Quét mã để tham gia",
  }[via];
  return [lead, title, message, cta + " ↓"].join("\n");
}
