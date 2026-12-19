import { useState } from "react";
import {
  Handshake,
  Landmark,
  Mic,
  Users,
  Sparkles,
  ArrowRight,
  Send,
  Download,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  type Brief,
  type Plan,
  type State,
  type Role,
  home,
  roles,
  eventStats,
  hour,
  dateText,
} from "@/lib/model";
import {
  balance,
  candidates,
  money,
  workspace,
  emptyNetwork,
  insightSchema,
  requestResource,
  replyResource,
  proposal,
  scenario,
  type Candidate,
  type Category,
  type Invitation,
  type Network,
} from "@/lib/resources";
import { SponsorShare } from "./Promotion";
import { Modal, useApp, navigate } from "./ui";
const groups = [
  ["Tài trợ", Handshake],
  ["Chuyên môn", Mic],
  ["Địa điểm", Landmark],
  ["Đồng tổ chức", Users],
] as const;
const draftPath = "/organizer/new#nguon-luc";
function openInbox(role: Role) {
  navigate(home[role] + "#thu-hop-tac");
}
function useSwitch() {
  const { update } = useApp();
  return (r: Role) => {
    update((d) => {
      d.role = r;
    });
    openInbox(r);
  };
}
export function ResourceBoard({
  b,
  p,
  id,
}: {
  b: Brief;
  p: Plan;
  id?: string;
}) {
  const { s, update } = useApp();
  const net = workspace(s, id) ?? emptyNetwork(),
    source = s.opportunities?.find((x) => x.id === net.originId);
  const [group, choose] = useState<Category>("Tài trợ"),
    [selected, set] = useState<Candidate>(),
    [letter, write] = useState(""),
    [busy, wait] = useState(false);
  const { own, estimated, promised, pending, gap, extraFees } = balance(b, net);
  const pool = candidates(b, net, s.confirmed);
  const insights = net.insights?.matches ?? [];
  const priority = (id: string) => {
    const pos = insights.findIndex((x) => x.id === id);
    return pos < 0 ? 100 : pos;
  };
  const list = pool
    .filter((c) => c.group === group)
    .sort((a, b) => priority(a.id) - priority(b.id));
  const toInbox = useSwitch();
  const [now] = useState(Date.now);
  const closed =
    Date.parse(b.start + ":00+07:00") <= now ||
    (id && s.events.find((e) => e.id === id)?.status !== "published");
  const agreed = net.invites.filter((x) => x.status === "Đã chấp nhận");
  async function rank() {
    wait(true);
    let insights,
      mode = "Chế độ mô phỏng";
    try {
      const res = await fetch("/api/ai/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "match",
          brief: {
            topic: b.topic,
            goal: b.goal,
            audience: b.audience,
            level: b.level,
            organizerId: b.organizerId,
            format: b.format,
            location: "Dự kiến",
            duration: b.duration,
            start: b.start,
            capacity: b.capacity,
            budget: "",
            eventType: b.eventType,
          },
        }),
        signal: AbortSignal.timeout(72000),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.mode === "AI") {
          insights = insightSchema.parse(data.insights);
          mode = "AI";
        }
      }
    } catch {
      /* The local ranking remains available. */
    }
    const result = { insights, mode };
    update((d) => {
      if (id)
        Object.assign(((d.partnerships ??= {})[id] ??= emptyNetwork()), result);
      else if (d.studio)
        Object.assign((d.studio.network ??= emptyNetwork()), result);
    });
    wait(false);
  }
  return (
    <section className="resources stack" id="nguon-luc">
      <div className="between">
        <div>
          <span className="eyebrow">Hustly Campus · Mạng lưới demo</span>
          <h2>Nguồn lực tổ chức</h2>
        </div>
        {!closed && (
          <button className="btn" disabled={busy} onClick={rank}>
            <Sparkles />
            {busy ? "Đang đối chiếu…" : "Phân tích với AI"}
          </button>
        )}
      </div>
      {source && (
        <div className="resource-origin">
          <strong>
            {source.from} · {source.purpose}
          </strong>
          <p>Nguồn lực đề xuất · {source.offer}</p>
        </div>
      )}
      <div className="cash-strip">
        {[
          ["Dự toán", money(estimated)],
          ["Vốn hiện có", own === null ? "Chưa nhập" : money(own)],
          ["Đã cam kết", money(promised)],
          ["Còn thiếu", own === null ? "Chưa xác định" : money(gap)],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div
        className="fund-meter"
        role="img"
        aria-label="Tỷ lệ nguồn vốn đã có và cam kết so với dự toán"
      >
        <span
          style={{ width: Math.min(100, ((own ?? 0) * 100) / estimated) + "%" }}
        />
        <i
          style={{ width: Math.min(100, (promised * 100) / estimated) + "%" }}
        />
      </div>
      <small>
        {own === null
          ? "Nhập ngân sách bằng đồng ở phần sửa kế hoạch để tính số tiền cần xin. "
          : ""}
        {pending > 0 ? "Đang đề nghị " + money(pending) + ". " : ""}Chỉ tính tài
        trợ đã nhận lời trong demo. Hiện vật được theo dõi riêng. Chưa có giao
        dịch tiền.
      </small>
      {extraFees > 0 && (
        <p className="resource-pitch">
          Thù lao đã chốt vượt dự trù ban đầu {money(extraFees)}. Dự toán mới đã
          cộng phần vượt và 10% dự phòng.
        </p>
      )}
      {net.invites.length > 0 && (
        <div className="resource-list">
          <h3>
            Cam kết và lời mời · {agreed.length}/{net.invites.length} đã đồng ý
          </h3>
          {net.invites.map((x) => (
            <div key={x.id}>
              <div className="between">
                <div>
                  <b>{x.name}</b>
                  <small>
                    {x.group} · {x.status}
                    {x.amount ? " · " + money(x.amount) : ""}
                  </small>
                </div>
                {!closed && x.status === "Đang chờ" ? (
                  <button
                    className="link plain"
                    onClick={() => toInbox(x.role)}
                  >
                    Xem vai {roles[x.role]} →
                  </button>
                ) : (
                  <small>
                    {x.status === "Đã từ chối"
                      ? "Chọn ứng viên khác"
                      : x.status === "Đã chấp nhận"
                        ? "Đã xác nhận"
                        : "Đã hết hạn"}
                  </small>
                )}
              </div>
              {x.role === "partner" &&
                !closed &&
                (x.status === "Đang chờ" || x.publicLink) && (
                  <SponsorShare id={id} item={x} b={b} p={p} />
                )}
            </div>
          ))}
        </div>
      )}
      {!closed && (
        <>
          <div className="resource-tabs">
            {groups.map(([g, Icon]) => (
              <button
                key={g}
                onClick={() => choose(g)}
                aria-pressed={group === g}
              >
                <Icon size={18} />
                {g}
              </button>
            ))}
          </div>
          <div>
            <small role="status">
              {net.mode === "AI"
                ? "AI đã xếp hạng và gợi ý nội dung thư"
                : (net.mode ? "Chế độ mô phỏng · " : "") +
                  "Gợi ý theo quy tắc"}{" "}
              · Hồ sơ, lịch và chi phí giả lập. Phân tích với AI dùng chủ đề,
              mục tiêu, đối tượng và thông tin chương trình.
            </small>
          </div>
          {group === "Chuyên môn" && (
            <small>
              Lịch sự kiện · {hour(b.start + ":00+07:00")} ngày{" "}
              {dateText(b.start + ":00+07:00")} (GMT+7). Lịch cố vấn chỉ để tham
              khảo.
            </small>
          )}
          {!list.length && (
            <p>
              Chưa có ứng viên phù hợp. Dùng kênh liên hệ trường trong kế hoạch
              để tìm thêm đầu mối.
            </p>
          )}
          <div className="resource-cards">
            {list.map((c) => {
              const invited = net.invites.find((x) => x.id === c.id);
              const item = invited ?? c;
              const pitch = insights.find((x) => x.id === c.id)?.pitch;
              return (
                <article key={c.id} className="stack">
                  <div>
                    <small>
                      {c.group}
                      {item.amount ? " · " + money(item.amount) : ""}
                    </small>
                    <h3>{c.name}</h3>
                  </div>
                  <p>{c.reason}</p>
                  {pitch && <p className="resource-pitch">{pitch}</p>}
                  <p>{item.deliverable}</p>
                  <button
                    className="btn"
                    onClick={() => {
                      set(item);
                      write(invited?.letter ?? proposal(b, p, c, pitch));
                    }}
                  >
                    {invited ? "Xem thư đã gửi" : "Soạn lời mời"}
                    <ArrowRight />
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}
      <Simulation b={b} />
      {id && <Impact id={id} net={net} title={p.title} />}
      {selected && (
        <Modal
          title={"Đề xuất · " + selected.name}
          close={() => set(undefined)}
        >
          <b>{selected.deliverable}</b>
          {net.invites.some((x) => x.id === selected.id) ? (
            <p className="pretext">{letter}</p>
          ) : (
            <>
              <label>
                Nội dung thư mời
                <textarea
                  rows={10}
                  maxLength={1400}
                  value={letter}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <small>
                Điều khoản ở trên được gửi kèm thư. Không nhập dữ liệu cá nhân.
                Người nhận chỉ xem đề nghị dành cho họ trong bản demo.
              </small>
              <button
                className="btn primary"
                disabled={!letter.trim() || letter.length > 1400}
                onClick={() => {
                  update((d) =>
                    requestResource(d, id, selected.id, letter.trim()),
                  );
                  set(undefined);
                }}
              >
                <Send />
                Gửi đề xuất demo
              </button>
            </>
          )}
        </Modal>
      )}
    </section>
  );
}
function Simulation({ b }: { b: Brief }) {
  const { s } = useApp(),
    history = scenario(s, b);
  const [attendance, change] = useState(history?.rate ?? 70);
  const [fill, set] = useState(80);
  const registrations = Math.round((b.capacity * fill) / 100),
    present = Math.round((registrations * attendance) / 100);
  return (
    <details className="resource-details">
      <summary>Mô phỏng số người tham dự</summary>
      <div className="stack">
        <small>
          {history
            ? "Tỷ lệ tham dự ban đầu dựa trên " +
              history.count +
              " sự kiện cùng loại và hình thức."
            : "Chưa đủ 3 sự kiện tương tự và 30 lượt đăng ký. Đây là giả định để thử phương án, không phải dự báo AI."}
        </small>
        <div className="formgrid">
          <label>
            Tỷ lệ lấp đầy · {fill}%
            <input
              type="range"
              min={0}
              max={100}
              value={fill}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <label>
            Tỷ lệ đến · {attendance}%
            <input
              type="range"
              min={0}
              max={100}
              value={attendance}
              onChange={(e) => change(+e.target.value)}
            />
          </label>
        </div>
        <strong>
          {registrations} đăng ký · {present} tham dự ·{" "}
          {present
            ? money(Math.round(balance(b).estimated / present)) + " / người"
            : "Chưa tính được chi phí mỗi người"}
        </strong>
      </div>
    </details>
  );
}
function Impact({
  id,
  net,
  title,
}: {
  id: string;
  net: Network;
  title: string;
}) {
  const { s, update } = useApp(),
    stats = eventStats(s, id);
  const sponsors = net.invites.filter(
    (x) => x.group === "Tài trợ" && x.status === "Đã chấp nhận",
  );
  const numbers = s.cloud?.[id]?.owner
    ? (["Đăng ký", "Tham dự", "Tỷ lệ check-in"] as const)
    : (["Lượt xem riêng biệt", "Đăng ký", "Tham dự"] as const);
  const scope = s.cloud?.[id]?.owner
    ? "Vé còn hiệu lực trên tất cả thiết bị"
    : "Nhật ký demo của toàn sự kiện";
  if (!sponsors.length) return null;
  return (
    <details className="resource-details">
      <summary>Báo cáo tài trợ · {sponsors.length} đối tác</summary>
      <div className="stack">
        <strong>{numbers.map((k) => k + " " + stats[k]).join(" · ")}</strong>
        <small>
          {scope}. Chưa đo lượt tiếp xúc thương hiệu hoặc phản
          hồi, chưa thể suy ra hiệu quả riêng của từng nhà tài trợ.
        </small>
        {sponsors.map((x) => (
          <div key={x.id} className="stack">
            <b>{x.name}</b>
            <p>{x.deliverable}</p>
            <label className="choice">
              <input
                type="checkbox"
                checked={!!x.done}
                onChange={() =>
                  update((d) => {
                    const item = d.partnerships![id].invites.find(
                      (i) => i.id === x.id,
                    )!;
                    item.done = !item.done;
                  })
                }
              />
              BTC xác nhận đã thực hiện quyền lợi
            </label>
            <a
              className="btn self-start"
              download={"bao-cao-" + x.id + ".txt"}
              href={
                "data:text/plain;charset=utf-8," +
                encodeURIComponent(
                  [
                    "Hustly Campus · Báo cáo demo",
                    title,
                    x.name,
                    x.deliverable,
                    x.done
                      ? "BTC xác nhận đã thực hiện"
                      : "Chưa xác nhận thực hiện",
                    scope,
                    ...numbers.map((k) => k + " · " + stats[k]),
                    "Chưa đo lượt tiếp xúc thương hiệu và phản hồi.",
                  ].join("\n"),
                )
              }
            >
              <Download />
              Tải báo cáo riêng
            </a>
          </div>
        ))}
      </div>
    </details>
  );
}
function inboxRows(s: State) {
  const rows: {
    id?: string;
    title: string;
    item: Invitation;
    expired: boolean;
  }[] = [];
  function add(title: string, b: Brief, net?: Network, id?: string) {
    for (const item of net?.invites ?? [])
      if (item.role === s.role)
        rows.push({
          id,
          title,
          item,
          expired: Date.parse(b.start + ":00+07:00") <= Date.now(),
        });
  }
  if (s.studio?.plan)
    add(s.studio.plan.title, s.studio.brief, s.studio.network);
  for (const e of s.events)
    if (e.status === "published") add(e.title, e, s.partnerships?.[e.id], e.id);
  return rows;
}
export function PartnerInbox() {
  const { s, update } = useApp();
  const rows = inboxRows(s);
  if (!rows.length) return null;
  return (
    <section className="resources stack" id="thu-hop-tac">
      <span className="eyebrow">
        <ChartNoAxesCombined size={18} />
        Vai {roles[s.role]} · Giả lập
      </span>
      <h2>Đề nghị hợp tác</h2>
      {rows.map(({ id, title, item, expired }) => (
        <article className="stack" key={(id || "draft") + item.id}>
          <h3>
            {item.name} · {title}
          </h3>
          <small>
            {id ? "Đã công bố" : "Đang chuẩn bị"} · {item.group}
          </small>
          <p className="pretext club-message">{item.letter}</p>
          <strong>Phạm vi xác nhận</strong>
          <p>{item.deliverable}</p>
          <div className="row">
            {item.status === "Đang chờ" && !expired && item.publicLink ? (
              <a className="link" href={"/p/" + item.publicLink.code}>
                Mở hồ sơ để phản hồi →
              </a>
            ) : item.status === "Đang chờ" && !expired ? (
              [true, false].map((y) => (
                <button
                  key={String(y)}
                  className={"btn" + (y ? " primary" : "")}
                  onClick={() =>
                    update((d) => replyResource(d, id, item.id, y))
                  }
                >
                  {y ? "Đồng ý hợp tác" : "Từ chối hợp tác"}
                </button>
              ))
            ) : (
              <b>
                {expired && item.status === "Đang chờ"
                  ? "Hết hạn"
                  : item.status}
              </b>
            )}
            <button
              className="link plain"
              onClick={() => {
                update((d) => {
                  d.role = "org";
                  if (id) d.focus = id;
                });
                navigate(id ? "/organizer#nguon-luc" : draftPath);
              }}
            >
              Về kế hoạch của BTC →
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
