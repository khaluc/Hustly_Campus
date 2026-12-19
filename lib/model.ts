import { z } from "zod";
import universities from "./campuses.json";

const formerIds = new Map([
  ["song-hong", "hust"],
  ["dong-hai", "ud"],
  ["nam-viet", "ueh"],
  ["phu-sa", "ctu"],
]);
export const campusId = (id: string) => formerIds.get(id) ?? id;

export const campuses = universities.map((c) => ({
  ...c,
  fields: c.fields ?? "",
  type: /[Pp]hân (hiệu|viện)|cơ sở/.test(c.name)
    ? "Phân hiệu / Cơ sở"
    : /^(Học viện|Nhạc viện)/.test(c.name)
      ? "Học viện"
      : /^Viện /.test(c.name)
        ? "Viện"
        : "Đại học",
}));
export const clubs = [
  ["CLB AI Lab", "hust", "AI · Dữ liệu"],
  ["CLB Design Hub", "ud", "Thiết kế · Sản phẩm"],
  ["CLB Khởi nghiệp", "ueh", "Kinh doanh · Marketing"],
  ["CLB Sống xanh", "ctu", "Môi trường"],
  ["CLB Lập trình", "hust", "Lập trình · Web"],
  ["CLB Nhiếp ảnh", "ud", "Nhiếp ảnh"],
  ["CLB Dữ liệu trẻ", "uit", "AI · Dữ liệu"],
  ["CLB Sáng tạo kỹ thuật", "hcmut", "Lập trình · AI · Môi trường"],
  ["CLB Thiết kế số", "tdtu", "Thiết kế · Sản phẩm"],
].map(([name, school, topics], i) => ({
  name,
  topics,
  id: `club-${i}` as const,
  campus: campuses.find((c) => c.id === school)!,
  verified: i !== 3 && i !== 5,
}));
// Preserve the existing organizer IDs. A suggested outreach partner is never
// made the organizer by default just because the event is held at its school.
const originalHosts = clubs.filter((c) =>
  ["hust", "ud", "ueh", "ctu"].includes(c.campus.id),
);
export const organizers = [
  ...originalHosts,
  ...campuses
    .filter((c) => !originalHosts.some((v) => v.campus.id === c.id))
    .map((campus) => ({
      id: "group-" + campus.id,
      campus,
      name: "Nhóm sinh viên demo",
      verified: false,
    })),
  ...clubs.filter((c) => !originalHosts.includes(c)),
];
export const goals = [
  "AI",
  "Thiết kế",
  "Kinh doanh",
  "Lập trình",
  "Môi trường",
];
export const times = ["Linh hoạt", "Buổi sáng", "Buổi chiều", "Buổi tối"];
export const mentors = [
  "An Nhiên",
  "Minh Khang",
  "Hải Yến",
  "Bảo Trâm",
  "Tuấn Kiệt",
  "Hà Linh",
].map((name, i) => ({
  id: "mentor-" + i,
  name,
  topic: goals[i % 5],
  skill: [
    "Machine Learning",
    "UX Research",
    "Chiến lược sản phẩm",
    "Web & API",
    "Kinh tế tuần hoàn",
    "Phân tích dữ liệu",
  ][i],
  campus: campuses[i % 4],
  time: times[3 - (i % 3)],
  day: ["Thứ ba", "Thứ tư", "Thứ sáu"][i % 3],
  verified: i !== 4,
}));
export const teams = ["Trợ lý học tập Mây", "Bản đồ tái chế", "Chợ đồ án"].map(
  (name, i) => ({
    name,
    id: "team-" + i,
    topic: ["AI", "Môi trường", "Kinh doanh"][i],
    need: [
      "Lập trình, Thiết kế",
      "Dữ liệu, UX Research",
      "Marketing, Lập trình",
    ][i],
    campus: campuses[i],
  }),
);
export const roles = {
  guest: "Khách",
  student: "Sinh viên",
  org: "CLB / BTC",
  club: "Đại diện CLB",
  mentor: "Mentor",
  school: "Nhà trường",
  partner: "Doanh nghiệp",
  admin: "Admin",
};
export type Role = keyof typeof roles;
export const home: Record<Role, string> = {
  guest: "/",
  student: "/me",
  org: "/organizer",
  club: "/club",
  mentor: "/mentor",
  school: "/school",
  partner: "/partners",
  admin: "/admin",
};
export const sources = {
  direct: "Trực tiếp",
  club: "Câu lạc bộ",
  friend: "Bạn bè",
};
export type ClubId = (typeof clubs)[number]["id"];
export type Source = keyof typeof sources | ClubId | "retired";
export const sourceName = (id: Source) =>
  id === "retired"
    ? "Nguồn cũ"
    : Object.hasOwn(sources, id)
      ? sources[id as keyof typeof sources]
      : (clubs.find((c) => c.id === id)?.name ?? "Chưa rõ nguồn");
const short = z.string().trim().min(1).max(180);
export const eventTypes = [
  "Workshop",
  "Cuộc thi",
  "Hackathon",
  "Business Case Competition",
  "Talkshow",
  "Bootcamp",
] as const;
export const isContest = (kind?: string) =>
  ["Cuộc thi", "Hackathon", "Business Case Competition"].includes(kind ?? "");
export const briefSchema = z.object({
  eventType: z.enum(eventTypes).optional(),
  closeAt: z.iso.datetime({ offset: true }).optional(),
  topic: short,
  goal: short,
  audience: short,
  level: z.enum(["Nhập môn", "Trung cấp", "Nâng cao"]),
  organizerId: z.string().refine((v) => organizers.some((c) => c.id === v)),
  format: z.enum(["Trực tiếp", "Trực tuyến"]),
  location: short,
  duration: z.number().int().min(30).max(480),
  start: z.iso.datetime({ local: true }),
  capacity: z.number().int().min(1).max(2000),
  budget: z.string().max(60),
  prizePool: z.number().int().min(0).max(1_000_000_000_000).optional(),
});
export type Brief = z.infer<typeof briefSchema>;
const field = z.string().trim().min(1).max(1600);
export const planSchema = z
  .object({
    title: short,
    summary: field,
    agenda: field,
    prerequisites: field,
    outcomes: field,
    mentorCriteria: field,
    promo: field,
    next: field,
  })
  .strict();
export type Plan = z.infer<typeof planSchema>;
export const labels: Record<keyof Plan, string> = {
  title: "Tiêu đề",
  summary: "Giới thiệu",
  agenda: "Lịch trình",
  prerequisites: "Điều kiện tham gia",
  outcomes: "Mục tiêu học tập",
  mentorCriteria: "Tiêu chí mentor",
  promo: "Nội dung truyền thông",
  next: "Cơ hội tiếp theo",
};
export const learningSchema = z.object({
  campus: z.string().max(60),
  goal: z.enum(goals as [string, ...string[]]),
  major: z.string().max(80),
  skills: z.string().max(240),
  time: z.enum(times as [string, ...string[]]),
});
export const profileSchema = learningSchema.extend({
  customSchool: z.string().trim().min(1).max(130).optional(),
  nickname: z.string().trim().min(1).max(60).optional(),
  telegram: z
    .string()
    .max(33)
    .regex(/^(@[a-zA-Z0-9_]{5,32})?$/)
    .optional(),
  github: z
    .string()
    .regex(/^(https:\/\/github\.com\/[A-Za-z0-9-]{1,39}\/?)?$/)
    .optional(),
  year: z.string().max(30).optional(),
  position: z.string().max(60).optional(),
  bio: z.string().max(380).optional(),
  track: z.string().max(60).optional(),
  looking: z.boolean().optional(),
  avatar: z
    .string()
    .max(125000)
    .regex(/^(auto|pixel-\d{1,2}|data:image\/webp;base64,[A-Za-z0-9+/=]+)$/)
    .optional(),
});
export type Profile = z.infer<typeof profileSchema>;
export function future(days: number, hr = 19) {
  return (
    new Date(Date.now() + days * 86400000 + 7 * 3600000)
      .toISOString()
      .slice(0, 10) +
    "T" +
    String(hr).padStart(2, "0") +
    ":00"
  );
}
export function initialBrief(): Brief {
  return {
    topic: "AI từ con số 0",
    goal: "Xây dựng bản mẫu AI đầu tiên",
    audience: "Sinh viên chưa từng thi hackathon",
    level: "Nhập môn",
    organizerId: "club-0",
    format: "Trực tiếp",
    location: "Phòng A101",
    duration: 120,
    start: future(7),
    capacity: 60,
    budget: "",
  };
}
export function fallback(b: Brief): Plan {
  const a = Math.round(b.duration / 6),
    c = Math.round(b.duration * 0.75);
  return {
    title: b.topic,
    summary: `Buổi thực hành dành cho ${b.audience.toLowerCase()}. Bạn sẽ làm việc theo nhóm nhỏ để thử nghiệm ý tưởng và nhận góp ý trực tiếp.`,
    agenda: `00–${a} phút · Làm quen với chủ đề “${b.topic}”\n${a}–${c} phút · Thực hành theo nhóm. ${b.goal}.\n${c}–${b.duration} phút · Trình bày, nhận phản hồi và hỏi đáp`,
    prerequisites:
      b.level === "Nhập môn"
        ? "Không yêu cầu kinh nghiệm. Chuẩn bị laptop và một vấn đề bạn muốn giải quyết."
        : "Cần kiến thức cơ bản về chủ đề và laptop cá nhân.",
    outcomes: `${b.goal}.\nTrình bày kết quả và xác định một cải tiến sau buổi học.`,
    mentorCriteria: `Có kinh nghiệm thực hành về ${b.topic}, từng hướng dẫn sinh viên.`,
    promo: `Cùng thử sức với “${b.topic}”! Mang theo một ý tưởng và tìm đồng đội để biến nó thành bản mẫu trong ${b.duration} phút.`,
    next: "Tìm đội để phát triển bản mẫu và đặt lịch nhận góp ý từ mentor.",
  };
}
export type Activity = Brief &
  Plan & {
    id: string;
    kind: string;
    art: number;
    price: number;
    origin: "external" | "internal";
    sourceUrl: string;
    lastVerifiedAt: string | null;
    startAt: string;
    endAt: string;
    registrationDeadline: string;
    status: "published" | "hidden";
    mentorId?: string;
  };
export function publish(b: Brief, p: Plan, id: string): Activity {
  const startAt = b.start + ":00+07:00";
  return {
    ...b,
    ...p,
    id,
    art: isContest(b.eventType) ? 2 : 0,
    kind: b.eventType || "Workshop",
    price: 0,
    origin: "internal",
    sourceUrl: "/events/" + id,
    lastVerifiedAt: new Date().toISOString(),
    startAt,
    endAt: new Date(Date.parse(startAt) + b.duration * 60000).toISOString(),
    registrationDeadline: b.closeAt || startAt,
    status: "published",
  };
}
export const dateText = (d: string) =>
  new Date(d).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });
export const hour = (d: string) =>
  new Date(d).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  });
export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const has = (s: string, q: string) => slug(s).includes(slug(q));
export function catalog() {
  return [
    "AI từ con số 0",
    "Design Thinking thực chiến",
    "Hackathon Campus Sprint",
    "Xây dựng API đầu tiên",
    "Dữ liệu cho một campus xanh",
    "AI trong phân tích dữ liệu",
    "Pitch ý tưởng trong 3 phút",
    "Lập trình giao diện web",
    "Thử thách thiết kế trải nghiệm",
    "Kaggle Competitions",
  ].map((topic, i) => {
    const organizer = [0, 1, 2, 4, 3, 0, 2, 4, 1, 0][i],
      online = i % 3 === 1 || i === 9;
    const b: Brief = {
      ...initialBrief(),
      topic,
      goal: [
        "Tạo trợ lý AI cho việc học",
        "Phỏng vấn người dùng và thử nghiệm một giải pháp",
        "Lập đội và xây dựng sản phẩm trong một ngày",
        "Kết nối ứng dụng với dữ liệu",
        "Phân tích dữ liệu môi trường",
        "Tạo biểu đồ từ dữ liệu thô",
        "Trình bày mô hình kinh doanh",
        "Tự tạo trang web đầu tiên",
        "Thiết kế quy trình đăng ký",
        "Khám phá đề bài khoa học dữ liệu",
      ][i],
      organizerId: clubs[organizer].id,
      format: online ? "Trực tuyến" : "Trực tiếp",
      location: online ? "Trực tuyến" : "Hội trường " + ["A", "B", "C"][i % 3],
      start: future(
        [2, 4, 6, 9, 11, 14, 16, -2, 18, 30][i],
        [19, 14, 10][i % 3],
      ),
      capacity: i === 8 ? 1 : 60,
      audience: "Sinh viên quan tâm đến " + topic,
    };
    const e = publish(
      b,
      {
        ...fallback(b),
        summary:
          b.goal +
          ". Cùng thực hành, trao đổi và nhận góp ý từ cộng đồng sinh viên.",
      },
      "hd-" + i,
    );
    e.art = i % 3;
    e.kind = [
      "Workshop",
      "Workshop",
      "Hackathon",
      "Workshop",
      "Dự án",
      "Workshop",
      "Cuộc thi",
      "Workshop",
      "Cuộc thi",
      "Cuộc thi",
    ][i];
    e.mentorId = mentors[[0, 1, 2, 3, 4, 5, 2, 3, 1, 5][i]].id;
    if (i === 6) e.price = 50000;
    if (i === 9)
      Object.assign(e, {
        origin: "external",
        sourceUrl: "https://www.kaggle.com/competitions",
        lastVerifiedAt: null,
        summary:
          "Danh mục cuộc thi của Kaggle. Lịch và điều kiện tùy từng đề bài, vui lòng kiểm tra trên trang chính thức.",
        mentorId: undefined,
      });
    return e;
  });
}
export const clubOf = (e: Activity) =>
  organizers.find((c) => c.id === e.organizerId)!;
export type Log = {
  id: string;
  timestamp: number;
  sessionId: string;
  userId?: string;
  eventId: string;
  eventName:
    | "visit"
    | "register"
    | "cancel"
    | "attend"
    | "mentor"
    | "team"
    | "share"
    | "outbound"
    | "challenge";
  referralCode: Source;
};
export type Registration = {
  ticket?: string;
  eventId: string;
  userId: string;
  ref: Source;
  attended?: number;
  challenge?: string;
};
export type Decision = "Đang chờ" | "Đã chấp nhận" | "Đã từ chối";
export type State = {
  version: 1;
  session: string;
  cloud?: Record<string,{owner?:string; count:number}>;
  role: Role;
  profile?: Profile;
  competition?: {
    idea?: string;
    folder?: string;
    demo?: string;
    read?: string[];
  };
  events: Activity[];
  registrations: Registration[];
  logs: Log[];
  refs: Record<string, Source>;
  outreach?: {
    eventId: string;
    clubId: ClubId;
    message: string;
    status: Decision;
  }[];
  saved: string[];
  joined: string[];
  requests: Record<string, Decision>;
  proposals: string[];
  campaigns?: Record<string, import("./promotion").Key>;
  arrivals?: Record<string, import("./promotion").Attribution>;
  opportunities?: import("./resources").Opportunity[];
  partnerships?: Record<string, import("./resources").Network>;
  matching?: import("./peers").Connections;
  studio?: {
    brief: Brief;
    plan?: Plan;
    mode?: string;
    approved?: boolean;
    notes?: string;
    network?: import("./resources").Network;
  };
  runbooks?: Record<string, string>;
  focus?: string;
  confirmed: string[];
  feedback: Record<string, string>;
  tasks: string[];
};
// Keep previous attendance and conversions without attributing them to active channels.
export function normalizeChannels(s: State) {
  if (!Object.hasOwn(roles, s.role)) s.role = "guest";
  const active = (ref: Source) =>
    Object.hasOwn(sources, ref) || clubs.some((c) => c.id === ref);
  for (const [id, ref] of Object.entries(s.refs))
    if (!active(ref)) delete s.refs[id];
  for (const r of s.registrations) if (!active(r.ref)) r.ref = "retired";
  for (const log of s.logs)
    if (!active(log.referralCode)) log.referralCode = "retired";
  s.proposals = s.proposals.map((text) =>
    text.replace(/^[^·]+ · /, "Đối tác · "),
  );
  s.tasks = s.tasks.filter(
    (key) =>
      ![
        "Chuẩn bị nội dung giới thiệu",
        "Chia sẻ trong nhóm được phép",
        "Tổng hợp phản hồi sau workshop",
      ].some((task) => key.endsWith(task)),
  );
}
export const student = "sv-demo";
export function seed(): State {
  const s: State = {
    version: 1,
    session: crypto.randomUUID(),
    role: "guest",
    events: catalog(),
    registrations: [],
    logs: [],
    refs: {},
    saved: [],
    joined: [],
    requests: {},
    proposals: [],
    confirmed: [],
    feedback: {},
    tasks: [],
  };
  s.registrations.push({ eventId: "hd-8", userId: "sv-mau", ref: "club" });
  for (const eventName of ["visit", "register"] as const)
    s.logs.push({
      eventId: "hd-8",
      userId: "sv-mau",
      sessionId: "mau",
      timestamp: Date.now(),
      eventName,
      id: "mau-" + eventName,
      referralCode: "club",
    });
  return s;
}
export const seats = (e: Activity, s: State) =>
  e.capacity - (s.cloud?.[e.id]?.count ?? s.registrations.filter((r) => r.eventId === e.id).length);
export function availability(e: Activity, s: State, now = Date.now()) {
  return e.status !== "published"
    ? "Tạm ẩn"
    : e.origin === "external"
      ? "Trang ngoài"
      : Date.parse(e.registrationDeadline) <= now
        ? "Đã đóng"
        : seats(e, s) <= 0
          ? "Hết chỗ"
          : "Đang mở";
}
export function log(
  s: State,
  eventId: string,
  eventName: Log["eventName"],
  source?: Source,
) {
  const referralCode = source || s.refs[eventId] || "direct";
  const last = s.logs.findLast(
    (l) =>
      l.sessionId === s.session &&
      l.eventId === eventId &&
      (l.eventName === eventName ||
        (eventName === "register" && l.eventName === "cancel")) &&
      l.referralCode === referralCode,
  );
  if (
    last?.eventName === eventName &&
    ["visit", "register", "attend", "outbound", "share"].includes(eventName)
  )
    return;
  s.logs.push({
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    sessionId: s.session,
    userId:
      eventName === "visit" || eventName === "outbound" ? undefined : student,
    eventId,
    eventName,
    referralCode,
  });
}
export function funnel(logs: Log[], id: string, source?: Source) {
  const rows = logs.filter(
    (l) => l.eventId === id && (!source || l.referralCode === source),
  );
  const group = (name: Log["eventName"]) =>
    rows.filter((l) => l.eventName === name);
  const unique = (r: Log[]) =>
    new Set(r.map((l) => l.userId || l.sessionId)).size;
  const visits = new Set(group("visit").map((l) => l.sessionId)).size,
    regs = unique(group("register")),
    attended = unique(group("attend"));
  const fresh = unique(
    group("register").filter(
      (l) =>
        logs.find((x) => x.eventName === "register" && x.userId === l.userId)
          ?.id === l.id,
    ),
  );
  const next = unique(
    group("attend").filter((l) =>
      logs.some(
        (x) =>
          x.userId === l.userId &&
          x.timestamp > l.timestamp &&
          x.timestamp - l.timestamp <= 30 * 86400000 &&
          ["register", "mentor", "team", "challenge"].includes(x.eventName),
      ),
    ),
  );
  return {
    "Lượt xem riêng biệt": visits,
    "Đăng ký": regs,
    "Người mới": fresh,
    "Tham dự": attended,
    "Kích hoạt": attended,
    "Tiếp tục trong 30 ngày": next,
    "Lượt mời": unique(group("share")),
    "Tỷ lệ đăng ký": visits ? Math.round((regs / visits) * 100) + "%" : "—",
    "Tỷ lệ check-in": regs ? Math.round((attended / regs) * 100) + "%" : "—",
  };
}

// Only tickets and attendance are shared between browsers. A host's local
// visits and invitations cannot be used as the denominator for all devices.
type EventStats = Partial<ReturnType<typeof funnel>> &
  Pick<ReturnType<typeof funnel>, "Đăng ký" | "Tham dự" | "Tỷ lệ check-in">;
export function eventStats(s: State, id: string, source?: Source): EventStats {
  if (!s.cloud?.[id]?.owner) return funnel(s.logs, id, source);
  const tickets = s.registrations.filter(
    (r) => r.eventId === id && r.ticket && (!source || r.ref === source),
  );
  const attended = tickets.filter((r) => r.attended).length;
  return {
    "Đăng ký": tickets.length,
    "Tham dự": attended,
    "Tỷ lệ check-in": tickets.length
      ? Math.round((attended / tickets.length) * 100) + "%"
      : "—",
  };
}
