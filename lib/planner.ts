import { z } from "zod";
import {
  campuses,
  organizers,
  slug,
  initialBrief,
  planSchema,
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
    kind: z.enum(["Workshop", "Cuộc thi"]),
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
export function requestedCity(text: string) {
  const q = " " + slug(text).replaceAll("-", " ") + " ";
  if (/ (tp ?hcm|hcm|ho chi minh|sai gon) /.test(q)) return hcm;
  return locations.find((c) =>
    q.includes(" " + slug(c).replaceAll("-", " ") + " "),
  );
}
function theme(text: string) {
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
    /\bai\b|lap trinh|code|hackathon|python|du lieu|cong nghe|tri tue|phan mem|web|robot|chatbot/.test(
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
  const contest = b.eventType === "Cuộc thi";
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
    contest = kind === "Cuộc thi";
  const outline = localOutline(
    text.replace(/^.*?(?:cuộc thi|hackathon)\s*(?:về\s+)?/iu, ""),
  );
  const school = schools(city, text)[0],
    t = theme(text);
  const capacity =
    outline.capacity ?? generated?.capacity ?? (contest ? 120 : 60);
  const format =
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
    outline.duration ?? generated?.duration ?? (contest ? 240 : 120);
  const topic =
    /chatbot/i.test(text) && /^ai$/i.test(outline.topic)
      ? "Xây chatbot AI"
      : outline.topic;
  const b: Brief = {
    ...initialBrief(),
    eventType: kind,
    topic,
    capacity,
    format,
    start,
    duration,
    closeAt: new Date(
      Date.parse(start + ":00+07:00") - (contest ? 3 : 1) * 86400000,
    ).toISOString(),
    goal: generated?.goal ?? "Hoàn thành " + t.product,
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
    notes: generated?.preparation ?? operations(b),
    mode: generated ? "AI" : "Chế độ mô phỏng",
  };
}
export function samplePlan(b: Brief): Plan {
  const t = theme(b.topic),
    contest = b.eventType === "Cuộc thi",
    dur = b.duration;
  const [a, c, d] = [0.12, 0.33, 0.78].map((v) => Math.round(v * dur));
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
  const contest = b.eventType === "Cuộc thi";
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
    contest = b.eventType === "Cuộc thi";
  const costs = [
    ["Phòng và kỹ thuật", onsite ? 1500000 : 500000],
    ["Học liệu và nước uống", b.capacity * (onsite ? 30000 : 10000)],
    ["Truyền thông và diễn giả", 1500000],
    ["Giải thưởng", contest ? 3000000 : 0],
  ] as const;
  const total = costs.reduce((sum, [, cost]) => sum + cost, 0);
  const money = (v: number) => v.toLocaleString("vi-VN") + " đ";
  const budget =
    costs
      .filter((c) => c[1])
      .map((c) => c[0] + " · " + money(c[1]))
      .join("\n") +
    "\nDự phòng 10% · " +
    money(total / 10) +
    "\nTổng dự kiến · " +
    money(total + total / 10);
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
    ".\nGói đồng hành · " +
    money(Math.round(total / 2)) +
    " hoặc hiện vật tương đương, ghi nhận trên poster sau khi đồng ý.\nGói chuyên môn · 1 chuyên gia và 1 buổi góp ý. Gửi báo cáo tổng hợp, không chia sẻ dữ liệu sinh viên.";
  const message = `Kính gửi ${club || "đơn vị phụ trách hoạt động sinh viên"} – ${school.name},\nNhóm Hustly Campus mong phối hợp tổ chức ${kindLabel(b).toLowerCase()} “${b.topic}” vào ${hour(b.start + ":00+07:00")} ngày ${dateText(b.start + ":00+07:00")} cho ${b.capacity} người. Mục tiêu là ${b.goal}. Nhờ anh/chị kết nối đầu mối chuyên môn, hỗ trợ truyền thông và xác nhận khả năng bố trí ${b.location}. Xin cảm ơn!`;
  return { school, channel, club, url, clubUrl, budget, sponsor, message };
}
