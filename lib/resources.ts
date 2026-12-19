import { z } from "zod";
import {
  clubs,
  mentors,
  slug,
  hour,
  dateText,
  type Brief,
  type Plan,
  type Decision,
  type State,
  type Role,
  isContest,
  eventTypes,
} from "./model";
import { partners, theme, type RequestPlan } from "./planner";

export const goalsForEvent = [
  "Thử nghiệm sản phẩm",
  "Giải bài toán kinh doanh",
  "Đào tạo chuyên sâu",
  "Chia sẻ kinh nghiệm",
  "Thực hành kỹ năng",
] as const;
export const origins = [
  "Doanh nghiệp",
  "Nhà tài trợ",
  "Nhà trường",
  "CLB",
  "Mentor",
] as const;
export const strategySchema = z
  .object({
    kind: z.enum(eventTypes),
    format: z.enum(["Trực tuyến", "Trực tiếp"]),
    reason: z.string().trim().min(12).max(360),
  })
  .strict();
export type Need = {
  strategy?: z.infer<typeof strategySchema>;
  from: (typeof origins)[number];
  purpose: (typeof goalsForEvent)[number];
  topic: string;
  city: string;
  funds: number;
  size: number;
  offer: string;
};
export type Opportunity = Need & {
  id: string;
  status: Decision;
  published?: string;
};
export function recommend(n: Need): RequestPlan {
  const kind = (
    [
      "Hackathon",
      "Business Case Competition",
      "Bootcamp",
      "Talkshow",
      "Workshop",
    ] as const
  )[goalsForEvent.indexOf(n.purpose)];
  return {
    kind: n.strategy?.kind ?? kind,
    format: n.strategy?.format,
    contribution: n.offer,
    city: n.city,
    text: n.topic,
    objective: (n.purpose + " · " + n.topic).slice(0, 160),
    funds: n.funds,
    size: n.size,
  };
}
export type Category = "Tài trợ" | "Chuyên môn" | "Địa điểm" | "Đồng tổ chức";
export type Candidate = {
  id: string;
  name: string;
  group: Category;
  role: Role;
  reason: string;
  deliverable: string;
  amount: number;
  score: number;
  fee?: number;
};
export type Invitation = Candidate & {
  status: Decision;
  letter: string;
  done?: boolean;
  publicLink?: import("./promotion").Key;
};
export type Network = {
  originId?: string;
  invites: Invitation[];
  insights?: Insight;
  mode?: string;
};
export const insightSchema = z
  .object({
    matches: z
      .array(
        z
          .object({
            id: z.string().max(90),
            pitch: z.string().trim().min(8).max(340),
          })
          .strict(),
      )
      .min(1)
      .max(16),
  })
  .strict();
export type Insight = z.infer<typeof insightSchema>;
export const money = (n: number) => n.toLocaleString("vi-VN") + " đ";
export function fundsOf(raw: string) {
  const value = raw
    .trim()
    .toLowerCase()
    .replace(/\s|vnd|đồng|đ|₫/g, "");
  const million = value.match(/^(\d+(?:[.,]\d+)?)(triệu|tr|m)$/);
  const n = million
    ? Math.round(Number(million[1].replace(",", ".")) * 1e6)
    : /^(\d+|\d{1,3}([.,]\d{3})+)$/.test(value)
      ? Number(value.replace(/[.,]/g, ""))
      : NaN;
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}
export function balance(b: Brief, net?: Network) {
  const own = fundsOf(b.budget);
  const fees =
    net?.invites
      .filter((x) => x.status === "Đã chấp nhận")
      .reduce((n, x) => n + (x.fee ?? 0), 0) ?? 0;
  const extraFees = Math.max(0, fees - 1_000_000);
  const estimated = partners(b).estimate + Math.round(extraFees * 1.1);
  const total = (status: Decision) =>
    net?.invites
      .filter((x) => x.status === status)
      .reduce((n, x) => n + x.amount, 0) ?? 0;
  const promised = total("Đã chấp nhận"),
    pending = total("Đang chờ");
  const gap = Math.max(0, estimated - (own ?? 0) - promised);
  return {
    own,
    estimated,
    extraFees,
    promised,
    pending,
    gap,
    ask: Math.max(0, gap - pending),
  };
}
const sponsors = [
  [
    "Mây Việt Lab",
    "công nghệ",
    "dùng thử nền tảng đám mây",
    "phiên trải nghiệm công cụ với dữ liệu mẫu",
    8000000,
  ],
  [
    "Quỹ Hạt Mầm",
    "kinh doanh",
    "ươm tạo ý tưởng kinh doanh",
    "phiên phản biện chiến lược và trao giải",
    6000000,
  ],
  [
    "Studio Mực Màu",
    "thiết kế",
    "tìm kiếm tài năng thiết kế",
    "khu trưng bày sản phẩm có sự đồng ý của tác giả",
    4000000,
  ],
  [
    "Vòng Xanh",
    "môi trường",
    "giảm rác tại trường",
    "góc thử nghiệm vật liệu tái chế",
    5000000,
  ],
  [
    "Không Gian Trẻ",
    "liên ngành",
    "phát triển kỹ năng sinh viên",
    "góc định hướng nghề nghiệp",
    3000000,
  ],
] as const;
export function candidates(b: Brief, net?: Network, verified: string[] = []) {
  const { school } = partners(b),
    field =
      b.eventType === "Business Case Competition"
        ? "kinh doanh"
        : theme(b.topic + " " + b.goal + " " + b.audience).focus;
  const { ask, own } = balance(b, net);
  const physical = b.format === "Trực tiếp";
  const rows: Candidate[] = [];
  for (const [i, [name, focus, aim, right, limit]] of sponsors.entries()) {
    if (focus !== field && focus !== "liên ngành" && field !== "liên ngành")
      continue;
    const amount = own === null ? 0 : Math.min(ask, limit);
    rows.push({
      id: "sponsor-" + i,
      role: "partner",
      group: "Tài trợ",
      name,
      score: (focus === field ? 5 : 1) + (amount >= ask ? 1 : 0),
      reason:
        "Mục tiêu của đối tác là " +
        aim +
        ". Hạn mức minh họa " +
        money(limit) +
        ".",
      amount,
      deliverable:
        (amount ? "Hỗ trợ " + money(amount) : "Hỗ trợ hiện vật hoặc công cụ") +
        ". BTC bố trí " +
        right +
        " và gửi báo cáo tổng hợp.",
    });
  }
  const slot = Number(b.start.slice(11, 13)),
    when = slot < 12 ? "Buổi sáng" : slot < 18 ? "Buổi chiều" : "Buổi tối";
  const day = new Date(b.start.slice(0, 10) + "T00:00Z").getUTCDay();
  const key = slug(b.topic + " " + b.goal + " " + b.audience).replaceAll(
    "-",
    " ",
  );
  const match = (input: string) =>
    input.split(" · ").some((k) => key.includes(slug(k).replaceAll("-", " ")));
  for (const [i, m] of mentors.entries()) {
    if (!m.verified) continue;
    const here = m.campus.city === school.city;
    const open = [2, 3, 5][i % 3] === day && m.time === when;
    const relevant =
      match(m.topic) || theme(m.topic + " " + m.skill).focus === field;
    const fee = [1000000, 750000, 1200000, 900000, 800000, 950000][i];
    rows.push({
      id: m.id,
      fee,
      name: m.name,
      group: "Chuyên môn",
      role: "mentor",
      score:
        (relevant ? 8 : 0) +
        (open ? 5 : 0) +
        (here && physical ? 2 : 0) +
        (fee <= 1000000 ? 1 : 0),
      amount: 0,
      reason:
        m.skill +
        " · " +
        m.campus.city +
        " · " +
        m.day +
        ", " +
        m.time.toLowerCase() +
        (open ? " · Trùng khung giờ, cần xác nhận" : " · Cần hẹn ngoài lịch") +
        ".",
      deliverable:
        (isContest(b.eventType)
          ? "Chấm bài và phản biện"
          : b.eventType === "Talkshow"
            ? "Chia sẻ tình huống thực tế và hỏi đáp"
            : "Hướng dẫn thực hành") +
        " trong " +
        Math.min(b.duration, 45) +
        " phút" +
        (physical && !here ? " qua video" : "") +
        ". Thù lao đề xuất " +
        money(fee) +
        " trong khoản truyền thông và diễn giả.",
    });
  }
  rows.push({
    id: "school-" + school.id,
    name: school.name,
    role: "school",
    group: "Địa điểm",
    amount: 0,
    score: 1,
    reason:
      school.city + " · Đề xuất theo trường chủ trì, cần trường phê duyệt.",
    deliverable: physical
      ? "Duyệt hoạt động và kiểm tra phòng cho " +
        b.capacity +
        " người tại " +
        b.location +
        ", gồm máy chiếu, âm thanh và Wi-Fi."
      : "Duyệt hoạt động và hỗ trợ phòng họp trực tuyến cho " +
        b.capacity +
        " người.",
  });
  for (const c of clubs) {
    if (c.id === b.organizerId || (!c.verified && !verified.includes(c.id)))
      continue;
    const here = c.campus.city === school.city;
    const cross = c.campus.id !== school.id;
    const aligned = match(c.topics) || theme(c.topics).focus === field;
    if (!aligned && !here) continue;
    rows.push({
      id: c.id,
      name: c.name + " · " + c.campus.code,
      role: "club",
      group: "Đồng tổ chức",
      score: (here && physical ? 6 : 0) + (aligned ? 5 : 0) + (cross ? 2 : 0),
      amount: 0,
      reason:
        c.campus.city + " · " + c.topics + (cross ? " · Liên trường" : ""),
      deliverable:
        here && physical
          ? "Cử 2 điều phối viên, hỗ trợ check-in và phụ trách một nhóm sinh viên."
          : "Cử 1 điều phối viên trực tuyến, kết nối sinh viên và hỗ trợ hỏi đáp.",
    });
  }
  return rows.sort((a, b) => b.score - a.score);
}
export function proposal(b: Brief, p: Plan, c: Candidate, pitch?: string) {
  const time = b.start + ":00+07:00";
  return [
    "Kính gửi " + c.name + ",",
    "BTC mời anh/chị tham gia " +
      (b.eventType ?? "Workshop") +
      " “" +
      p.title +
      "” vào " +
      hour(time) +
      " ngày " +
      dateText(time) +
      " (GMT+7). Quy mô dự kiến " +
      b.capacity +
      " người · " +
      b.audience +
      " · " +
      b.format +
      " · " +
      b.location +
      ".",
    pitch || "Mục tiêu của chương trình là " + b.goal + ".",
    c.deliverable,
    "Mong anh/chị xác nhận khả năng tham gia và phạm vi hỗ trợ. BTC chỉ dùng số liệu tổng hợp, không chia sẻ danh sách sinh viên.",
  ].join("\n\n");
}
export const emptyNetwork = (): Network => ({ invites: [] });
export function workspace(s: State, id?: string) {
  return id ? s.partnerships?.[id] : s.studio?.network;
}
export function requestResource(
  s: State,
  id: string | undefined,
  candidateId: string,
  letter: string,
) {
  if (s.role !== "org" || !letter.trim() || letter.length > 1400) return;
  const b = id
    ? s.events.find(
        (e) =>
          e.id === id && e.status === "published" && e.origin === "internal",
      )
    : s.studio?.brief;
  if (
    !b ||
    (!id && !s.studio?.plan) ||
    Date.parse(b.start + ":00+07:00") <= Date.now()
  )
    return;
  const net = workspace(s, id) ?? emptyNetwork();
  const item = candidates(b, net, s.confirmed).find(
    (x) => x.id === candidateId,
  );
  if (!item || net.invites.some((x) => x.id === candidateId)) return;
  net.invites.push({ ...item, letter, status: "Đang chờ" });
  if (id) (s.partnerships ??= {})[id] = net;
  else {
    s.studio!.network = net;
    s.studio!.approved = false;
  }
}
export function replyResource(
  s: State,
  id: string | undefined,
  itemId: string,
  yes: boolean,
) {
  const item = workspace(s, id)?.invites.find((x) => x.id === itemId);
  const event = id
    ? s.events.find((e) => e.id === id && e.status === "published")
    : s.studio?.brief;
  if (
    !event ||
    Date.parse(event.start + ":00+07:00") <= Date.now() ||
    !item ||
    item.role !== s.role ||
    item.status !== "Đang chờ"
  )
    return;
  item.status = yes ? "Đã chấp nhận" : "Đã từ chối";
  if (!id && s.studio) s.studio.approved = false;
}
export function scenario(s: State, b: Brief) {
  const history = s.events
    .filter(
      (e) =>
        e.origin === "internal" &&
        e.status === "published" &&
        e.kind === (b.eventType ?? "Workshop") &&
        e.format === b.format &&
        Date.parse(e.endAt) < Date.now(),
    )
    .map((e) => s.registrations.filter((r) => r.eventId === e.id))
    .filter((rs) => rs.length > 0);
  const records = history.flat();
  return history.length >= 3 && records.length >= 30
    ? {
        count: history.length,
        rate: Math.round(
          (100 * records.filter((r) => r.attended).length) / records.length,
        ),
      }
    : null;
}
