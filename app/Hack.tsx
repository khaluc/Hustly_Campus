import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Trophy,
  Bookmark,
  Bell,
  CalendarClock,
} from "lucide-react";
import { teams } from "@/lib/model";
import { useApp, Modal, navigate } from "./ui";

const official = "https://www.hustlyspace.com/c/6Egf9ne6yu";
const pool =
  "https://www.hustlyspace.com/competition/1bc0393a-5b01-4608-9a4d-13d2ec9d479e/pool";
const booklet =
  "https://drive.google.com/file/d/1c0gS0M9x1d6NrGTUlyJoeAMXlENXf0Ih/view?usp=sharing";
export const tracks = [
  {
    name: "Enhance",
    description:
      "Cải thiện một bước đang có trong hành trình thi, từ tìm cuộc thi đến chấm bài.",
    ideas: [
      [
        "Đọc nhanh thể lệ",
        "Đối chiếu hồ sơ với điều kiện dự thi, chỉ ra yêu cầu còn thiếu và dẫn đến đúng mục trong thể lệ.",
        "AI · UX",
        2,
      ],
      [
        "Bản đồ kỹ năng đội",
        "Tìm kỹ năng đội còn thiếu và gợi ý đồng đội dựa trên vai trò, lịch rảnh, mục tiêu.",
        "Dữ liệu · Sản phẩm",
        3,
      ],
    ],
  },
  {
    name: "Expand",
    description:
      "Dùng nền tảng sẵn có để phục vụ một nhóm người dùng, nhu cầu hoặc thị trường mới.",
    ideas: [
      [
        "Hustly Campus",
        "Giúp CLB tạo workshop từ vài dòng mô tả. Sau check-in, kết nối sinh viên với mentor, dự án và cuộc thi.",
        "AI · Cộng đồng",
        3,
      ],
      [
        "Phòng cố vấn mở",
        "Ghép nhóm sinh viên có cùng vướng mắc với một mentor, rồi tạo kế hoạch cho buổi trao đổi đầu tiên.",
        "AI · Thiết kế",
        2,
      ],
    ],
  },
  {
    name: "Pivot",
    description:
      "Đề xuất hướng đi mới cho HustlySpace và kiểm chứng lý do nên thay đổi.",
    ideas: [
      [
        "Xưởng thử ý tưởng",
        "Biến giả thuyết của đội thành bộ câu hỏi phỏng vấn và tổng hợp phản hồi thành việc cần thử tiếp.",
        "Nghiên cứu · AI",
        3,
      ],
      [
        "Hồ sơ từ sản phẩm",
        "Tạo hồ sơ năng lực từ bản demo và phần việc từng người xác nhận, có dẫn chứng cho mỗi kỹ năng.",
        "AI · Lập trình",
        4,
      ],
    ],
  },
] as const;
export const trackLabel = (i: number) =>
  "Track 0" + (i + 1) + " · " + tracks[i].name;
const due = Date.parse("2026-12-19T21:00:00+07:00");
function deadline() {
  return Date.now() >= due ? "Đã hết hạn nộp bài" : "Hạn nộp bài";
}
export function CompetitionBanner() {
  return (
    <a className="hack-banner" href="/hack">
      <span className="row">
        <Trophy size={19} />
        <strong>HACK@HUSTLY 2026</strong>
      </span>
      <span>{deadline()} · 21:00 ngày 19/12/2026</span>
      <span className="row">
        Khám phá 3 track <ArrowRight size={17} />
      </span>
    </a>
  );
}
export function Ideas() {
  const { s, update } = useApp();
  const p = s.role === "student" ? s.profile : undefined;
  const [active, set] = useState(() =>
    Math.max(
      0,
      tracks.findIndex((t) => t.name === (p?.track || "Expand")),
    ),
  );
  const [detail, view] = useState<number>();
  const track = tracks[active];
  const selected = detail === undefined ? null : track.ideas[detail];
  function pick(idea?: string) {
    if (!p) {
      update((d) => {
        d.role = "student";
      });
      navigate(
        "/onboarding?track=" +
          track.name +
          (idea ? "&idea=" + encodeURIComponent(idea) : ""),
      );
      return;
    }
    update((d) => {
      d.profile!.track = track.name;
      d.competition = { ...d.competition, idea };
    });
    navigate("/me#cuoc-thi");
  }
  return (
    <section className="track-section">
      <div className="between">
        <h2>Hướng dự thi HACK@HUSTLY</h2>
        <a className="link" href={booklet} target="_blank" rel="noreferrer">
          Đề bài của BTC ↗
        </a>
      </div>
      <div className="row track-buttons">
        {tracks.map((t, i) => (
          <button
            key={t.name}
            className="btn"
            aria-pressed={active === i}
            onClick={() => set(i)}
          >
            0{i + 1} · {t.name}
          </button>
        ))}
      </div>
      <div className="track-layout">
        <div className="track-intro stack">
          <small>HƯỚNG 0{active + 1} / 03</small>
          <h2>{track.name}</h2>
          <p>{track.description}</p>
          <button
            className="btn mt-auto"
            onClick={() =>
              pick(p?.track === track.name ? s.competition?.idea : undefined)
            }
          >
            {p?.track === track.name ? "Xem trong hồ sơ" : "Chọn " + track.name}
            <ArrowRight />
          </button>
        </div>
        {track.ideas.map(([name, desc, tag, level], i) => (
          <article className="panel stack project-idea" key={name}>
            <div className="between">
              <small>Ý TƯỞNG 0{i + 1}</small>
              <span aria-label={"Độ khó " + level + "/5"} className="level">
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} data-lit={n <= level} />
                ))}{" "}
                {level}/5
              </span>
            </div>
            <h3>{name}</h3>
            <p>{desc}</p>
            <small>{tag}</small>
            <button className="plain link mt-auto" onClick={() => view(i)}>
              Xem ý tưởng <ArrowRight size={16} />
            </button>
          </article>
        ))}
      </div>
      <small>
        Ba hướng thi theo đề bài chính thức. Ý tưởng và độ khó do Hustly Campus
        gợi ý để bạn bắt đầu.
      </small>
      {selected && (
        <Modal title={selected[0]} close={() => view(undefined)}>
          <b className="mint">{trackLabel(active)}</b>
          <p>{selected[1]}</p>
          <p>
            Hãy phỏng vấn một người gặp vấn đề này, dựng bản mẫu cho một tác vụ
            cụ thể và thử với người dùng. Trong video, cho thấy AI giúp họ ở
            bước nào.
          </p>
          <small>
            {selected[2]} · Độ khó gợi ý {selected[3]}/5
          </small>
          <button onClick={() => pick(selected[0])} className="btn primary">
            <Bookmark />
            Lưu vào hồ sơ
          </button>
        </Modal>
      )}
    </section>
  );
}
function SourceLink({ url, label }: { url: string; label: string }) {
  return (
    <a className="link row" target="_blank" rel="noreferrer" href={url}>
      {label} <ArrowUpRight size={17} />
    </a>
  );
}
export function Hack() {
  return (
    <div className="stack spaced hack-page">
      <div className="crumb">
        <a href="/events">Hoạt động</a> / Cuộc thi
      </div>
      <div className="hack-hero stack">
        <div className="eyebrow">
          <Trophy size={19} /> Hackathon · hustly.space
        </div>
        <h1>HACK@HUSTLY 2026</h1>
        <p>
          Nếu điều hành HustlySpace, bạn sẽ xây gì tiếp theo? Chọn một hướng đi
          và làm bản mẫu có AI để người dùng tự thử.
        </p>
        <div className="row">
          <b>Đội 2–3 người</b>
          <b>16–20/12/2026 · Discord</b>
          <b>Đã đóng đăng ký</b>
        </div>
        <div className="row">
          <a
            className="btn primary"
            href={pool}
            target="_blank"
            rel="noreferrer"
          >
            Mở khu vực thi trên HustlySpace <ArrowUpRight />
          </a>
          <SourceLink url={official} label="Trang cuộc thi" />
        </div>
      </div>
      <Ideas />
      <div className="hack-info">
        <section className="stack">
          <h2>Lịch thi</h2>
          {[
            "16/12 · Nhận đề và bắt đầu làm sản phẩm",
            "19/12 · 21:00 · Hạn gửi thư mục bài thi",
            "20/12 · 12:00 · Công bố 8 đội vào chung kết",
            "20/12 · 15:00 · Demo Day trên Discord",
          ].map((t) => (
            <div key={t} className="row">
              <CalendarClock size={18} />
              {t}
            </div>
          ))}
          <small>
            Giờ Việt Nam, tháng 12/2026. Mỗi đội vào chung kết có 5 phút demo và
            3 phút trả lời câu hỏi.
          </small>
        </section>
        <section className="stack">
          <h2>Chuẩn bị bài nộp</h2>
          <p>
            Tạo thư mục Drive theo mẫu TÊNĐỘI_HACK@HUSTLY_2026. Chỉ đặt hai tệp
            vào thư mục, gồm founder memo tối đa một trang A4 và video tối đa 3
            phút.
          </p>
          <p>
            Đặt link prototype và repo nếu có ở dòng đầu memo. Giữ bản thử
            nghiệm truy cập được đến hết 20/12, bật quyền xem qua liên kết rồi
            nộp trên HustlySpace.
          </p>
          <SourceLink label="Đọc booklet cuối của BTC" url={booklet} />
        </section>
      </div>
      <small>
        Thông tin công khai đối chiếu ngày 18/12/2026. Lựa chọn trong Campus chỉ
        lưu trên thiết bị. Vui lòng kiểm tra cập nhật và nộp bài tại
        HustlySpace.
      </small>
    </div>
  );
}
const news = [
  [
    "17/12/2026",
    "Hạn nộp bài và lịch Demo Day",
    "Gửi bài trước 21:00 ngày 19/12. Ngày 20/12, BTC công bố top 8 lúc 12:00 và bắt đầu Demo Day lúc 15:00 trên Discord.",
  ],
  [
    "16/12/2026",
    "Đề bài và quy cách nộp sản phẩm",
    "Chọn một trong ba hướng Enhance, Expand hoặc Pivot. Xem hướng dẫn về prototype, founder memo và video demo trong booklet cuối.",
  ],
  [
    "02/12/2026",
    "Kênh trao đổi của cuộc thi",
    "BTC dùng Discord để phát đề và tổ chức phần trình bày. Truy cập khu vực thi để lấy liên kết mới nhất.",
  ],
];
export function Notices() {
  const { s, update } = useApp();
  const read = s.competition?.read || [];
  const [show, set] = useState(false);
  return (
    <div className="notices">
      <div className="between">
        <strong>
          <Bell size={16} />{" "}
          {news.length - read.length > 0
            ? news.length - read.length + " tin chưa đọc"
            : "Đã đọc hết"}
        </strong>
        <button className="plain link" onClick={() => set(!show)}>
          {show ? "Thu gọn" : "Xem cả 3 tin"}
        </button>
      </div>
      {news.slice(0, show ? 3 : 1).map(([date, title, text], i) => (
        <details
          key={date}
          onToggle={(e) => {
            if (e.currentTarget.open && !read.includes(date))
              update((d) => {
                const c = (d.competition ??= {});
                c.read = [...new Set([...(c.read || []), date])];
              });
          }}
        >
          <summary>
            <span className={read.includes(date) ? "muted" : ""}>{title}</span>
            <small>{date}</small>
          </summary>
          <p>{text}</p>
          <SourceLink
            label={i === 1 ? "Đọc booklet" : "Xem thông báo BTC"}
            url={i === 1 ? booklet : pool}
          />
        </details>
      ))}
    </div>
  );
}
const checks = [
  "Bản mẫu bấm thử được, có sử dụng AI",
  "Memo tối đa một trang A4 có link bản mẫu",
  "Video demo dài tối đa 3 phút",
  "Thư mục Drive có đúng hai tệp và đã bật quyền xem",
  "Đã gửi liên kết qua form chính thức",
];
export function HackProgress() {
  const { s, update } = useApp(),
    p = s.profile!;
  const c = s.competition;
  const [editing, set] = useState(false);
  const [saved, notice] = useState(false);
  const track = tracks.findIndex((t) => t.name === p.track);
  const done = checks.filter((_, i) => s.tasks.includes("hack-" + i)).length;
  const pending = teams.filter((t) => s.requests[t.id] === "Đang chờ");
  const accepted = teams.filter((t) => s.requests[t.id] === "Đã chấp nhận");
  return (
    <section id="cuoc-thi" className="profile-ledger">
      <div className="ledger-row">
        <h2>Cuộc thi</h2>
        <div className="stack">
          <h3>HACK@HUSTLY 2026</h3>
          <span className="mint">
            {track >= 0 ? trackLabel(track) : "Chưa chọn hướng thi"}
            {c?.idea ? " · " + c.idea : ""}
          </span>
          <div className="row">
            <a className="link" href="/hack">
              Xem các track →
            </a>
            <SourceLink url={pool} label="Khu vực thi chính thức" />
          </div>
        </div>
      </div>
      <div className="ledger-row">
        <h2>Thông báo</h2>
        <Notices />
      </div>
      <div className="ledger-row">
        <h2>Đội của tôi</h2>
        <div className="stack">
          {accepted.length ? (
            accepted.map((t) => (
              <div className="stack" key={t.id}>
                <a className="link" href={"/teams#" + t.id}>
                  {t.name} · Xem đội →
                </a>
                <small>2/3 thành viên · Đội demo</small>
                <span>
                  Trưởng đội ·{" "}
                  {["Quỳnh An", "Hoàng Nam", "Gia Minh"][teams.indexOf(t)]}
                </span>
                <span>
                  {p.nickname || "Sinh viên 01"} · {p.position || "Thành viên"}
                </span>
              </div>
            ))
          ) : pending.length ? (
            <p>Đang chờ phản hồi từ {pending.map((t) => t.name).join(", ")}</p>
          ) : (
            <p>
              {p.looking
                ? "Bạn đang tìm đồng đội."
                : "Bạn chưa vào đội nào trong Campus."}
            </p>
          )}
          <div className="row">
            <a className="btn" href="/teams#tim-doi">
              Tìm đồng đội
            </a>
            <small>Đội demo lưu riêng với tài khoản dự thi.</small>
          </div>
        </div>
      </div>
      <div className="ledger-row">
        <h2>Bài dự thi</h2>
        <div className="stack">
          <strong>
            {s.tasks.includes("hack-4")
              ? "Đã tự đánh dấu nộp bài"
              : c?.folder || c?.demo
                ? "Đã lưu bản nháp"
                : "Chưa ghi nhận bài nộp"}
          </strong>
          <p>{deadline()} · 21:00 ngày 19/12/2026 (GMT+7)</p>
          {editing ? (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                update((d) => {
                  d.competition = {
                    ...d.competition,
                    folder: String(f.get("folder") || ""),
                    demo: String(f.get("demo") || ""),
                  };
                });
                notice(true);
                set(false);
              }}
            >
              <label>
                Link thư mục Google Drive
                <input
                  name="folder"
                  type="url"
                  pattern="https://drive[.]google[.]com/.+"
                  maxLength={600}
                  placeholder="https://drive.google.com/drive/folders/…"
                  defaultValue={c?.folder}
                />
              </label>
              <label>
                Link prototype
                <input
                  type="url"
                  pattern="https?://.+"
                  name="demo"
                  maxLength={600}
                  defaultValue={c?.demo}
                  placeholder="https://…"
                />
              </label>
              <div className="row">
                <button className="btn primary">Lưu bản nháp</button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => set(false)}
                >
                  Hủy
                </button>
              </div>
            </form>
          ) : (
            <div className="row">
              <button
                className="btn"
                onClick={() => {
                  notice(false);
                  set(true);
                }}
              >
                Sửa liên kết
              </button>
              <SourceLink url={pool} label="Đến khu vực nộp bài" />
            </div>
          )}
          {saved && (
            <span role="status" className="mint">
              Đã lưu trên trình duyệt này.
            </span>
          )}
          <small>
            Liên kết và tiến độ là ghi chú riêng. Campus không gửi bài hay xác
            nhận kết quả thay BTC.
          </small>
        </div>
      </div>
      <div className="ledger-row">
        <h2>Tiến độ</h2>
        <div className="stack">
          <strong>{done}/5 việc đã hoàn thành</strong>
          <progress value={done} max={5} />
          {checks.map((title, i) => (
            <label className="check-row" key={title}>
              <input
                type="checkbox"
                checked={s.tasks.includes("hack-" + i)}
                onChange={() =>
                  update((d) => {
                    const k = "hack-" + i;
                    d.tasks = d.tasks.includes(k)
                      ? d.tasks.filter((t) => t !== k)
                      : [...d.tasks, k];
                  })
                }
              />
              {title}
            </label>
          ))}
          <SourceLink url={booklet} label="Kiểm tra thể lệ" />
        </div>
      </div>
    </section>
  );
}
