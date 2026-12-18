import { z } from "zod";
import {
  learningSchema,
  mentors,
  teams,
  has,
  times,
  type State,
  availability,
} from "./model";
const candidate = z.object({
  id: z.string().max(130),
  name: z.string().max(180),
  kind: z.enum(["mentor", "team", "event"]),
  topic: z.string().max(200),
  time: z.string().max(30),
  eligible: z.boolean(),
  deadline: z.number().nullable(),
});
export const matchSchema = z.object({
  profile: learningSchema,
  items: z.array(candidate).max(150),
});
export type Match = z.infer<typeof matchSchema>;
export type Candidate = z.infer<typeof candidate>;
export function options(s: State): Candidate[] {
  const free = (id: string) =>
    !s.tasks.includes("skip-" + id) && !s.requests[id];
  return [
    ...mentors
      .filter((m) => free(m.id))
      .map((m) => ({
        id: m.id,
        name: m.name,
        kind: "mentor" as const,
        topic: m.topic + " " + m.skill,
        time: m.time,
        eligible: m.verified,
        deadline: null,
      })),
    ...teams
      .filter((t) => free(t.id))
      .map((t) => ({
        id: t.id,
        name: t.name,
        kind: "team" as const,
        topic: t.topic + " " + t.need,
        time: times[0],
        eligible: true,
        deadline: null,
      })),
    ...s.events
      .filter(
        (e) =>
          free(e.id) &&
          e.origin === "internal" &&
          !s.registrations.some(
            (r) => r.eventId === e.id && r.userId === "sv-demo",
          ),
      )
      .map((e) => ({
        id: e.id,
        name: e.title,
        kind: "event" as const,
        topic: e.topic,
        time: times[
          +e.start.slice(11, 13) < 12 ? 1 : +e.start.slice(11, 13) < 18 ? 2 : 3
        ],
        eligible:
          availability(e, s) === "Đang mở" &&
          e.level === "Nhập môn" &&
          !e.price,
        deadline: Date.parse(e.registrationDeadline),
      })),
  ];
}
export function rank({ profile: p, items }: Match, now = Date.now()) {
  const skill = [p.major, ...p.skills.split(",")]
    .map((v) => v.trim())
    .filter(Boolean);
  const fit = (c: Candidate) => has(c.topic, p.goal);
  const matchSkill = (c: Candidate) => skill.find((k) => has(c.topic, k));
  const score = (c: Candidate) =>
    Number(fit(c)) * 6 +
    Number(!!matchSkill(c)) * 3 +
    Number(c.time === p.time);
  const pool = items
    .filter(
      (c) =>
        c.eligible &&
        (c.deadline === null || c.deadline > now) &&
        (p.time === times[0] || c.time === times[0] || c.time === p.time),
    )
    .sort((a, b) => score(b) - score(a));
  const best = pool.filter(
    (c, i) => pool.findIndex((v) => v.kind === c.kind) === i,
  );
  return [...best, ...pool.filter((c) => !best.includes(c))].map((c) => ({
    ...c,
    reason:
      (fit(c)
        ? "Phù hợp với mục tiêu " + p.goal
        : matchSkill(c)
          ? "Liên quan đến " + matchSkill(c)
          : c.kind === "mentor"
            ? "Có lịch cố vấn để bạn trao đổi về " + c.topic
            : c.kind === "team"
              ? "Đội đang tìm thành viên cho dự án " + c.topic
              : "Hoạt động nhập môn miễn phí") +
      " · " +
      (c.time === times[0] ? "Lịch linh hoạt" : c.time),
  }));
}
export const orderSchema = z
  .object({ ids: z.array(z.string()).max(3) })
  .strict();
