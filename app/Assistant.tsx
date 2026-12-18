import { useState } from "react";
import { Bot, ArrowRight, SendHorizontal, LoaderCircle } from "lucide-react";
import {
  answerSchema,
  destinations,
  outlineSchema,
  localAnswer,
  localOutline,
  type Outline,
} from "@/lib/assistant";
import { makeDraft, requestedCity } from "@/lib/planner";
import { initialBrief } from "@/lib/model";
import { navigate, useApp } from "./ui";

type Result = {
  mode: string;
  reply?: ReturnType<typeof localAnswer>;
  outline?: Outline;
};
export function Assistant({
  studio = false,
  disabled = false,
}: {
  studio?: boolean;
  disabled?: boolean;
}) {
  const { s, update, goStudent } = useApp();
  const [workshop, select] = useState(studio || s.role === "org");
  const [value, write] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, set] = useState<Result>();
  const current = workshop ? "Mô tả workshop cho AI" : "Hỏi Hustly AI";
  const example = workshop
    ? "Workshop Python cho 50 sinh viên năm nhất trong 90 phút"
    : "Mình mới học AI, nên tìm mentor nào?";
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (text.length < 2 || busy || disabled) return;
    setBusy(true);
    set(undefined);
    try {
      const r = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: workshop ? "workshop" : "ask", text }),
        signal: AbortSignal.timeout(47000),
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      const mode = data.mode === "AI" ? "AI" : "Chế độ mô phỏng";
      set(
        workshop
          ? { mode, outline: outlineSchema.parse(data.outline) }
          : { mode, reply: answerSchema.parse(data.reply) },
      );
    } catch {
      const mode = "Chế độ mô phỏng · Không kết nối được máy chủ";
      set(
        workshop
          ? { mode, outline: localOutline(text) }
          : { mode, reply: localAnswer(text) },
      );
    } finally {
      setBusy(false);
    }
  }
  function apply(outline: Outline) {
    update((d) => {
      const city = requestedCity(value);
      const old = city
        ? makeDraft({
            kind: /cuộc thi|hackathon/i.test(value) ? "Cuộc thi" : "Workshop",
            city,
            text: value,
          }).brief
        : d.studio?.brief || initialBrief();
      const format = outline.format ?? old.format;
      d.studio = {
        brief: {
          ...old,
          topic: outline.topic,
          goal: outline.goal,
          audience: outline.audience,
          duration: outline.duration ?? old.duration,
          capacity: outline.capacity ?? old.capacity,
          level: outline.level ?? old.level,
          format,
          location:
            format === old.format
              ? old.location
              : format === "Trực tuyến"
                ? "Phòng họp demo"
                : "Phòng A101",
        },
      };
      d.role = "org";
    });
    if (!studio) navigate("/organizer/new");
    else {
      set(undefined);
      write("");
      document
        .querySelector(".formgrid input")
        ?.scrollIntoView({ block: "center" });
    }
  }
  function open(page: keyof typeof destinations) {
    if (page === "teams") return goStudent("/match");
    if (page === "me") return goStudent("/me");
    if (page === "organizer") {
      update((d) => {
        d.role = "org";
      });
      return navigate("/organizer/new");
    }
    navigate("/" + page);
  }
  const outline = result?.outline,
    reply = result?.reply;
  return (
    <form className="ask-ai" onSubmit={send}>
      <div className="ai-heading">
        <Bot size={21} />
        {studio ? (
          <strong>Điền nhanh bằng AI</strong>
        ) : (
          ["Hỏi Hustly AI", "Soạn workshop"].map((label, i) => (
            <button
              key={label}
              type="button"
              disabled={busy}
              aria-pressed={workshop === !!i}
              onClick={() => {
                if (workshop !== !!i) {
                  select(!!i);
                  set(undefined);
                }
              }}
            >
              {label}
            </button>
          ))
        )}
      </div>
      <div className="prompt-entry">
        <input
          id={studio ? "studio-prompt" : "hoi-ai"}
          aria-label={current}
          placeholder={
            workshop
              ? "Workshop Python 90 phút"
              : "Mới học AI, chọn mentor nào?"
          }
          autoComplete="off"
          maxLength={600}
          minLength={2}
          required
          value={value}
          disabled={busy || disabled}
          onChange={(e) => {
            write(e.target.value);
            set(undefined);
          }}
        />
        <button
          className="btn primary"
          disabled={busy || disabled || value.trim().length < 2}
        >
          {busy ? <LoaderCircle className="spin" /> : <SendHorizontal />}
          {busy ? "Đang xử lý…" : workshop ? "Điền bằng AI" : "Hỏi AI"}
        </button>
      </div>
      <div className="ai-hint">
        <button
          className="plain link"
          type="button"
          disabled={busy || disabled}
          onClick={() => {
            write(example);
            set(undefined);
          }}
        >
          Dùng ví dụ
        </button>
        <small>Chỉ nhập dữ liệu demo. Câu hỏi có thể được gửi đến AI.</small>
      </div>
      {busy && <small role="status">Đang xử lý yêu cầu…</small>}
      {result && (
        <div className="ai-reply" aria-live="polite">
          <strong>{result.mode}</strong>
          {reply && (
            <>
              <p>{reply.answer}</p>
              <button
                type="button"
                className="plain link"
                onClick={() => open(reply.page)}
              >
                {destinations[reply.page]}
                <ArrowRight size={16} />
              </button>
            </>
          )}
          {outline && (
            <>
              <b>{outline.topic}</b>
              <p>
                {[
                  outline.audience,
                  outline.duration && outline.duration + " phút",
                  outline.capacity && outline.capacity + " người",
                  outline.format,
                  outline.level,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p>{outline.goal}</p>
              <small>
                Kiểm tra lịch, địa điểm và các giá trị điền sẵn trước khi tạo
                bản nháp.
                {s.studio
                  ? " Áp dụng sẽ thay nội dung đang soạn trong Studio."
                  : ""}
              </small>
              <button
                type="button"
                disabled={disabled}
                className="btn"
                onClick={() => apply(outline)}
              >
                {studio ? "Áp dụng vào biểu mẫu" : "Mở Studio với vai BTC"}{" "}
                <ArrowRight />
              </button>
            </>
          )}
        </div>
      )}
    </form>
  );
}
