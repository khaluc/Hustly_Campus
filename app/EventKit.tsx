import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Download,
  Sparkles,
  MapPin,
  Copy,
  Check,
  CalendarDays,
} from "lucide-react";
import { locations } from "@/lib/directory";
import {
  makeDraft,
  operations,
  partners,
  requestedCity,
  scheduleFor,
  schools,
  kindLabel,
  type RequestPlan,
} from "@/lib/planner";
import {
  type Brief,
  type Plan,
  briefSchema,
  planSchema,
  hour,
  dateText,
  slug,
} from "@/lib/model";
import { navigate, useApp } from "./ui";

export function Planner({
  initial = "Workshop",
}: {
  initial?: RequestPlan["kind"];
}) {
  const { s, update } = useApp();
  const [kind, choose] = useState(initial),
    [city, place] = useState("TP. Hồ Chí Minh"),
    [text, write] = useState(""),
    [busy, wait] = useState(false),
    [warning, setWarning] = useState("");
  const example =
    kind === "Workshop"
      ? "Workshop AI cho 80 sinh viên năm nhất, thực hành chatbot trong 2 giờ"
      : "Cuộc thi thiết kế ứng dụng xanh cho 120 sinh viên, thi theo đội";
  async function create() {
    if (busy || text.trim().length < 2) return;
    const input = { text: text.trim(), kind, city };
    wait(true);
    setWarning("");
    let draft = makeDraft(input);
    try {
      const res = await fetch("/api/ai/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(69000),
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      draft = {
        brief: briefSchema.parse(data.brief),
        plan: planSchema.parse(data.plan),
        notes: String(data.notes),
        mode: data.mode === "AI" ? "AI" : "Chế độ mô phỏng",
      };
    } catch {
      draft.mode = "Chế độ mô phỏng · Không kết nối được máy chủ";
    }
    if (
      s.studio?.plan &&
      !window.confirm("Thay bản nháp đang lưu bằng kế hoạch mới?")
    ) {
      wait(false);
      return;
    }
    update((d) => {
      d.studio = draft;
      d.role = "org";
    });
    navigate("/organizer/new");
  }
  return (
    <section className="planner">
      <div className="between">
        <span className="eyebrow">
          <Sparkles size={18} />
          AI Event Studio
        </span>
        <span className="muted">01 / 03 · Ý tưởng</span>
      </div>
      <h2>Bạn muốn tổ chức gì?</h2>
      <div className="plan-options">
        <div className="switcher">
          {(["Workshop", "Cuộc thi"] as const).map((k) => (
            <button
              key={k}
              disabled={busy}
              aria-pressed={kind === k}
              onClick={() => choose(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <label>
          <MapPin size={19} />
          <select
            disabled={busy}
            value={city}
            aria-label="Thành phố tổ chức"
            onChange={(e) => place(e.target.value)}
          >
            {locations.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <textarea
        aria-label="Ý tưởng sự kiện"
        disabled={busy}
        rows={3}
        maxLength={600}
        value={text}
        onChange={(e) => {
          const v = e.target.value;
          write(v);
          const c = requestedCity(v);
          if (c) place(c);
          if (/cuộc thi|hackathon/i.test(v)) choose("Cuộc thi");
          else if (/workshop/i.test(v)) choose("Workshop");
          setWarning("");
        }}
        placeholder={example}
      />
      <div className="between">
        <button
          className="plain link"
          disabled={busy}
          onClick={() => write(example)}
        >
          Dùng ví dụ
        </button>
        <button
          className="btn primary"
          disabled={busy}
          onClick={() =>
            text.trim().length < 2
              ? setWarning("Nhập chủ đề hoặc chọn Dùng ví dụ để bắt đầu.")
              : create()
          }
        >
          <Sparkles />
          {busy ? "Đang lập kế hoạch…" : "Tạo kế hoạch và poster"}
        </button>
      </div>
      {warning && (
        <p role="alert" className="danger">
          {warning}
        </p>
      )}
      {busy && (
        <p role="status">
          Đang soạn nội dung, chọn trường và tính lịch dự kiến…
        </p>
      )}
      <small>
        Chỉ nhập dữ liệu demo. Ý tưởng có thể được gửi tới AI. Bạn duyệt trước
        khi công bố.
      </small>
    </section>
  );
}
function download(href: string, name: string) {
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  link.click();
}
export function EventArtwork({ b, p }: { b: Brief; p: Plan }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, set] = useState(false),
    [issue, fail] = useState(false);
  const { school } = partners(b);
  useEffect(() => {
    let stopped = false;
    const art = new Image();
    art.src = "/workshop-hall.webp";
    async function render() {
      set(false);
      fail(false);
      const font = '"Barlow Condensed",sans-serif';
      await Promise.all([
        art.decode(),
        document.fonts.load("800 100px " + font, "HUSTLY ĐẠI HỌC VIỆT NAM"),
        document.fonts.load('700 36px "Be Vietnam Pro"', "Học tập"),
      ]);
      if (stopped || !canvas.current) return;
      const ctx = canvas.current.getContext("2d")!;
      const ink = "#171616",
        red = "#d43514";
      ctx.fillStyle = "#f9eee6";
      ctx.fillRect(0, 0, 1080, 1440);
      ctx.drawImage(art, 0, 825, 1080, 540);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      function line(
        text: string,
        x: number,
        y: number,
        size: number,
        max: number,
        color = ink,
        strong = true,
      ) {
        ctx.fillStyle = color;
        ctx.font = strong
          ? "800 " + size + "px " + font
          : "700 " + size + 'px "Be Vietnam Pro"';
        ctx.fillText(text, x, y, max);
      }
      ctx.textAlign = "left";
      line(
        kindLabel(b).toUpperCase() + "   /   HUSTLY CAMPUS",
        54,
        73,
        42,
        810,
        red,
      );
      ctx.textAlign = "center";
      ctx.strokeStyle = red;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(979, 74, 45, 0, 2 * Math.PI);
      ctx.stroke();
      line("HC", 979, 73, 42, 80, red);
      const title = p.title.trim().toLocaleUpperCase("vi") || "HUSTLY CAMPUS";
      const words = title.split(/\s+/);
      let lines = [title];
      for (let size = 300; size >= 52; size -= 4) {
        ctx.font = "800 " + size + "px " + font;
        lines = [""];
        for (const w of words) {
          const i = lines.length - 1,
            t = (lines[i] + " " + w).trim();
          if (lines[i] && ctx.measureText(t).width > 981) lines.push(w);
          else lines[i] = t;
        }
        if (
          (lines.length * size * 1.08 <= 441 &&
            lines.every((l) => ctx.measureText(l).width < 1170)) ||
          size === 52
        ) {
          lines.forEach((v, i) =>
            line(
              v,
              540,
              326 + (i - (lines.length - 1) / 2) * size * 1.08,
              size,
              984,
            ),
          );
          break;
        }
      }
      const time = b.start + ":00+07:00",
        end = new Date(Date.parse(time) + b.duration * 60000).toISOString();
      line(b.location.toUpperCase(), 540, 589, 41, 974);
      line(
        b.format === "Trực tuyến"
          ? "THAM GIA TRỰC TUYẾN"
          : school.name.toUpperCase(),
        540,
        640,
        31,
        970,
      );
      line(
        dateText(time) +
          "     /     " +
          hour(time) +
          " – " +
          hour(end) +
          "    GMT+7",
        540,
        706,
        62,
        975,
        red,
      );
      [
        b.capacity + " NGƯỜI",
        b.format.toUpperCase(),
        b.duration + " PHÚT",
        "MIỄN PHÍ",
      ].forEach((t, i) => {
        ctx.fillStyle = "#ffbb48";
        ctx.beginPath();
        ctx.roundRect(48 + i * 249, 760, 236, 63, 10);
        ctx.fill();
        line(t, 166 + i * 249, 791, 32, 215);
      });
      line(
        "ĐĂNG KÝ ĐẾN " +
          hour(b.closeAt || time) +
          " · " +
          dateText(b.closeAt || time) +
          "    /    HUSTLY CAMPUS    ·    DEMO",
        540,
        1397,
        33,
        1000,
      );
      set(true);
    }
    render().catch(() => {
      if (!stopped) fail(true);
    });
    return () => {
      stopped = true;
    };
  }, [b, p.title, school.name]);
  return (
    <div className="stack poster-download">
      <canvas
        ref={canvas}
        width={1080}
        height={1440}
        role="img"
        aria-label={"Poster " + p.title}
      />
      {issue ? (
        <p role="alert">
          Chưa tải được minh họa. Hãy tải lại trang để thử lại.
        </p>
      ) : (
        <button
          className="btn"
          disabled={!ready || !p.title.trim()}
          onClick={() =>
            download(
              canvas.current!.toDataURL("image/png"),
              (slug(p.title).slice(0, 60) || "hustly") + ".png",
            )
          }
        >
          <Download />
          Tải poster PNG
        </button>
      )}
    </div>
  );
}

export function PlanKit({
  b,
  p,
  notes,
  edit,
}: {
  b: Brief;
  p: Plan;
  notes?: string;
  edit?: (value: string) => void;
}) {
  const { school, channel, club, url, clubUrl, budget, sponsor, message } =
    partners(b);
  const [copied, set] = useState("");
  const run = notes ?? operations(b),
    days = scheduleFor(b);
  const others = schools(school.city, b.topic)
    .filter((c) => c.id !== school.id)
    .slice(0, 2);
  const report = [
    p.title,
    kindLabel(b) + " · " + b.capacity + " người · " + b.format,
    b.location,
    school.name,
    days.map((x) => x.join(" · ")).join("\n"),
    "Giới thiệu",
    p.summary,
    "Lịch trình",
    p.agenda,
    "Điều kiện tham gia",
    p.prerequisites,
    b.eventType === "Cuộc thi"
      ? "Sản phẩm và tiêu chí chấm"
      : "Kết quả học tập",
    p.outcomes,
    "Tiêu chí chuyên môn",
    p.mentorCriteria,
    "Tổ chức và hậu cần",
    run,
    "Đầu mối đề xuất",
    channel,
    url,
    club,
    club && clubUrl,
    message,
    "Ngân sách dự toán",
    b.budget,
    budget,
    "Đề xuất tài trợ",
    sponsor,
    "Nội dung truyền thông",
    p.promo,
    p.next,
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <div className="plan-kit">
      <EventArtwork b={b} p={p} />
      <div className="stack">
        <span className="eyebrow">
          {edit ? "02 / 03 · Kế hoạch dự kiến" : "Kế hoạch đã duyệt"}
        </span>
        <h2>{p.title || "Chưa đặt tên"}</h2>
        <div className="row plan-facts">
          <b>{kindLabel(b)}</b>
          <b>{b.format}</b>
          <b>{b.capacity} người</b>
          <b>{b.duration} phút</b>
        </div>
        <div>
          <strong>{school.name}</strong>
          <p>{b.location}</p>
        </div>
        <div className="plan-timeline">
          <h3>
            <CalendarDays size={19} /> Lịch tổ chức · GMT+7
          </h3>
          {days.map(([date, desc], i) => (
            <div key={i}>
              <b>{date}</b>
              <span>{desc}</span>
            </div>
          ))}
        </div>
        <details open>
          <summary>Liên hệ trường và CLB</summary>
          <div className="stack">
            {club && (
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href={clubUrl}
              >
                {club} ↗
              </a>
            )}
            <p>{channel}</p>
            {url ? (
              <a href={url} target="_blank" rel="noreferrer" className="link">
                Tra cứu kênh chính thức của {school.code}{" "}
                <ArrowUpRight size={15} />
              </a>
            ) : (
              <small>Chưa có kênh liên hệ xác thực trong danh mục.</small>
            )}
            {others.length > 0 && (
              <div>
                Trường khác tại {school.city}
                {others.map((c) => (
                  <a
                    key={c.id}
                    className="link block"
                    target="_blank"
                    rel="noreferrer"
                    href={"/campus/" + c.id}
                  >
                    {c.name} ↗
                  </a>
                ))}
              </div>
            )}
            <p className="pretext">{message}</p>
            <button
              className="btn self-start"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(message);
                  set("Đã sao chép thư");
                } catch {
                  set("Hãy chọn và sao chép nội dung thư phía trên.");
                }
              }}
            >
              {copied === "Đã sao chép thư" ? <Check /> : <Copy />}Sao chép thư
              mời
            </button>
            {copied && <small role="status">{copied}</small>}
          </div>
        </details>
        <details>
          <summary>Ngân sách và nhà tài trợ đề xuất</summary>
          <div className="stack">
            {b.budget && <strong>Ngân sách BTC · {b.budget}</strong>}
            <p className="pretext">{budget}</p>
            <p className="pretext">{sponsor}</p>
          </div>
        </details>
        <details>
          <summary>Nhân sự, hậu cần và phương án dự phòng</summary>
          {edit ? (
            <label>
              Ghi chú nội bộ
              <textarea
                rows={9}
                maxLength={1800}
                value={run}
                onChange={(e) => edit(e.target.value)}
              />
            </label>
          ) : (
            <p className="pretext">{run}</p>
          )}
        </details>
        <small>
          Trường, phòng và tài trợ chưa được xác nhận. Dự toán minh họa. Không
          tự gửi thư, đặt phòng hay liên hệ đối tác.
        </small>
        <button
          className="btn"
          onClick={() =>
            download(
              "data:text/plain;charset=utf-8," + encodeURIComponent(report),
              "ke-hoach-hustly.txt",
            )
          }
        >
          <Download />
          Tải toàn bộ kế hoạch
        </button>
      </div>
    </div>
  );
}
