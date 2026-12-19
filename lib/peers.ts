import { z } from "zod";
import { slug, learningSchema, goals, times, type Profile } from "./model";

export const peers = [
  [
    "Mai Anh",
    "uit",
    "AI/ML, Python",
    "Làm trợ lý ôn tập dùng dữ liệu môn học mở.",
  ],
  [
    "Bảo Ngọc",
    "tdtu",
    "UI/UX, Figma",
    "Thiết kế ứng dụng dẫn đường trong khuôn viên cho tân sinh viên.",
  ],
  [
    "Nam Khôi",
    "ueh",
    "Marketing, Sản phẩm",
    "Thử nghiệm chợ trao đổi giáo trình cũ.",
  ],
  ["Tuấn Duy", "hust", "Backend, DevOps", "Xây công cụ ghép lịch cho CLB."],
  [
    "Hạ Vy",
    "ctu",
    "Nghiên cứu, Dữ liệu",
    "Đo lượng rác và thử giải pháp tái sử dụng trong trường.",
  ],
  [
    "Nhật Minh",
    "hcmut",
    "Dữ liệu, Backend",
    "Tạo công cụ hỏi đáp học bổng có trích nguồn.",
  ],
  [
    "Minh Thư",
    "ud",
    "Figma, Frontend",
    "Mình thích thiết kế sản phẩm học tập dễ tiếp cận.",
  ],
  [
    "Gia Bảo",
    "ueh",
    "Thuyết trình, Kinh doanh",
    "Làm mô hình kết nối việc làm bán thời gian.",
  ],
  [
    "Thanh Vân",
    "uit",
    "Frontend, Mobile",
    "Mình muốn xây app tìm nhóm làm đồ án.",
  ],
  [
    "Hải Đăng",
    "hcmut",
    "Dữ liệu, Thuyết trình",
    "Xây bản đồ trạm nước miễn phí cho sinh viên.",
  ],
].map(([name, campus, skills, idea], i) => ({
  id: "peer-" + i,
  name,
  campus,
  skills,
  idea,
  goal: goals[i % 5],
  track: ["Expand", "Enhance", "Pivot"][i % 3],
  time: times[1 + (i % 3)],
  avatar: "pixel-" + (i * 2 + 1),
  invited: [0, 6].includes(i),
}));
export type Peer = (typeof peers)[number];
export type Connections = {
  team?: { name: string; idea: string; needs: string[] };
  sent: string[];
  passed: string[];
  matched: string[];
  messages: Record<string, string[]>;
  ranking?: { key: string; ids: string[]; mode: string };
};
export const emptyConnections = (): Connections => ({
  sent: [],
  passed: [],
  matched: [],
  messages: {},
});
export const pending = (c?: Connections) =>
  peers.filter(
    (x) => x.invited && !c?.matched.includes(x.id) && !c?.passed.includes(x.id),
  );
export const teamSkills = [
  "AI/ML",
  "Dữ liệu",
  "Frontend",
  "Backend",
  "Mobile",
  "UI/UX",
  "Sản phẩm",
  "Kinh doanh",
  "Thuyết trình",
  "DevOps",
  "Marketing",
  "Python",
  "Figma",
  "Blockchain",
  "Nghiên cứu",
] as const;
export const teamLimit = 3;
export function teamNeeds(p: Profile, c: Connections) {
  const focus: Record<string, string[]> = {
    AI: ["AI/ML", "Backend", "UI/UX"],
    "Thiết kế": ["UI/UX", "Frontend", "Nghiên cứu"],
    "Kinh doanh": ["Kinh doanh", "Sản phẩm", "Marketing"],
    "Lập trình": ["Frontend", "Backend", "DevOps"],
    "Môi trường": ["Nghiên cứu", "Dữ liệu", "Thuyết trình"],
  };
  const covered = [
    p.skills,
    ...peers.filter((x) => c.matched.includes(x.id)).map((x) => x.skills),
  ].flatMap((v) => v.split(",").map((x) => x.trim()));
  const needs = c.team?.needs.length ? c.team.needs : (focus[p.goal] ?? []);
  return needs.filter((k) => !covered.includes(k));
}
export const peerSchema = learningSchema
  .extend({
    track: z.string().max(60),
    needs: z.array(z.enum(teamSkills)).max(teamSkills.length).optional(),
  })
  .strict();
export const peerInput = (p: Profile, needs: string[] = []) =>
  peerSchema.parse({ ...learningSchema.parse(p), track: p.track || "", needs });
export const peerOrder = z
  .object({ ids: z.array(z.string().max(25)).length(peers.length) })
  .strict();
// Compare interests on-device. The student's free text never goes to the model.
function sameIdea(p: Profile, x: Peer) {
  const own = slug(p.bio || "");
  return [
    "hoc-bong",
    "tai-che",
    "do-an",
    "hoc-tap",
    "ung-dung",
    "tiep-can",
    "lich",
    "clb",
    "giao-trinh",
    "viec-lam",
    "nuoc",
    "on-tap",
  ].some((k) => own.includes(k) && slug(x.idea).includes(k));
}
export function reasons(p: Profile, x: Peer, needs: string[] = []) {
  const skills = p.skills
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  const adds = x.skills.split(", ").filter((v) => needs.includes(v));
  return [
    x.goal === p.goal && "Cùng quan tâm " + p.goal,
    adds.length > 0 && "Đội cần " + adds.join(", "),
    sameIdea(p, x) && "Có ý tưởng chung",
    x.track === p.track && "Cùng hướng " + x.track,
    x.time === p.time && "Cùng rảnh " + x.time.toLowerCase(),
    p.campus === x.campus && "Cùng trường",
    !adds.length &&
      skills.length > 0 &&
      x.skills.split(", ").some((k) => !skills.includes(k)) &&
      "Bổ sung kỹ năng",
  ].filter(Boolean);
}
export function rankPeers(
  p: Profile,
  order: string[] = [],
  needs: string[] = [],
) {
  function score(x: Peer) {
    return (
      (x.goal === p.goal ? 100 : 0) +
      (x.skills.split(", ").some((v) => needs.includes(v)) ? 38 : 0) +
      (sameIdea(p, x) ? 30 : 0) +
      (order.includes(x.id) ? (peers.length - order.indexOf(x.id)) * 2 : 0) +
      reasons(p, x, needs).length +
      (x.time === p.time ? 5 : 0) +
      (x.track === p.track ? 4 : 0)
    );
  }
  return [...peers].sort((a, b) => score(b) - score(a));
}
