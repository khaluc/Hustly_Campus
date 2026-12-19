import { z } from "zod";
import { briefSchema, mentors, teams, slug } from "./model";

export const promptSchema = z
  .object({
    text: z.string().trim().min(2).max(600),
    kind: z.enum(["ask", "workshop"]),
  })
  .strict();
// Only return content fields. Operation, schedule, venue and approval stay with the organizer.
export const outlineSchema = briefSchema
  .pick({ topic: true, goal: true, audience: true })
  .extend({
    duration: briefSchema.shape.duration.nullable(),
    capacity: briefSchema.shape.capacity.nullable(),
    format: briefSchema.shape.format.nullable(),
    level: briefSchema.shape.level.nullable(),
  })
  .strict();
export type Outline = z.infer<typeof outlineSchema>;
export const answerSchema = z
  .object({
    answer: z.string().trim().min(1).max(640),
    page: z.enum([
      "mentors",
      "teams",
      "events",
      "campus",
      "competitions",
      "hack",
      "organizer",
      "me",
    ]),
  })
  .strict();
export const destinations = {
  mentors: "Tìm mentor",
  teams: "Tìm đồng đội",
  events: "Xem workshop",
  campus: "Tra cứu trường",
  competitions: "Xem tất cả cuộc thi",
  hack: "Xem HACK@HUSTLY",
  organizer: "Mở AI Event Studio",
  me: "Mở hồ sơ",
};
const replies = {
  mentors:
    "Vào mục Mentor, lọc theo chuyên môn và xem lịch trước khi gửi yêu cầu cố vấn. Phản hồi sẽ xuất hiện trong hồ sơ.",
  teams:
    "Mở Tìm đội để xem gợi ý theo mục tiêu, kỹ năng và lịch rảnh. Chọn Mời vào đội hoặc Đồng ý ghép đội. Khi cả hai đồng ý, chọn Mở đội để xem thành viên.",
  events:
    "Vào Workshop, chọn chủ đề và lọc các buổi đang mở. Đăng ký bằng vai sinh viên để nhận vé cho hoạt động nội bộ.",
  campus:
    "Tìm trường theo tên, mã hoặc tỉnh thành trong Campus. Mở trang của trường để xem hoạt động và tham gia.",
  competitions:
    "Vào Cuộc thi để tìm theo chủ đề hoặc trường. Chọn Đang mở để xem những cuộc thi còn nhận đăng ký trên Campus.",
  hack: "HACK@HUSTLY 2026 có ba hướng Enhance, Expand và Pivot. Vào trang cuộc thi để xem đề bài, lịch thi và lưu ý tưởng vào hồ sơ.",
  organizer:
    "Chọn Soạn workshop, nhập chủ đề, đối tượng, thời lượng và quy mô. Kiểm tra các trường trong AI Event Studio trước khi tạo và duyệt bản nháp.",
  me: "Trong Hồ sơ của tôi, bạn có thể sửa thông tin, chọn kỹ năng và xem minh chứng sau khi được BTC check-in.",
};
export const assistantContext = {
  pages: replies,
  mentors: mentors
    .filter((m) => m.verified)
    .map((m) => [m.name, m.topic, m.skill, m.day, m.time]),
  teams: teams.map((t) => [t.name, t.need, t.topic]),
};
export function localAnswer(text: string): z.infer<typeof answerSchema> {
  const q = slug(text).replaceAll("-", " ");
  const page = /mentor|co van|huong dan vien/.test(q)
    ? "mentors"
    : /to chuc|tao workshop|soan workshop|mo workshop|tao su kien/.test(q)
      ? "organizer"
      : /tim doi|dong doi|tham gia doi|du an|team|ghep doi/.test(q)
        ? "teams"
        : /hack hustly|track|expand|pivot|enhance/.test(q)
          ? "hack"
          : /hackathon|cuoc thi|business case/.test(q)
            ? "competitions"
            : /ho so|ky nang|check in|minh chung|avatar/.test(q)
              ? "me"
              : /dai hoc|hoc vien|campus|tim truong/.test(q)
                ? "campus"
                : "events";
  const mentor =
    page === "mentors" &&
    assistantContext.mentors.find(([, topic, skill]) =>
      [topic, skill].some((word) =>
        (" " + q + " ").includes(" " + slug(word).replaceAll("-", " ") + " "),
      ),
    );
  return {
    page,
    answer: mentor
      ? mentor[0] +
        " có chuyên môn " +
        mentor[2] +
        ", lịch demo vào " +
        mentor[3].toLowerCase() +
        " · " +
        mentor[4].toLowerCase() +
        ". " +
        replies.mentors
      : replies[page],
  };
}
export function localOutline(text: string): Outline {
  const q = slug(text).replaceAll("-", " ");
  const time = q.match(/(\d+) (gio|phut|tieng|h|min)\b/);
  const duration = time
    ? Number(time[1]) * (["phut", "min"].includes(time[2]) ? 1 : 60)
    : null;
  const count = Number(
    q.match(/(\d+) (nguoi|sinh vien|ban|hoc vien|hoc sinh|sv)\b/)?.[1],
  );
  const topic =
    text
      .replace(/^.*?workshop\s*(về\s+)?/i, "")
      .split(
        /[,;\n]|\s+(?:cho|trong|kéo dài|với|từ|ở|tại)\s+|\s+\d+\s*(?:tiếng|giờ|phút)/i,
      )[0]
      .trim()
      .slice(0, 125) || text.slice(0, 125);
  const audience = text
    .match(
      /\bcho\s+(?:\d+\s+)?([^,;\n]+?)(?=\s+(?:trong|kéo dài|tại|vào|với)\s+|[,;\n]|$)/i,
    )?.[1]
    ?.trim();
  return {
    topic,
    goal: "Thực hành " + topic + " qua một bài tập nhóm",
    audience: audience?.slice(0, 160) || "Sinh viên quan tâm đến " + topic,
    duration: duration && duration >= 30 && duration <= 480 ? duration : null,
    capacity: count >= 1 && count <= 2000 ? count : null,
    format: /online|truc tuyen/.test(q)
      ? "Trực tuyến"
      : /offline|truc tiep/.test(q)
        ? "Trực tiếp"
        : null,
    level: q.includes("nang cao")
      ? "Nâng cao"
      : q.includes("trung cap")
        ? "Trung cấp"
        : /nhap mon|moi bat dau|co ban/.test(q)
          ? "Nhập môn"
          : null,
  };
}
