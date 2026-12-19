import { z } from "zod";
import {
  campuses,
  organizers,
  slug,
  initialBrief,
  eventTypes,
  isContest,
  planSchema,
  briefSchema,
  future,
  dateText,
  hour,
  fallback,
  type Brief,
  type Plan,
} from "./model";
import { locations } from "./directory";
import { localOutline } from "./assistant";

export const requestSchema = z
  .object({
    kind: z.enum(eventTypes),
    funds: z.number().int().min(0).max(1_000_000_000).optional(),
    prizePool: briefSchema.shape.prizePool,
    size: z.number().int().min(1).max(2000).optional(),
    objective: z.string().trim().min(2).max(160).optional(),
    format: z.enum(["Trực tiếp", "Trực tuyến"]).optional(),
    contribution: z.string().trim().min(1).max(240).optional(),
    city: z.string().refine((c) => locations.includes(c)),
    text: z.string().trim().min(2).max(600),
  })
  .strict();
export type RequestPlan = z.infer<typeof requestSchema>;
export const generatedSchema = z
  .object({
    plan: planSchema,
    preparation: z.string().trim().min(15).max(1300),
    capacity: z.number().int().min(1).max(2000),
    duration: z.number().int().min(30).max(480),
    format: z.enum(["Trực tuyến", "Trực tiếp"]),
    audience: z.string().min(2).max(160),
    goal: z.string().min(2).max(160),
  })
  .strict();

const hcm = "TP. Hồ Chí Minh";
// Read the original brief before localOutline shortens it. Only amounts
// explicitly attached to the prize pool may affect this expense.
export function requestedPrize(text: string): number | undefined {
  const value = text.toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "").replaceAll("đ", "d").replace(/\s+/g, " ");
  if (/\bkhong (?:co )?(?:giai thuong|tien thuong)\b/.test(value)) return 0;
  const match = value.match(
    /\b(?:(?:tong )?(?:gia tri )?(?:quy )?(?:giai thuong|tien thuong)|prize pool)\s*(?:(?:tri gia|la|du kien|len den|khoang|bang tien mat)\s*)*[:=\-]?\s*(\d+(?:[., ]\d{3})*(?:[.,]\d+)?)\s*(trieu|tr|ty|ti|nghin|ngan|k|vnd|dong|d|₫)?(?![a-z0-9])/,
  );
  if (!match) return;
  const [, raw, unit] = match;
  const scale = /^(ty|ti)$/.test(unit) ? 1e9
    : /^(trieu|tr)$/.test(unit) ? 1e6
    : /^(nghin|ngan|k)$/.test(unit) ? 1e3 : 1;
  const amount = scale === 1
    ? Number(raw.replace(/[., ]/g, ""))
    : Math.round(Number(raw.replace(",", ".")) * scale);
  if (!unit && amount > 0 && amount < 1000) return;
  return briefSchema.shape.prizePool.safeParse(amount).data;
}

export const prizeLabel = (amount: number) =>
  amount.toLocaleString("vi-VN") + " đ";

export function requestedCity(text: string) {
  const q = " " + slug(text).replaceAll("-", " ") + " ";
  if (/ (tp ?hcm|hcm|ho chi minh|sai gon) /.test(q)) return hcm;
  return locations.find((c) =>
    q.includes(" " + slug(c).replaceAll("-", " ") + " "),
  );
}
export function theme(text: string) {
  const q = slug(text).replaceAll("-", " ");
  if (/marketing|kinh doanh|tai chinh|khoi nghiep|thuong mai|ban hang/.test(q))
    return {
      focus: "kinh doanh",
      school: "ueh",
      gift: "Vườn ươm khởi nghiệp và ngân hàng số · đề nghị cố vấn kinh doanh, học bổng và địa điểm",
      task: "phỏng vấn người dùng và kiểm chứng một giả thuyết thị trường",
      product: "bảng chân dung khách hàng và kế hoạch thử nghiệm",
    };
  if (/thiet ke|design|figma|ui ux|do hoa/.test(q))
    return {
      focus: "thiết kế",
      school: "tdtu",
      gift: "Studio thiết kế và trung tâm đào tạo · đề nghị tài khoản công cụ, chuyên gia phản biện và học bổng",
      task: "phác thảo luồng thao tác, dựng màn hình và thử với một bạn khác",
      product: "nguyên mẫu tương tác và ghi chú thử nghiệm",
    };
  if (/moi truong|tai che|song xanh|ben vung/.test(q))
    return {
      focus: "môi trường",
      school: "hcmut",
      gift: "Doanh nghiệp tái chế và quỹ môi trường · đề nghị vật liệu, dữ liệu và kinh phí thử nghiệm",
      task: "đo lượng rác của một lớp và thiết kế quy trình phân loại",
      product: "bản thử nghiệm kèm chỉ số giảm rác",
    };
  if (
    /\bai\b|edtech|lap trinh|code|hackathon|python|du lieu|cong nghe|tri tue|phan mem|web|robot|chatbot/.test(
      q,
    )
  )
    return {
      focus: "công nghệ",
      school: "uit",
      gift: "Nhà cung cấp điện toán đám mây và doanh nghiệp phần mềm · đề nghị tín dụng máy chủ, tài khoản thử và kỹ sư hướng dẫn",
      task: "dùng dữ liệu mẫu, dựng chức năng cốt lõi rồi kiểm tra hai trường hợp lỗi",
      product: "bản demo chạy được và hướng dẫn sử dụng",
    };
  return {
    focus: "liên ngành",
    school: "",
    gift: "Doanh nghiệp địa phương và mạng lưới cựu sinh viên · đề nghị địa điểm, học bổng và cố vấn chuyên môn",
    task: "xác định vấn đề, thử một giải pháp và lấy phản hồi từ nhóm khác",
    product: "bản đề xuất kèm minh chứng thử nghiệm",
  };
}
export function schools(city: string, text: string) {
  const t = theme(text),
    q = slug(text);
  const score = (c: (typeof campuses)[number]) =>
    (c.code.length >= 3 && ("-" + q + "-").includes("-" + slug(c.code) + "-")
      ? 100
      : 0) +
    (c.id === t.school ? 30 : 0) +
    (slug(c.name + " " + c.fields).includes(slug(t.focus)) ? 10 : 0) +
    (c.fields ? 3 : 0) +
    (c.website ? 1 : 0);
  return campuses
    .filter((c) => c.city === city)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3);
}

export function scheduleFor(b: Brief) {
  const start = Date.parse(b.start + ":00+07:00");
  const close = b.closeAt || new Date(start).toISOString();
  const day = (days: number) =>
    dateText(new Date(start - days * 86400000).toISOString());
  const contest = isContest(b.eventType);
  return [
    [
      day(contest ? 28 : 14),
      "Chốt nội dung, gửi đề xuất cho trường và đơn vị tài trợ.",
    ],
    [
      day(contest ? 21 : 10),
      "Dự kiến công bố và phát hành poster. Đăng ký mở ngay khi BTC công bố.",
    ],
    [
      hour(close) + " · " + dateText(close),
      "Đóng đăng ký, xác nhận danh sách và gửi hướng dẫn.",
    ],
    [
      day(1),
      contest
        ? "Chốt đội, thử hệ thống nhận bài và họp ban giám khảo."
        : "Chạy thử thiết bị, bài tập và phòng dự phòng.",
    ],
    [
      hour(new Date(start).toISOString()) + " · " + day(0),
      contest
        ? "Khai mạc, giao đề, nhận bài và chấm theo lịch trình."
        : "Check-in, thực hành và trình bày kết quả.",
    ],
    [day(-1), "Tổng hợp phản hồi, cập nhật minh chứng và báo cáo tài trợ."],
  ];
}
export function makeDraft(
  input: RequestPlan,
  generated?: z.infer<typeof generatedSchema>,
) {
  const { text, kind, city } = input,
    contest = isContest(kind);
  const subject = text
    .replace(/^(.{1,40}?)\s+hackathon\s*:\s*(?:tổ chức\s+)?(?:hackathon\s+)?/iu, "$1 · ")
    .replace(/^(?:tổ chức\s+)?(?:cuộc thi|hackathon|business case competition|talkshow|bootcamp)\s*:?\s*(?:về\s+)?/iu, "");
  const outline = localOutline(subject.trim() || text);
  const school = schools(
      city,
      kind === "Business Case Competition" ? "kinh doanh " + text : text,
    )[0],
    t = theme(text);
  const capacity =
    input.size ??
    outline.capacity ??
    generated?.capacity ??
    (contest ? 120 : 60);
  const format =
    input.format ??
    outline.format ??
    generated?.format ??
    (capacity > 150 ? "Trực tuyến" : "Trực tiếp");
  const lead = contest ? 28 : 14;
  const nextDay = new Date(
    future(lead).slice(0, 10) + "T00:00:00Z",
  ).getUTCDay();
  const start = future(
    lead + ((6 - nextDay + 7) % 7),
    format === "Trực tuyến" ? 19 : contest ? 9 : 14,
  );
  const duration =
    outline.duration ??
    generated?.duration ??
    (kind === "Hackathon"
      ? 480
      : kind === "Talkshow"
        ? 90
        : kind === "Bootcamp"
          ? 360
          : contest
            ? 240
            : 120);
  const topic =
    /chatbot/i.test(text) && /^ai$/i.test(outline.topic)
      ? "Xây chatbot AI"
      : outline.topic;
  const b: Brief = {
    ...initialBrief(),
    eventType: kind,
    budget: input.funds == null ? "" : String(input.funds),
    prizePool: contest ? input.prizePool ?? requestedPrize(text) : undefined,
    topic,
    capacity,
    format,
    start,
    duration,
    closeAt: new Date(
      Date.parse(start + ":00+07:00") - (contest ? 3 : 1) * 86400000,
    ).toISOString(),
    goal:
      input.objective ??
      generated?.goal ??
      (kind === "Talkshow"
        ? "Trao đổi với diễn giả và xác định một bước tiếp theo"
        : "Hoàn thành " + t.product),
    audience: generated?.audience ?? outline.audience,
    level: outline.level ?? "Nhập môn",
    organizerId: organizers.find((o) => o.campus.id === school.id)!.id,
    location:
      format === "Trực tuyến"
        ? "Phòng họp trực tuyến · gửi link sau khi xác nhận"
        : (capacity > 80 ? "Hội trường" : "Phòng chuyên đề") +
          " " +
          school.code +
          " · " +
          city +
          " (dự kiến)",
  };
  const plan = generated?.plan ?? samplePlan(b);
  plan.title = plan.title.replace(/^([a-zà-ỹ])/iu, (v) =>
    v.toLocaleUpperCase("vi"),
  );
  return {
    brief: b,
    plan,
    notes: [
      input.contribution &&
        "Nguồn lực được đề xuất, cần xác nhận · " + input.contribution,
      generated?.preparation ?? operations(b),
    ]
      .filter(Boolean)
      .join("\n"),
    mode: generated ? "AI" : "Chế độ mô phỏng",
  };
}
export function samplePlan(b: Brief): Plan {
  const t = theme(b.topic),
    contest = isContest(b.eventType),
    dur = b.duration;
  const [a, c, d] = [0.12, 0.33, 0.78].map((v) => Math.round(v * dur));
  if (b.eventType === "Talkshow")
    return {
      ...fallback(b),
      summary: `Gặp gỡ diễn giả về ${b.topic}, nghe câu chuyện thực tế và đặt câu hỏi về ${b.goal}.`,
      agenda: `0–${a} phút · Giới thiệu khách mời và thăm dò khán giả\n${a}–${c} phút · Câu chuyện nghề nghiệp\n${c}–${d} phút · Tọa đàm về ${b.topic}\n${d}–${dur} phút · Hỏi đáp và tổng kết`,
      prerequisites: "Chuẩn bị một câu hỏi để trao đổi với diễn giả.",
      outcomes: b.goal,
      promo:
        "Tham gia tọa đàm về " +
        b.topic +
        " và đặt câu hỏi trực tiếp cho khách mời.",
      next: "Đăng ký một buổi cố vấn theo chủ đề vừa trao đổi.",
    };
  if (b.eventType === "Business Case Competition")
    return {
      ...fallback(b),
      summary:
        "Giải quyết tình huống kinh doanh về " +
        b.topic +
        " với bộ dữ liệu giả lập và ngân sách giới hạn.",
      agenda: `0–${a} phút · Giao đề và dữ liệu\n${a}–${c} phút · Phân tích khách hàng và tài chính\n${c}–${d} phút · Lập phương án và nộp bản trình bày qua biểu mẫu BTC\n${d}–${dur} phút · Bảo vệ trước hội đồng`,
      prerequisites:
        "Đội 3–5 người, tối đa 10 trang trình bày. Trích nguồn và nêu rõ giả định.",
      outcomes:
        "100 điểm gồm phân tích 30, chiến lược 30, tính khả thi tài chính 25 và phản biện 15. Ưu tiên điểm phân tích khi hòa.",
      mentorCriteria:
        "Chuyên gia chiến lược hoặc tài chính, chấm độc lập và khai báo xung đột lợi ích.",
      promo:
        "Cùng đội của bạn giải bài toán kinh doanh về " +
        b.topic +
        " và bảo vệ chiến lược trước hội đồng.",
    };
  if (b.eventType === "Bootcamp")
    return {
      ...fallback(b),
      summary: "Khóa thực hành chuyên sâu trong một ngày về " + b.topic + ".",
      agenda: `0–${a} phút · Kiểm tra đầu vào và cài công cụ\n${a}–${c} phút · Học qua ví dụ\n${c}–${d} phút · Làm dự án theo nhóm, nghỉ giữa phiên và nhận góp ý\n${d}–${dur} phút · Trình bày, đánh giá và lên kế hoạch tự học`,
      outcomes: "Hoàn thành " + t.product + " và nhận nhận xét theo nhóm.",
    };
  return {
    ...fallback(b),
    title:
      b.topic.length < 8
        ? (contest ? "Thử thách " : "Khám phá ") + b.topic
        : b.topic,
    summary: contest
      ? `Thử thách ${b.topic} dành cho ${b.audience}. Mỗi đội chọn một vấn đề trong trường và trình diễn giải pháp trong ${dur} phút.`
      : `Với chủ đề “${b.topic}”, bạn sẽ ${t.task}. Thành quả cuối buổi là ${t.product}.`,
    agenda: contest
      ? `0–${a} phút · Công bố đề và quy tắc\n${a}–${c} phút · Lập đội và chọn vấn đề\n${c}–${d} phút · ${t.task}. Nộp liên kết bài và video demo trước phút ${d}.\n${d}–${dur} phút · Trình bày theo bảng, phản biện và công bố kết quả`
      : `0–${a} phút · Khảo sát đầu vào và chọn tình huống\n${a}–${c} phút · Minh họa ${b.topic} qua ví dụ thực tế\n${c}–${d} phút · Theo cặp, ${t.task}\n${d}–${dur} phút · Trình bày ${t.product}, nhận phản hồi và hỏi đáp`,
    prerequisites: contest
      ? "Đăng ký cá nhân, ghép đội 2–4 người trước giờ thi. Tự làm bài, ghi nguồn dữ liệu và công cụ AI đã sử dụng. Mỗi đội nộp một bài."
      : fallback(b).prerequisites,
    outcomes: contest
      ? `Nộp ${t.product}. Điểm tối đa 100 gồm tác động 30, tính khả thi 30, sáng tạo 25 và thuyết trình 15. Nếu bằng điểm, ưu tiên tác động.`
      : b.goal + ". Mỗi nhóm tự kiểm tra kết quả và đề xuất một cải tiến.",
    mentorCriteria: contest
      ? "Giám khảo có kinh nghiệm " +
        b.topic +
        ", công khai xung đột lợi ích và chấm độc lập."
      : fallback(b).mentorCriteria,
    promo: `${kindLabel(b)} “${b.topic}” mở đăng ký cho ${b.capacity} người. Cùng thực hiện ${t.product} và nhận góp ý từ người hướng dẫn. Đăng ký trên Hustly Campus!`,
  };
}
export const kindLabel = (b: Brief) => b.eventType || "Workshop";
export function operations(b: Brief) {
  const contest = isContest(b.eventType);
  return `Phụ trách chương trình · Chuẩn bị đề bài ${b.topic}, tài liệu mẫu và phiếu phản hồi.\nNhân sự · 1 điều phối, ${Math.ceil(b.capacity / 30)} trợ giảng, 2 người check-in${contest ? ", 3 giám khảo và 1 thư ký tổng hợp điểm" : ""}.\nKỹ thuật · ${b.format === "Trực tuyến" ? "Thử quyền chia sẻ, phòng nhóm và đường dẫn dự phòng." : "Kiểm tra máy chiếu, micro, Wi-Fi, ổ điện và lối ra. Chuẩn bị phòng họp trực tuyến nếu đổi địa điểm."}\n${contest ? "Nhận bài qua biểu mẫu do BTC cấp. Khóa biểu mẫu khi hết giờ và lưu bản sao. Dự kiến trao 1 giải nhất và 2 giải khuyến khích, chờ duyệt kinh phí." : "Gửi tài liệu trước một ngày. Thu bài thực hành và khảo sát cuối buổi."}`;
}
export function partners(b: Brief) {
  const school = organizers.find((o) => o.id === b.organizerId)!.campus;
  const t = theme(b.topic);
  const contacts: Record<
    string,
    { channel: string; url: string; club?: string; clubUrl?: string }
  > = {
    uit: {
      channel: "Phòng Công tác Sinh viên UIT · ctsv@uit.edu.vn",
      url: "https://ctsv.uit.edu.vn/bai-viet/lien-he",
      club: /\bai\b|tri-tue-nhan-tao|machine-learning|chatbot/.test(
        slug(b.topic),
      )
        ? "CS-UIT AI Club"
        : "",
      clubUrl: "https://aiclub.uit.edu.vn/",
    },
    ueh: {
      channel: "Văn phòng Đoàn – Hội UEH · youth@ueh.edu.vn",
      url: "https://youth.ueh.edu.vn/",
      club: "CLB Nhân sự – Khởi nghiệp (HR - STARTUP)",
      clubUrl:
        "https://hotro.ueh.edu.vn/bai-viet/q-a-hoat-dong-doan-hoi-dhcq-11850",
    },
    tdtu: {
      channel: "Khoa Mỹ thuật công nghiệp · ifa@tdtu.edu.vn",
      url: "https://ifa.tdtu.edu.vn/",
      club: "CLB Truyền thông – Khoa Mỹ thuật Công nghiệp",
      clubUrl:
        "https://student.tdtu.edu.vn/clb-doi-nhom/chuyen-mon/clb-truyen-thong-khoa-my-thuat-cong-nghiep",
    },
    hcmut: {
      channel: "Phòng Công tác sinh viên · ctsv@hcmut.edu.vn",
      url: "https://hcmut.edu.vn/news/item/23468",
    },
  };
  const {
    channel,
    url,
    club = "",
    clubUrl = "",
  } = contacts[school.id] ?? {
    channel: "Đề nghị Phòng Công tác sinh viên kết nối CLB " + t.focus,
    url: school.website,
  };
  const onsite = b.format === "Trực tiếp",
    contest = isContest(b.eventType);
  const costs = [
    ["Phòng và kỹ thuật", onsite ? 1500000 : 500000],
    ["Học liệu và nước uống", b.capacity * (onsite ? 30000 : 10000)],
    ["Truyền thông", 500000],
    ["Diễn giả và giám khảo (dự trù ban đầu)", 1000000],
    ["Giải thưởng", contest ? (b.prizePool ?? 3_000_000) : 0],
  ] as const;
  const total = costs.reduce((sum, [, cost]) => sum + cost, 0);
  const reserve = Math.round(total / 10);
  const money = prizeLabel;
  const budget =
    costs
      .filter(([name, cost]) => cost || (contest && name === "Giải thưởng"))
      .map(([name, cost]) => name + " · " + money(cost) +
        (name === "Giải thưởng" ? (b.prizePool == null ? " (tạm tính, BTC có thể sửa)" : " (theo yêu cầu BTC)") : ""))
      .join("\n") +
    "\nDự phòng 10% · " +
    money(reserve) +
    "\nTổng dự kiến · " +
    money(total + reserve);
  const prospect =
    t.focus === "công nghệ"
      ? "Mây Việt Lab"
      : t.focus === "thiết kế"
        ? "Studio Mực Màu"
        : t.focus === "kinh doanh"
          ? "Quỹ Hạt Mầm"
          : t.focus === "môi trường"
            ? "Vòng Xanh"
            : "Không Gian Trẻ";
  const sponsor =
    "Ứng viên minh họa (giả lập) · " +
    prospect +
    "\n" +
    t.gift +
    ".\nĐề nghị theo phần ngân sách còn thiếu hoặc hiện vật phù hợp. Chỉ công bố quyền lợi đã thỏa thuận. Gửi báo cáo tổng hợp, không chia sẻ dữ liệu sinh viên.";
  const message = `Kính gửi ${club || "đơn vị phụ trách hoạt động sinh viên"} – ${school.name},\nNhóm Hustly Campus mong phối hợp tổ chức ${kindLabel(b).toLowerCase()} “${b.topic}” vào ${hour(b.start + ":00+07:00")} ngày ${dateText(b.start + ":00+07:00")} cho ${b.capacity} người. Mục tiêu là ${b.goal}. Nhờ anh/chị kết nối đầu mối chuyên môn, hỗ trợ truyền thông và xác nhận khả năng bố trí ${b.location}. Xin cảm ơn!`;
  return {
    school,
    channel,
    club,
    url,
    clubUrl,
    budget,
    sponsor,
    message,
    estimate: total + reserve,
    costs,
  };
}
