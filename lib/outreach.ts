import {
  availability,
  clubs,
  clubOf,
  slug,
  type Activity,
  type ClubId,
  type State,
} from "./model";

const vocabulary: Record<string, RegExp> = {
  AI: /\b(ai|chatbot|tri tue nhan tao|machine learning)\b/,
  "Dữ liệu": /du lieu|\bdata\b/,
  "Lập trình": /lap trinh|python|hackathon|phan mem|ung dung|chatbot|cong nghe/,
  "Thiết kế": /thiet ke|design|figma|\b(ui|ux)\b/,
  "Kinh doanh": /kinh doanh|khoi nghiep|tai chinh|startup|pitch/,
  "Môi trường": /moi truong|tai che|ben vung|xanh/,
};
export function suggestClubs(s: State, e: Activity) {
  const host = clubOf(e).campus;
  const text = slug(
    [e.title, e.topic, e.goal, e.audience].join(" "),
  ).replaceAll("-", " ");
  return clubs
    .filter(
      (c) =>
        c.id !== e.organizerId && (c.verified || s.confirmed.includes(c.id)),
    )
    .map((c) => {
      const matched = c.topics
        .split(" · ")
        .filter((k) => vocabulary[k]?.test(text) ?? text.includes(slug(k)));
      const local = c.campus.city === host.city;
      const reason = [
        matched.length ? "Cùng chủ đề " + matched.join(", ") : "",
        local ? "Cùng địa phương" : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return {
        club: c,
        reason: reason || "Mở rộng sang trường khác",
        score:
          matched.length * 4 +
          (local ? (e.format === "Trực tiếp" ? 6 : 2) : 0) +
          (c.campus.id === host.id ? 1 : 0),
      };
    })
    .sort((a, b) => b.score - a.score);
}
export function acceptedClubs(s: State, id: string) {
  return clubs.filter((c) =>
    s.outreach?.some(
      (x) =>
        x.eventId === id && x.clubId === c.id && x.status === "Đã chấp nhận",
    ),
  );
}
export function campusPosts(s: State, schoolIds: string[]) {
  return s.events.flatMap((e) => {
    if (availability(e, s) !== "Đang mở") return [];
    const club = acceptedClubs(s, e.id).find((c) =>
      schoolIds.includes(c.campus.id),
    );
    return club ? [{ event: e, club }] : [];
  });
}
export function sendInvite(
  s: State,
  id: string,
  clubId: ClubId,
  message: string,
) {
  const event = s.events.find((e) => e.id === id);
  if (
    s.role !== "org" ||
    !event ||
    !message.trim() ||
    availability(event, s) !== "Đang mở" ||
    !suggestClubs(s, event).some(({ club }) => club.id === clubId) ||
    s.outreach?.some((x) => x.eventId === id && x.clubId === clubId)
  )
    return;
  (s.outreach ??= []).unshift({
    eventId: id,
    clubId,
    status: "Đang chờ",
    message: message.trim().slice(0, 500),
  });
}
export function respond(s: State, id: string, clubId: ClubId, yes: boolean) {
  const event = s.events.find((e) => e.id === id);
  const invite = s.outreach?.find(
    (x) => x.eventId === id && x.clubId === clubId,
  );
  if (
    s.role !== "club" ||
    !event ||
    availability(event, s) !== "Đang mở" ||
    invite?.status !== "Đang chờ"
  )
    return;
  invite.status = yes ? "Đã chấp nhận" : "Đã từ chối";
}
