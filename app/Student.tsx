import { useEffect, useState } from "react";
import {
  attendance,
  mergeAttendance,
  syncError,
  ticketCode,
  sharedId,
} from "@/lib/attendance";
import {
  BadgeCheck,
  Clock,
  MapPin,
  UsersRound,
  ExternalLink,
  Ticket,
  CalendarPlus,
} from "lucide-react";
import { useApp, Head, Empty, Cards, Save, Share, Modal, toggle } from "./ui";
import {
  type Activity,
  availability,
  isContest,
  clubOf,
  dateText,
  hour,
  seats,
  student,
  log,
  mentors,
  campuses,
  learningSchema,
  teams,
} from "@/lib/model";
import { rank, options } from "@/lib/matching";
import { Identity } from "./Profile";
import { OrganizeLink } from "./Promotion";
import { hit } from "@/lib/promotion";
import { HackProgress } from "./Hack";
import { TeamButton } from "./MyTeam";
import { CampusPosts } from "./Outreach";
import { acceptedClubs } from "@/lib/outreach";
function schedule(e: Activity) {
  const stamp = (v: string) =>
    new Date(v).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const escape = (v: string) =>
    v.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[,;]/g, "\\$&");
  const data = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Hustly Campus//Demo//VI",
    "BEGIN:VEVENT",
    "UID:" + e.id + "@campus.demo",
    "DTSTAMP:" + stamp(new Date().toISOString()),
    "DTSTART:" + stamp(e.startAt),
    "DTEND:" + stamp(e.endAt),
    "SUMMARY:" + escape(e.title),
    "LOCATION:" + escape(e.location),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(data);
}
export function Info({ event: e }: { event: Activity }) {
  const c = clubOf(e),
    { s } = useApp();
  return (
    <div className="stack info">
      <div className="meta">
        Demo · {e.kind} · {e.level} ·{" "}
        {e.price ? e.price.toLocaleString("vi-VN") + " đ" : "Miễn phí"}
      </div>
      <h1>{e.title}</h1>
      <p>{e.summary}</p>
      <div className="row">
        <Clock />
        {dateText(e.startAt)} · {hour(e.startAt)} – {hour(e.endAt)} (GMT+7)
      </div>
      <div className="row">
        <MapPin />
        {e.format} · {e.location}
        {e.format === "Trực tiếp" ? " · " + c.campus.name : ""}
      </div>
      <div className="row">
        <UsersRound />
        Dành cho {e.audience.toLowerCase()}
      </div>
      <hr />
      <h3>
        {["Cuộc thi", "Hackathon", "Business Case Competition"].includes(e.kind)
          ? "Sản phẩm và tiêu chí chấm"
          : "Mục tiêu học tập"}
      </h3>
      <p>{e.outcomes}</p>
      <h3>Lịch trình</h3>
      <p>{e.agenda}</p>
      <h3>Điều kiện tham gia</h3>
      <p>{e.prerequisites}</p>
      <h3>Ban tổ chức</h3>
      <a className="link" href={"/campus/" + c.campus.id}>
        {c.name} ·{" "}
        {c.verified || s.confirmed.includes(c.id)
          ? "Đã xác minh"
          : "Chưa xác minh"}
      </a>
      <p>
        Mentor ·{" "}
        {mentors.find((m) => m.id === e.mentorId)?.name || "Chưa xác nhận"}
      </p>
      <h3>Sau hoạt động</h3>
      <p>{e.next}</p>
      <small>
        Nguồn nội bộ · Giả lập ·{" "}
        {e.lastVerifiedAt
          ? "Cập nhật " + dateText(e.lastVerifiedAt)
          : "Chưa xác minh"}
      </small>
    </div>
  );
}
export function Detail({ id }: { id: string }) {
  const { s, update, goStudent } = useApp(),
    [cancel, set] = useState(false),
    [syncing, sync] = useState(false),
    [msg, notify] = useState("");
  const e = s.events.find((v) => v.id === id && v.status === "published");
  if (!e)
    return (
      <Empty>
        Hoạt động không có trong phiên này.{" "}
        <a className="link" href="/events">
          Xem các hoạt động khác
        </a>
      </Empty>
    );
  if (e.origin === "external")
    return (
      <div className="stack">
        <Head title={e.title} sub={e.summary} />
        <p>
          Nguồn bên ngoài · Kaggle · Lịch chưa xác minh. Mở trang không được
          tính là đăng ký.
        </p>
        <a
          target="_blank"
          rel="noopener noreferrer"
          className="btn primary self-start"
          href={e.sourceUrl}
          onClick={() => update((d) => log(d, id, "outbound"))}
        >
          <ExternalLink />
          Mở trang chính thức
        </a>
      </div>
    );
  const reg = s.registrations.find(
      (r) => r.userId === student && r.eventId === id,
    ),
    status = availability(e, s);
  const referringClub = acceptedClubs(s, id).find(
    (c) => c.id === (reg?.ref ?? s.refs[id]),
  );
  async function register() {
    if (!s.profile || s.role !== "student") {
      goStudent();
      return;
    }
    if (sharedId(id)) {
      sync(true);
      try {
        const state = await attendance(s, id, "get");
        if (!state.local && !state.missing) {
          const snapshot = await attendance(s, id, "register", {
            ref: s.refs[id] || "direct",
          });
          update((d) => {
            mergeAttendance(d, id, snapshot);
            hit(d.arrivals?.[id], d.session, "register");
          });
          notify("Đăng ký thành công.");
          return;
        }
      } catch (err) {
        notify(syncError(err));
        return;
      } finally {
        sync(false);
      }
    }
    update((d) => {
      if (
        d.registrations.some((r) => r.eventId === id && r.userId === student)
      ) {
        notify("Bạn đã có vé.");
        return;
      }
      if (availability(e!, d) !== "Đang mở") {
        notify("Hoạt động đã đóng hoặc hết chỗ.");
        return;
      }
      d.registrations.push({
        userId: student,
        eventId: id,
        ref: d.refs[id] || "direct",
      });
      log(d, id, "register");
      hit(d.arrivals?.[id], d.session, "register");
      notify("Đăng ký thành công.");
    });
  }
  return (
    <>
      <div className="crumb">
        {isContest(e.kind) ? (
          <a href="/competitions">← Tất cả cuộc thi</a>
        ) : (
          <a href="/events">Workshop & cơ hội</a>
        )}{" "}
        / Chi tiết
      </div>
      <div className="split">
        <Info event={e} />
        <aside className="stack">
          <div className="panel stack ticket">
            {referringClub && (
              <a
                className="link"
                href={"/campus/" + referringClub.campus.id + "#tin-clb"}
              >
                Giới thiệu bởi {referringClub.name} ·{" "}
                {referringClub.campus.code}
              </a>
            )}
            <div className="between">
              <h3>
                {reg && s.role === "student" ? "Vé tham dự demo" : status}
              </h3>
              <Save id={id} />
            </div>
            {reg && s.role === "student" ? (
              <>
                <p className="row mint">
                  <Ticket /> {reg.attended ? "Đã check-in" : "Đã đăng ký"} ·
                  {ticketCode(reg.ticket)}
                </p>
                <a className="btn primary" href="/me">
                  Xem hồ sơ & vé
                </a>
                {[
                  "Cuộc thi",
                  "Hackathon",
                  "Business Case Competition",
                ].includes(e.kind) && (
                  <a className="link" href="/match">
                    Tìm đồng đội theo hồ sơ →
                  </a>
                )}
                <a className="btn" href={schedule(e)} download={e.id + ".ics"}>
                  <CalendarPlus />
                  Thêm vào lịch
                </a>
                {!reg.attended && (
                  <button className="plain danger" onClick={() => set(true)}>
                    Hủy đăng ký
                  </button>
                )}
              </>
            ) : (
              <>
                <p>
                  Còn {Math.max(0, seats(e, s))} / {e.capacity} chỗ
                </p>
                <small>
                  Hạn đăng ký · {hour(e.registrationDeadline)}{" "}
                  {dateText(e.registrationDeadline)}
                </small>
                <div className="sticky-action">
                  <button
                    disabled={syncing || status !== "Đang mở"}
                    className="btn primary w-full"
                    onClick={register}
                  >
                    {status !== "Đang mở"
                      ? status
                      : !s.profile || s.role !== "student"
                        ? "Đăng ký với vai sinh viên"
                        : "Đăng ký ngay"}
                  </button>
                </div>
              </>
            )}
            {msg && <p role="status">{msg}</p>}
          </div>
          <OrganizeLink id={id} />
          {reg && s.role === "student" && <Share event={e} friend />}
        </aside>
      </div>
      {cancel && (
        <Modal title="Hủy đăng ký?" close={() => set(false)}>
          <p>Vé sẽ bị hủy và chỗ của bạn sẽ được mở lại.</p>
          <button
            className="btn danger"
            disabled={syncing}
            onClick={async () => {
              if (reg?.ticket) {
                sync(true);
                try {
                  const snapshot = await attendance(s, id, "cancel");
                  update((d) => mergeAttendance(d, id, snapshot));
                } catch (err) {
                  notify(syncError(err));
                  set(false);
                  return;
                } finally {
                  sync(false);
                }
              }
              update((d) => {
                d.registrations = d.registrations.filter(
                  (r) => r.userId !== student || r.eventId !== id,
                );
                log(d, id, "cancel", reg?.ref);
              });
              set(false);
              notify("Đã hủy đăng ký.");
            }}
          >
            Xác nhận hủy
          </button>
        </Modal>
      )}
    </>
  );
}
function Recommendations() {
  const { s, update } = useApp();
  const [result, set] = useState<{
    items: ReturnType<typeof rank>;
    mode: string;
  }>();
  const payload = JSON.stringify({
    profile: learningSchema.parse(s.profile!),
    items: options(s),
  });
  useEffect(() => {
    let active = true;
    const input = JSON.parse(payload) as Parameters<typeof rank>[0];
    const fallback = () => ({
      items: rank(input).slice(0, 3),
      mode: "Chế độ mô phỏng",
    });
    set(undefined);
    const timer = window.setTimeout(() => {
      fetch("/api/ai/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        signal: AbortSignal.timeout(47000),
      })
        .then((r) => (r.ok ? r.json() : fallback()))
        .catch(fallback)
        .then((data) => {
          if (active) set(data);
        });
    }, 75);
    return () => {
      window.clearTimeout(timer);
      active = false;
    };
  }, [payload]);
  return (
    <div className="stack">
      <h2>Bước tiếp theo của bạn</h2>
      {result ? (
        <>
          <small>Gợi ý theo hồ sơ · {result.mode}</small>
          <div className="cards">
            {result.items.map((c) => (
              <article key={c.id} className="panel stack">
                <div className="meta">
                  {c.kind === "mentor"
                    ? "Mentor"
                    : c.kind === "team"
                      ? "Dự án"
                      : "Hoạt động"}
                </div>
                <h3>{c.name}</h3>
                <p>{c.reason}</p>
                <div className="between mt-auto">
                  <a
                    className="link"
                    href={
                      c.kind === "event"
                        ? "/events/" + c.id
                        : (c.kind === "team" ? "/teams#" : "/mentors#") + c.id
                    }
                  >
                    Xem chi tiết
                  </a>
                  <button
                    className="plain muted"
                    onClick={() => update((d) => d.tasks.push("skip-" + c.id))}
                  >
                    Bỏ qua
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!result.items.length && (
            <Empty>Chưa có gợi ý phù hợp với lịch của bạn.</Empty>
          )}
          {s.tasks.some((v) => v.startsWith("skip-")) && (
            <button
              className="plain mint self-start"
              onClick={() =>
                update((d) => {
                  d.tasks = d.tasks.filter((t) => !t.startsWith("skip-"));
                })
              }
            >
              Hiện lại gợi ý đã bỏ qua
            </button>
          )}
        </>
      ) : (
        <p role="status">Đang tìm cơ hội phù hợp…</p>
      )}
    </div>
  );
}
export function Me() {
  const { s, update } = useApp(),
    p = s.profile!;
  const regs = s.registrations.filter((r) => r.userId === student);
  return (
    <div className="stack spaced profile-page">
      <Identity p={p} />
      <CampusPosts personal schools={[p.campus, ...s.joined]} />
      <div className="row">
        <a className="btn primary" href="/match">
          Tìm đội với AI
        </a>
        <TeamButton />
      </div>
      <HackProgress />
      <h2>Lịch & minh chứng</h2>
      {!regs.length && (
        <Empty>
          Bạn chưa đăng ký hoạt động.{" "}
          <a href="/events" className="link">
            Tìm workshop
          </a>
        </Empty>
      )}
      {regs.map((r) => {
        const e = s.events.find((v) => v.id === r.eventId)!;
        return (
          <article className="panel stack" key={r.eventId}>
            <div className="between">
              <h3>{e.title}</h3>
              {r.ticket && <strong>{ticketCode(r.ticket)}</strong>}
              <a className="link" href={"/events/" + e.id}>
                Vé & mời bạn
              </a>
            </div>
            <p>
              {dateText(e.startAt)} · {hour(e.startAt)} · {e.location}
            </p>
            {r.attended ? (
              <>
                <div className="mint row">
                  <BadgeCheck />
                  Minh chứng tham dự · {clubOf(e).name} xác nhận ngày{" "}
                  {dateText(new Date(r.attended).toISOString())}
                </div>
                {r.challenge ? (
                  <p>Bài thực hành · {r.challenge}</p>
                ) : (
                  <form
                    className="stack"
                    onSubmit={(ev) => {
                      ev.preventDefault();
                      const value = String(
                        new FormData(ev.currentTarget).get("idea"),
                      ).trim();
                      if (value)
                        update((d) => {
                          d.registrations.find(
                            (v) => v.eventId === e.id && v.userId === student,
                          )!.challenge = value;
                          log(d, e.id, "challenge");
                        });
                    }}
                  >
                    <label>
                      Thử thách nhỏ · Bạn sẽ ứng dụng kiến thức vừa học thế nào?
                      <input name="idea" required maxLength={240} />
                    </label>
                    <button className="btn self-start">
                      Lưu bài thực hành
                    </button>
                  </form>
                )}
              </>
            ) : (
              <p>Đã đăng ký · Chờ BTC check-in</p>
            )}
          </article>
        );
      })}
      <Recommendations />
      <h2>Dự án & yêu cầu</h2>
      {Object.entries(s.requests).map(([id, status]) => (
        <article key={id} className="panel">
          <h3>
            {[...teams, ...mentors].find((v) => v.id === id)?.name} · {status}
          </h3>
          {s.feedback[id] && <p>Phản hồi · {s.feedback[id]}</p>}
        </article>
      ))}
      <div className="row">
        <a className="btn" href="/mentors">
          Tìm mentor
        </a>
        <a className="btn" href="/teams">
          Đội dự án đang tuyển
        </a>
      </div>
      <h2>Đã lưu</h2>
      {s.saved.length ? (
        <Cards
          items={s.events.filter(
            (e) => e.status === "published" && s.saved.includes(e.id),
          )}
        />
      ) : (
        <Empty>Bạn chưa lưu cơ hội nào.</Empty>
      )}
      <h2>Campus của tôi</h2>
      {campuses
        .filter((c) => s.joined.includes(c.id))
        .map((c) => (
          <div className="between" key={c.id}>
            <a href={"/campus/" + c.id} className="link">
              {c.name}
            </a>
            <button
              className="plain"
              onClick={() => update((d) => toggle(d.joined, c.id))}
            >
              Rời campus
            </button>
          </div>
        ))}
    </div>
  );
}
