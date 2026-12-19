import { useState } from "react";
import { ArrowRight, Network, Sparkles, Building2 } from "lucide-react";
import {
  goalsForEvent,
  strategySchema,
  origins,
  recommend,
  money,
  candidates,
  balance,
  type Need,
  type Opportunity,
} from "@/lib/resources";
import { makeDraft, partners } from "@/lib/planner";
import { locations } from "@/lib/directory";
import { useApp, navigate, Head } from "./ui";
import { planFrom } from "./EventKit";
const sample: Need = {
  from: "Doanh nghiệp",
  purpose: goalsForEvent[0],
  topic: "Ứng dụng AI hỗ trợ sinh viên tự học",
  city: "TP. Hồ Chí Minh",
  funds: 5000000,
  size: 150,
  offer: "Tài khoản thử nghiệm và bộ dữ liệu mẫu đã ẩn danh",
};
export function Connect() {
  const { s, update } = useApp();
  const [n, set] = useState<Need>({
    ...sample,
    from:
      ({ club: "CLB", school: "Nhà trường", mentor: "Mentor" } as const)[
        s.role as "school" | "club" | "mentor"
      ] ?? sample.from,
  });
  const [sent, save] = useState(false);
  const [busy, wait] = useState(false),
    [fallback, notify] = useState(false);
  async function design() {
    if (busy) return;
    wait(true);
    notify(false);
    try {
      const res = await fetch("/api/ai/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "strategy", request: recommend(n) }),
        signal: AbortSignal.timeout(47000),
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      if (data.mode !== "AI") throw Error();
      set({ ...n, strategy: strategySchema.parse(data.strategy) });
    } catch {
      notify(true);
      set({ ...n, strategy: undefined });
    } finally {
      wait(false);
    }
  }
  function change<K extends keyof Need>(k: K, v: Need[K]) {
    set({ ...n, [k]: v, strategy: undefined });
    notify(false);
    save(false);
  }
  const input = recommend(n);
  const { brief: b } = makeDraft({
    ...input,
    size: Math.min(Math.max(n.size, 1), 2000),
  });
  const { estimated, gap } = balance(b);
  const pool = candidates(b, undefined, s.confirmed);
  const picks = (["Đồng tổ chức", "Chuyên môn", "Tài trợ"] as const)
    .map((g) => pool.find((x) => x.group === g))
    .filter((x) => x != null);
  const { school } = partners(b);
  return (
    <div className="stack spaced">
      <Head
        title="Bắt đầu từ nhu cầu"
        sub="Chia sẻ điều bạn muốn đạt được và nguồn lực có sẵn. Hustly Campus gợi ý một sự kiện để BTC xem xét."
      />
      <div className="need-grid">
        <form
          className="stack panel"
          onSubmit={(e) => {
            e.preventDefault();
            if (sent || n.topic.trim().length < 3 || !n.offer.trim()) return;
            const id = crypto.randomUUID();
            update((d) => {
              (d.opportunities ??= []).unshift({
                ...n,
                id,
                status: "Đang chờ",
              });
            });
            save(true);
          }}
        >
          <fieldset className="stack" disabled={busy}>
            <span className="eyebrow">
              <Building2 size={18} />
              Bên đề xuất
            </span>
            <div className="formgrid">
              <label>
                Bạn đại diện cho
                <select
                  value={n.from}
                  onChange={(e) =>
                    change("from", e.target.value as Need["from"])
                  }
                >
                  {origins.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Khu vực
                <select
                  value={n.city}
                  onChange={(e) => change("city", e.target.value)}
                >
                  {locations.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Mục tiêu hợp tác
              <select
                value={n.purpose}
                onChange={(e) =>
                  change("purpose", e.target.value as Need["purpose"])
                }
              >
                {goalsForEvent.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Chủ đề hoặc bài toán
              <textarea
                required
                minLength={3}
                maxLength={120}
                rows={2}
                value={n.topic}
                onChange={(e) => change("topic", e.target.value)}
              />
            </label>
            <div className="formgrid">
              <label>
                Ngân sách đã có (đồng)
                <input
                  required
                  type="number"
                  min={0}
                  max={1e9}
                  value={n.funds}
                  placeholder="0"
                  onChange={(e) => change("funds", Number(e.target.value))}
                />
              </label>
              <label>
                Số sinh viên dự kiến
                <input
                  required
                  type="number"
                  min={1}
                  max={2000}
                  value={n.size || ""}
                  onChange={(e) => change("size", Number(e.target.value))}
                />
              </label>
            </div>
            <label>
              Nguồn lực có thể đóng góp
              <textarea
                required
                rows={2}
                maxLength={240}
                value={n.offer}
                onChange={(e) => change("offer", e.target.value)}
              />
            </label>
            <small>
              Chỉ dùng dữ liệu giả lập. Khi dùng AI, mục tiêu, chủ đề, ngân
              sách, khu vực, quy mô và nguồn lực có thể được gửi tới mô hình.
              Chưa có cam kết hợp tác.
            </small>
            {!sent && (
              <button
                className="btn"
                type="button"
                disabled={n.topic.trim().length < 3 || !n.offer.trim()}
                onClick={(e) => {
                  if (e.currentTarget.form?.reportValidity()) design();
                }}
              >
                <Sparkles />
                {busy ? "Đang so sánh phương án…" : "Nhờ AI chọn phương án"}
              </button>
            )}
            {fallback && (
              <small role="status">
                AI chưa khả dụng. Đang dùng phương án mô phỏng theo mục tiêu.
              </small>
            )}
            {n.strategy && (
              <p role="status">
                AI đề xuất{" "}
                <b>
                  {input.kind} · {b.format}
                </b>
                . {n.strategy.reason}
              </p>
            )}
            <button
              className="btn primary"
              disabled={sent || n.topic.trim().length < 3 || !n.offer.trim()}
            >
              {sent ? "Đã chuyển cho BTC" : "Gửi đề xuất cho BTC"}
              <ArrowRight />
            </button>
            {sent && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  update((d) => {
                    d.role = "org";
                  });
                  navigate("/organizer#de-xuat");
                }}
              >
                Xem đề xuất trong vai BTC
              </button>
            )}
          </fieldset>
        </form>
        <section className="need-preview stack">
          <span className="eyebrow">
            <Network size={19} />
            Phương án gợi ý · {n.strategy ? "AI" : "Mô phỏng"}
          </span>
          <h2>{input.kind}</h2>
          <h3>{n.topic || "Chưa nhập chủ đề"}</h3>
          <p>
            {n.purpose} · {n.size} sinh viên · {b.format} · {n.city}
          </p>
          <div className="need-price">
            <span>
              Dự toán <b>{money(estimated)}</b>
            </span>
            <span>
              Cần bổ sung <b>{money(gap)}</b>
            </span>
          </div>
          {gap > 0 && b.format === "Trực tiếp" && (
            <small>
              Nếu chuyển sang trực tuyến, dự toán còn{" "}
              {money(balance({ ...b, format: "Trực tuyến" }).estimated)}. BTC có
              thể đổi hình thức trong bản nháp.
            </small>
          )}
          <strong>Nhóm có thể cùng tổ chức</strong>
          {[
            { group: "Trường đề xuất", name: school.name, reason: b.location },
            ...picks,
          ].map((c) => (
            <div className="need-pick" key={c.group}>
              <small>{c.group}</small>
              <b>{c.name}</b>
              <small>{c.reason}</small>
            </div>
          ))}
          {!picks.some((x) => x.group === "Đồng tổ chức") && (
            <small>
              Chưa có CLB phù hợp trong danh mục. BTC có thể liên hệ phòng công
              tác sinh viên.
            </small>
          )}
          <small>
            Gợi ý theo mục tiêu, địa phương và chuyên môn trong danh mục demo.
            BTC sẽ xác nhận lịch và gửi từng lời mời.
          </small>
        </section>
      </div>
      {s.opportunities?.length ? (
        <section className="panel stack">
          <h2>Đề xuất đã lưu trên máy</h2>
          {s.opportunities.map((x) => (
            <div className="between" key={x.id}>
              <strong>{x.topic}</strong>
              {x.published ? (
                <a href={"/events/" + x.published} className="link">
                  Xem sự kiện đã công bố →
                </a>
              ) : (
                <span>{x.status}</span>
              )}
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
export function Opportunities() {
  const { s, update } = useApp();
  const [busy, wait] = useState("");
  const pending = s.opportunities?.filter((x) => x.status === "Đang chờ") ?? [];
  async function accept(n: Opportunity) {
    if (
      busy ||
      (s.studio &&
        !confirm(
          "Thay bản nháp hiện tại và hủy các lời mời trong bản nháp đó?",
        ))
    )
      return;
    wait(n.id);
    const draft = await planFrom(recommend(n));
    update((d) => {
      const source = d.opportunities?.find((x) => x.id === n.id);
      if (!source || source.status !== "Đang chờ") return;
      const old = d.opportunities?.find(
        (x) => x.id === d.studio?.network?.originId,
      );
      if (old) old.status = "Đang chờ";
      source.status = "Đã chấp nhận";
      d.studio = { ...draft, network: { originId: n.id, invites: [] } };
    });
    navigate("/organizer/new");
  }
  return (
    <section className="opportunity" id="de-xuat">
      <div className="between">
        <div>
          <h3>
            <Network size={20} /> Đề xuất hợp tác{" "}
            {pending.length ? "· " + pending.length + " mới" : ""}
          </h3>
          <p>
            Chưa có ý tưởng sự kiện? Bắt đầu từ mục tiêu của doanh nghiệp,
            trường hoặc mentor.
          </p>
        </div>
        <a className="btn" href="/connect">
          Tạo đề xuất <ArrowRight />
        </a>
      </div>
      {pending.map((n) => (
        <article className="stack" key={n.id}>
          <span className="eyebrow">
            {n.from} · {n.city} · {n.purpose}
          </span>
          <h3>
            {recommend(n).kind} · {n.topic}
          </h3>
          <p>
            {n.size} sinh viên · Đã có {money(n.funds)} · {n.offer}
          </p>
          <div className="row">
            <button
              className="btn primary"
              disabled={!!busy}
              onClick={() => accept(n)}
            >
              <Sparkles />
              {busy === n.id
                ? "Đang lập kế hoạch…"
                : "Nhận đề xuất và lập kế hoạch"}
            </button>
            <button
              className="btn"
              disabled={!!busy}
              onClick={() =>
                update((d) => {
                  d.opportunities!.find((x) => x.id === n.id)!.status =
                    "Đã từ chối";
                })
              }
            >
              Từ chối đề xuất
            </button>
          </div>
          <small>
            Chủ đề, khu vực, nguồn lực, quy mô, ngân sách và mục tiêu có thể
            được gửi tới AI. Không tự mời đối tác.
          </small>
        </article>
      ))}
    </section>
  );
}
