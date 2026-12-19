import { useState } from "react";
import { ArrowUpRight, Building2, Mail, Send } from "lucide-react";
import {
  availability,
  clubOf,
  clubs,
  dateText,
  eventStats,
  hour,
  student,
  type Activity,
  type ClubId,
} from "@/lib/model";
import { campusPosts, respond, sendInvite, suggestClubs } from "@/lib/outreach";
import { Empty, Head, Modal, Share, navigate, useApp } from "./ui";

export function Outreach({ event: e }: { event: Activity }) {
  const { s, update } = useApp();
  const [editing, edit] = useState<ClubId>();
  const [expanded, expand] = useState(false);
  const [message, write] = useState("");
  const invited = s.outreach?.filter((x) => x.eventId === e.id) ?? [];
  const list = suggestClubs(s, e);
  const selected = clubs.find((c) => c.id === editing);
  const open = availability(e, s) === "Đang mở";
  if (!open && !invited.length) return null;
  function inbox(id: ClubId) {
    update((d) => {
      d.role = "club";
      d.focus = e.id;
    });
    navigate("/club?club=" + id);
  }
  return (
    <section className="panel stack outreach" id="ket-noi">
      <div className="between">
        <div>
          <div className="eyebrow">
            <Building2 size={18} /> Mạng lưới campus · Demo
          </div>
          <h2>Kết nối với CLB sinh viên</h2>
          <strong className="mint">{e.title} · {dateText(e.startAt)}</strong>
        </div>
        {list.length > 3 && (
          <button
            className="plain link"
            onClick={() => expand(!expanded)}
            aria-expanded={expanded}
          >
            {expanded ? "Thu gọn" : "Xem tất cả CLB (" + list.length + ")"}
          </button>
        )}
      </div>
      <p>
        Chọn CLB theo chủ đề và địa phương. Khi CLB đồng ý, tin sẽ xuất hiện
        trên trang trường và trong hồ sơ sinh viên của trường đó.
      </p>
      <div className="outreach-list">
        {list
          .filter(
            ({ club }, i) =>
              expanded || i < 3 || invited.some((x) => x.clubId === club.id),
          )
          .map(({ club: c, reason }) => {
            const invite = invited.find((x) => x.clubId === c.id);
            const stats = eventStats(s, e.id, c.id);
            return (
              <article key={c.id} className="outreach-row">
                <div>
                  <strong>{c.name}</strong>
                  <small>{c.campus.name}</small>
                </div>
                <div>
                  <b>{c.topics}</b>
                  <small>{reason}</small>
                </div>
                {invite ? (
                  <div>
                    <strong className="mint">
                      {invite.status === "Đã chấp nhận"
                        ? "Đã đăng trên campus"
                        : invite.status === "Đang chờ"
                          ? "Chờ CLB phản hồi"
                          : "Đã từ chối"}
                    </strong>
                    {invite.status === "Đã chấp nhận" && (
                      <small>
                        {!s.cloud?.[e.id]?.owner && stats["Lượt xem riêng biệt"] + " lượt xem · "}
                        {stats["Đăng ký"]} đăng ký · {stats["Tham dự"]} tham dự
                      </small>
                    )}
                    <button className="plain link" onClick={() => inbox(c.id)}>
                      Xem với vai CLB →
                    </button>
                  </div>
                ) : open ? (
                  <button
                    className="btn"
                    onClick={() => {
                      edit(c.id);
                      write(
                        `Chào ${c.name}, BTC mời CLB giới thiệu “${e.title}” đến sinh viên ${c.campus.code}. Hoạt động dành cho ${e.audience.toLowerCase()}. Mong CLB đăng tin trên campus trước ngày ${dateText(e.registrationDeadline)}. Cảm ơn CLB!`,
                      );
                    }}
                  >
                    <Mail />
                    Mời CLB
                  </button>
                ) : (
                  <small>{availability(e, s)}</small>
                )}
              </article>
            );
          })}
      </div>
      <small>
        CLB và lời mời đều giả lập trong trình duyệt này. Không gửi email hay
        đăng bài ra ngoài.
      </small>
      {selected && (
        <Modal title="Mời CLB đăng tin" close={() => edit(undefined)}>
          <strong>
            {selected.name} · {selected.campus.code}
          </strong>
          <p>
            {e.title} · {dateText(e.startAt)} · {e.format}
          </p>
          <label>
            Lời nhắn cho CLB
            <textarea
              rows={5}
              maxLength={500}
              value={message}
              onChange={(ev) => write(ev.target.value)}
            />
          </label>
          <small>
            CLB chỉ nhận thông tin công khai và lời nhắn. Không đưa thông tin cá
            nhân vào đây.
          </small>
          <button
            className="btn primary"
            disabled={!message.trim() || !open}
            onClick={() => {
              update((d) => sendInvite(d, e.id, selected.id, message));
              edit(undefined);
            }}
          >
            <Send />
            Gửi lời mời demo
          </button>
        </Modal>
      )}
    </section>
  );
}

export function ClubInbox() {
  const { s, update } = useApp();
  const [id, select] = useState(
    () =>
      new URLSearchParams(location.search).get("club") ||
      s.outreach?.[0]?.clubId ||
      clubs[0].id,
  );
  const club = clubs.find((c) => c.id === id) ?? clubs[0];
  const inbox = (s.outreach ?? []).filter((x) => x.clubId === club.id);
  return (
    <div className="stack spaced">
      <Head
        title="Lời mời từ ban tổ chức"
        sub="Vai đại diện CLB · Chỉ đăng trong bản demo trên trình duyệt này."
      >
        <button
          className="btn"
          onClick={() => {
            update((d) => {
              d.role = "org";
            });
            navigate("/organizer#ket-noi");
          }}
        >
          Trở về vai BTC
        </button>
      </Head>
      <label>
        CLB đang đại diện
        <select value={club.id} onChange={(ev) => select(ev.target.value)}>
          {clubs.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} · {c.campus.code} (
              {s.outreach?.filter(
                (x) => x.clubId === c.id && x.status === "Đang chờ",
              ).length ?? 0}{" "}
              lời mời mới)
            </option>
          ))}
        </select>
      </label>
      {!inbox.length && (
        <Empty>
          CLB chưa nhận lời mời. Chuyển sang vai BTC để mời CLB giới thiệu một
          hoạt động.
        </Empty>
      )}
      {inbox.map((x) => {
        const e = s.events.find((e) => e.id === x.eventId);
        if (!e || e.status !== "published")
          return <Empty key={x.eventId}>Hoạt động đang tạm ẩn.</Empty>;
        const open = availability(e, s) === "Đang mở";
        return (
          <article key={e.id} className="panel stack">
            <div className="eyebrow">
              {e.kind} · {clubOf(e).name} · {clubOf(e).campus.code}
            </div>
            <h2>{e.title}</h2>
            <p>{e.summary}</p>
            <b>
              {hour(e.startAt)} · {dateText(e.startAt)} · {e.format} ·{" "}
              {e.location}
            </b>
            <p>
              Hạn đăng ký lúc {hour(e.registrationDeadline)} ngày{" "}
              {dateText(e.registrationDeadline)} · {e.capacity} chỗ
            </p>
            <blockquote className="club-message">{x.message}</blockquote>
            <details>
              <summary>Nội dung giới thiệu và điều kiện</summary>
              <p>{e.promo}</p>
              <p>{e.prerequisites}</p>
            </details>
            {!open ? (
              <strong>{availability(e, s)} · Đã ngừng nhận đăng ký.</strong>
            ) : x.status === "Đang chờ" ? (
              <div className="row">
                <button
                  className="btn primary"
                  onClick={() => update((d) => respond(d, e.id, club.id, true))}
                >
                  Đồng ý đăng trên campus
                </button>
                <button
                  className="btn"
                  onClick={() =>
                    update((d) => respond(d, e.id, club.id, false))
                  }
                >
                  Từ chối
                </button>
              </div>
            ) : x.status === "Đã từ chối" ? (
              <strong>Đã từ chối · Tin chưa được đăng.</strong>
            ) : (
              <>
                <a
                  className="link row"
                  href={"/campus/" + club.campus.id + "#tin-clb"}
                >
                  Xem tin trên campus {club.campus.code}
                  <ArrowUpRight size={19} />
                </a>
                <Share event={e} clubId={club.id} />
              </>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function CampusPosts({
  schools,
  personal = false,
}: {
  schools: string[];
  personal?: boolean;
}) {
  const { s } = useApp();
  const posts = campusPosts(s, schools).filter(
    ({ event }) =>
      !personal ||
      !s.registrations.some(
        (r) => r.eventId === event.id && r.userId === student,
      ),
  );
  if (!posts.length) return null;
  return (
    <section className="stack" id="tin-clb">
      <h2>{personal ? "Cơ hội từ CLB trường bạn" : "CLB giới thiệu"}</h2>
      {posts.map(({ event: e, club }) => (
        <a
          key={e.id}
          className="panel between club-post"
          href={e.sourceUrl + "?ref=" + club.id}
        >
          <div>
            <div className="eyebrow">
              {club.name} · {club.campus.code} · Giả lập
            </div>
            <h3>{e.title}</h3>
            <small>
              {e.kind} · {e.format} · Hạn đăng ký{" "}
              {dateText(e.registrationDeadline)}
            </small>
          </div>
          <span className="link">Xem và đăng ký →</span>
        </a>
      ))}
    </section>
  );
}
