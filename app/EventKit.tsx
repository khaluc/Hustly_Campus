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
import { QRCodeCanvas } from "qrcode.react";
import { hit, type Attribution } from "@/lib/promotion";
import { locations } from "@/lib/directory";
import {
  makeDraft,
  operations,
  partners,
  requestedCity,
  requestedPrize,
  prizeLabel,
  scheduleFor,
  schools,
  kindLabel,
  type RequestPlan,
} from "@/lib/planner";
import {
  type Brief,
  eventTypes,
  isContest,
  type Plan,
  briefSchema,
  planSchema,
  hour,
  dateText,
  slug,
} from "@/lib/model";
import { navigate, useApp } from "./ui";

export async function planFrom(input: RequestPlan) {
  let draft = makeDraft(input);
  try {
    const res = await fetch("/api/ai/planner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(72000),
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
  return draft;
}
export function Planner({
  initial = "Workshop",
  source,
}: {
  source?: Attribution;
  initial?: RequestPlan["kind"];
}) {
  const { s, update } = useApp();
  const [prize, setPrize] = useState("");
  const [kind, choose] = useState(initial),
    [city, place] = useState("TP. Hồ Chí Minh"),
    [text, write] = useState(""),
    [funds, setFunds] = useState(""),
    [size, setSize] = useState(""),
    [busy, wait] = useState(false),
    [warning, setWarning] = useState("");
  const detectedPrize = isContest(kind) ? requestedPrize(text) : undefined;
  const prizePool = isContest(kind) && prize !== "" ? Number(prize) : detectedPrize;
  const example =
    kind === "Workshop"
      ? "Workshop AI cho 80 sinh viên năm nhất, thực hành chatbot trong 2 giờ"
      : kind === "Talkshow"
        ? "Talkshow về nghề thiết kế cho 100 sinh viên"
        : kind === "Bootcamp"
          ? "Bootcamp lập trình web cho 40 sinh viên"
          : kind === "Business Case Competition"
            ? "Business Case Competition về chiến lược kinh doanh bán lẻ cho 120 sinh viên"
            : kind + " thiết kế ứng dụng xanh cho 120 sinh viên, thi theo đội";
  async function create() {
    if (busy || text.trim().length < 2) return;
    if (prizePool != null && !briefSchema.shape.prizePool.safeParse(prizePool).success) {
      setWarning("Nhập tổng giải thưởng bằng số đồng nguyên, từ 0 đến 1.000 tỷ.");
      return;
    }
    if (
      (size && (!Number.isInteger(+size) || +size < 1 || +size > 2000)) ||
      (funds && (!Number.isInteger(+funds) || +funds < 0 || +funds > 1e9))
    ) {
      setWarning(
        "Số người từ 1 đến 2.000. Nhập ngân sách bằng đồng, tối đa 1 tỷ.",
      );
      return;
    }
    const input = {
      text: text.trim(),
      kind,
      city,
      funds: funds ? +funds : undefined,
      size: size ? +size : undefined,
      prizePool,
    };
    wait(true);
    setWarning("");
    const draft = await planFrom(input);
    if (
      s.studio?.plan &&
      !window.confirm("Thay bản nháp đang lưu bằng kế hoạch mới?")
    ) {
      wait(false);
      return;
    }
    update((d) => {
      const old = d.opportunities?.find(
        (x) => x.id === d.studio?.network?.originId,
      );
      if (old) old.status = "Đang chờ";
      d.studio = draft;
      d.role = "org";
    });
    hit(source, s.session, "plan");
    navigate("/organizer/new");
  }
  return (
    <section className="planner">
      <div className="between">
        <span className="eyebrow">
          <Sparkles size={18} />
          AI Event Studio
        </span>
        <span className="muted">Dùng thử miễn phí</span>
      </div>
      <h2>Bạn muốn tổ chức gì?</h2>
      <div className="plan-options">
        <label>
          Loại sự kiện
          <select
            aria-label="Loại sự kiện"
            value={kind}
            onChange={(e) => {
              choose(e.target.value as RequestPlan["kind"]);
              setPrize("");
            }}
            disabled={busy}
          >
            {eventTypes.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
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
          if (requestedPrize(v) !== requestedPrize(text)) setPrize("");
          write(v);
          const c = requestedCity(v);
          if (c) place(c);
          if (/hackathon/i.test(v)) choose("Hackathon");
          else if (/business case/i.test(v))
            choose("Business Case Competition");
          else if (/bootcamp/i.test(v)) choose("Bootcamp");
          else if (/talkshow|tọa đàm/i.test(v)) choose("Talkshow");
          else if (/cuộc thi/i.test(v) && !isContest(kind)) choose("Cuộc thi");
          else if (/workshop/i.test(v)) choose("Workshop");
          setWarning("");
        }}
        placeholder={example}
      />
      {prizePool != null && (
        <small role="status">
          Tổng giải thưởng · <strong>{prizeLabel(prizePool)}</strong> {prize ? "(BTC nhập)" : "(từ ý tưởng)"}
        </small>
      )}
      <details className="fold optional-fields">
        <summary>Ngân sách và quy mô (tùy chọn)</summary>
        <div className="formgrid">
          {isContest(kind) && (
            <label>
              Tổng giải thưởng (đồng)
              <input type="number" min={0} max={1e12} disabled={busy}
                value={prize} placeholder={detectedPrize == null ? "Chưa xác định" : String(detectedPrize)}
                onChange={(e) => setPrize(e.target.value)} />
              <small>Khoản chi riêng, không cộng vào vốn hiện có. Nhập 0 nếu không trao tiền.</small>
            </label>
          )}
          <label>
            Ngân sách hiện có (đồng)
            <input
              disabled={busy}
              type="number"
              min={0}
              max={1e9}
              value={funds}
              onChange={(e) => setFunds(e.target.value)}
              placeholder="VD 20000000"
            />
          </label>
          <label>
            Quy mô dự kiến (người)
            <input
              disabled={busy}
              type="number"
              min={1}
              max={2000}
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="Theo ý tưởng hoặc tự đề xuất"
            />
          </label>
        </div>
      </details>
      <div className="between">
        <button
          className="plain link"
          disabled={busy}
          onClick={() => {
            setPrize("");
            write(example);
          }}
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
export function EventArtwork({
  b,
  p,
  qrUrl,
}: {
  b: Brief;
  p: Plan;
  qrUrl?: string;
}) {
  const qr = useRef<HTMLCanvasElement>(null);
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
      if (qrUrl && qr.current) {
        ctx.fillStyle = "#fff8ee";
        ctx.fillRect(0, 1152, 1080, 288);
        ctx.drawImage(qr.current, 810, 1164, 258, 258);
        ctx.textAlign = "left";
        line("QUÉT MÃ ĐỂ ĐĂNG KÝ", 52, 1220, 57, 735, red);
        line(
          "Hạn đăng ký · " +
            hour(b.closeAt || time) +
            " · " +
            dateText(b.closeAt || time),
          52,
          1293,
          32,
          728,
          ink,
          false,
        );
        line("Organized with Hustly Campus", 52, 1372, 34, 710, ink, false);
      } else {
        ctx.fillStyle = "#f9eee6";
        ctx.fillRect(0, 1363, 1080, 77);
        line(
          "Organized with Hustly Campus   ·   " +
            ("id" in b ? "DEMO" : "BẢN NHÁP"),
          540,
          1399,
          34,
          980,
        );
      }
      set(true);
    }
    render().catch(() => {
      if (!stopped) fail(true);
    });
    return () => {
      stopped = true;
    };
  }, [b, p.title, school.name, qrUrl]);
  return (
    <div className="stack poster-download">
      <canvas
        ref={canvas}
        width={1080}
        height={1440}
        role="img"
        aria-label={"Poster " + p.title}
      />
      {qrUrl && (
        <div hidden>
          <QRCodeCanvas
            ref={qr}
            value={qrUrl}
            size={258}
            marginSize={4}
            level="M"
          />
        </div>
      )}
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
          {qrUrl ? "Tải poster có QR" : "Tải poster PNG"}
        </button>
      )}
    </div>
  );
}

export function PlanKit({
  b,
  p,
  notes,
  editTitle,
  edit,
}: {
  b: Brief;
  p: Plan;
  notes?: string;
  editTitle?: (value: string) => void;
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
    isContest(b.eventType) ? "Sản phẩm và tiêu chí chấm" : "Kết quả học tập",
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
        {editTitle ? (
          <label>
            Tiêu đề
            <input
              value={p.title}
              maxLength={180}
              onChange={(e) => editTitle(e.target.value)}
            />
          </label>
        ) : (
          <h2>{p.title || "Chưa đặt tên"}</h2>
        )}
        <div className="row plan-facts">
          <b>{kindLabel(b)}</b>
          <b>{b.format}</b>
          <b>{b.capacity} người</b>
          <b>{b.duration} phút</b>
          {isContest(b.eventType) && b.prizePool != null && (
            <b>Quỹ giải thưởng · {prizeLabel(b.prizePool)}</b>
          )}
        </div>
        <div>
          <strong>{school.name}</strong>
          <p>{b.location}</p>
        </div>
        <details className="plan-timeline">
          <summary>
            <CalendarDays size={19} /> Lịch tổ chức · GMT+7
          </summary>
          {days.map(([date, desc], i) => (
            <div key={i}>
              <b>{date}</b>
              <span>{desc}</span>
            </div>
          ))}
        </details>
        <details>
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
            <small>
              Dự toán tính theo quy mô và hình thức tổ chức, dùng đơn giá minh họa.
              {edit && isContest(b.eventType) && " Chọn “Sửa thông tin chung” để thay đổi quỹ giải thưởng trước khi công bố."}
            </small>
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
          Xem xác nhận tại mục Nguồn lực tổ chức. Đây là dự toán ban đầu. Không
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
