import { Planner, PlanKit } from "./EventKit";
import { Opportunities } from "./Opportunities";
import { Promotion } from "./Promotion";
import { ResourceBoard } from "./Resources";
import { balance } from "@/lib/resources";
import { Outreach } from "./Outreach";
import { acceptedClubs } from "@/lib/outreach";
import { kindLabel, requestedPrize, samplePlan } from "@/lib/planner";
import { useState } from "react";
import {
  attendance,
  mergeAttendance,
  syncError,
  ticketCode,
} from "@/lib/attendance";
import { fragment } from "@/lib/share";
import { Assistant } from "./Assistant";
import { Plus, Check, ScanLine, ClipboardPenLine } from "lucide-react";
import {
  availability,
  type Brief,
  eventTypes,
  isContest,
  type Plan,
  type Activity,
  type Decision,
  type Source,
  briefSchema,
  planSchema,
  labels,
  publish,
  initialBrief,
  clubs,
  fallback,
  log,
  slug,
  sources,
  sourceName,
  eventStats,
  teams,
  mentors,
  student,
  organizers,
} from "@/lib/model";
import { navigate, useApp, Head, Empty, Share, toggle } from "./ui";
import { Info } from "./Student";
import { CampusPicker } from "./CampusPicker";
export function Studio() {
  const { s, update } = useApp();
  const [initial] = useState(initialBrief);
  const [editing, setEditing] = useState<Brief>();
  const draft = s.studio || { brief: initial },
    b = editing || draft.brief,
    p = editing ? undefined : draft.plan;
  const school = organizers.find((v) => v.id === b.organizerId)!.campus.id;
  const [pane, showPane] = useState(() =>
    location.hash === "#nguon-luc"
      ? "Đối tác"
      : location.hash === "#noi-dung"
        ? "Nội dung"
        : "Kế hoạch",
  );
  const [preview, set] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const contest = isContest(b.eventType);
  const network = s.studio?.network;
  const finance = balance(b, network);
  const issue = network?.invites.some(
    (x) => x.group === "Địa điểm" && x.status !== "Đã chấp nhận",
  );
  const needsReview = issue || (finance.own !== null && finance.gap > 0);
  function change(key: keyof Brief, v: string | number) {
    const brief = { ...b, [key]: v };
    if (key === "prizePool" && v === "") delete brief.prizePool;
    if (key === "eventType" && !isContest(String(v))) delete brief.prizePool;
    if (key === "topic" && contest && !editing &&
        (b.prizePool == null || b.prizePool === requestedPrize(b.topic))) {
      brief.prizePool = requestedPrize(String(v));
    }
    if (key === "format")
      brief.location =
        v === "Trực tuyến" ? "Phòng họp trực tuyến" : "Phòng A101 (dự kiến)";
    if (key === "organizerId" && b.format === "Trực tiếp") {
      const campus = organizers.find((c) => c.id === v)!.campus;
      brief.location =
        "Hội trường " + campus.code + " · " + campus.city + " (dự kiến)";
    }
    if (
      key === "start" &&
      (!v || !b.closeAt || Date.parse(b.closeAt) >= Date.parse(v + ":00+07:00"))
    )
      delete brief.closeAt;
    if (editing) setEditing(brief);
    else
      update((d) => {
        d.studio = { brief };
      });
  }
  function text(key: keyof Brief, label: string, type = "text", max = 180) {
    return (
      <label>
        {label}
        <input
          required={key !== "budget"}
          type={type}
          maxLength={max}
          value={b[key] ?? ""}
          onChange={(e) =>
            change(
              key,
              type === "number" ? Number(e.target.value) : e.target.value,
            )
          }
        />
      </label>
    );
  }
  async function generate(keep = false) {
    fail("");
    if (
      !briefSchema.safeParse(b).success ||
      (b.closeAt &&
        (Date.parse(b.closeAt) <= Date.now() ||
          Date.parse(b.closeAt) > Date.parse(b.start + ":00+07:00"))) ||
      Date.parse(b.start + ":00+07:00") <= Date.now()
    ) {
      fail(
        "Hạn đăng ký phải còn hiệu lực và không sau giờ bắt đầu. Kiểm tra thời lượng 30–480 phút và sức chứa 1–2.000 người.",
      );
      return;
    }
    const changed = JSON.stringify(b) !== JSON.stringify(draft.brief);
    if (
      (changed || !keep) &&
      network?.invites.length &&
      !confirm(
        "Thay đổi kế hoạch sẽ hủy các lời mời và cam kết cũ để đối tác xác nhận lại. Tiếp tục?",
      )
    )
      return;
    const nextNetwork =
      changed || !keep ? { originId: network?.originId, invites: [] } : network;
    if (keep && editing) {
      update((d) => {
        d.studio = {
          ...draft,
          brief: b,
          network: nextNetwork,
          approved: false,
        };
      });
      setEditing(undefined);
      return;
    }
    wait(true);
    let plan =
        b.eventType && b.eventType !== "Workshop" ? samplePlan(b) : fallback(b),
      mode = "Chế độ mô phỏng";
    try {
      const res = await fetch("/api/ai/event-plan", {
        method: "POST",
        body: JSON.stringify(b),
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(72000),
      });
      if (!res.ok) throw Error();
      const result = await res.json();
      plan = planSchema.parse(result.plan);
      mode = result.mode;
    } catch {
      fail("Không kết nối được máy chủ. Đang dùng bản nháp mô phỏng.");
    }
    update((d) => {
      d.studio = { brief: b, plan, mode, network: nextNetwork };
    });
    setEditing(undefined);
    wait(false);
  }
  async function commit() {
    if (busy) return;
    if (!p || !draft.approved || !planSchema.safeParse(p).success) return;
    if (
      (b.closeAt && Date.parse(b.closeAt) <= Date.now()) ||
      Date.parse(b.start + ":00+07:00") <= Date.now()
    ) {
      fail("Thời gian đã qua. Vui lòng sửa brief.");
      return;
    }
    const id =
      (slug(p.title).slice(0, 64) || "workshop") +
      "-" +
      crypto.randomUUID().slice(0, 8);
    const activity = publish(b, p, id);
    wait(true);
    let snapshot;
    try {
      snapshot = await attendance(s, id, "publish", {
        fragment: fragment(activity),
      });
    } catch (err) {
      fail(syncError(err));
      wait(false);
      return;
    }
    update((d) => {
      d.events.unshift(activity);
      mergeAttendance(d, id, snapshot);
      if (network) (d.partnerships ??= {})[id] = network;
      const origin = d.opportunities?.find((x) => x.id === network?.originId);
      if (origin) origin.published = id;
      (d.runbooks ??= {})[id] = draft.notes ?? "";
      d.focus = id;
      delete d.studio;
    });
    navigate("/organizer?published=" + id);
  }
  return (
    <div className={p ? "studio-wide" : "narrow"}>
      <Head title={p ? "Bản nháp sự kiện" : "Thông tin sự kiện"}>
        <a className="link" href="/organizer">
          ← Về không gian BTC
        </a>
      </Head>
      {!p && !contest && !editing && (
        <details className="fold">
          <summary>Điền biểu mẫu bằng AI</summary>
          <Assistant studio disabled={busy} />
        </details>
      )}
      {!p ? (
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            generate(!!editing);
          }}
        >
          <h2>Yêu cầu tổ chức</h2>
          <div className="switcher">
            {eventTypes.map((k) => (
              <button
                type="button"
                key={k}
                disabled={busy || !!editing}
                aria-pressed={kindLabel(b) === k}
                onClick={() => change("eventType", k)}
              >
                {k}
              </button>
            ))}
          </div>
          <fieldset disabled={busy} className="formgrid">
            {text("topic", "Chủ đề")}
            {text("goal", "Mục tiêu")}
            <CampusPicker
              initial={school}
              onPick={(id) =>
                change(
                  "organizerId",
                  organizers.find((v) => v.campus.id === id)!.id,
                )
              }
            />
            <label>
              Đơn vị tổ chức giả lập
              <select
                value={b.organizerId}
                onChange={(e) => change("organizerId", e.target.value)}
              >
                {organizers
                  .filter((c) => c.campus.id === school)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </label>
            {text("audience", "Đối tượng")}
            <label>
              Trình độ
              <select
                value={b.level}
                onChange={(e) => change("level", e.target.value)}
              >
                {["Nhập môn", "Trung cấp", "Nâng cao"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Hình thức
              <select
                value={b.format}
                onChange={(e) => change("format", e.target.value)}
              >
                <option>Trực tiếp</option>
                <option>Trực tuyến</option>
              </select>
            </label>
            {text("location", "Địa điểm / Phòng họp")}
            {text("start", "Bắt đầu (GMT+7)", "datetime-local")}
            <label>
              Hạn đăng ký (GMT+7)
              <input
                type="datetime-local"
                value={
                  b.closeAt && Number.isFinite(Date.parse(b.closeAt))
                    ? new Date(Date.parse(b.closeAt) + 7 * 3600000)
                        .toISOString()
                        .slice(0, 16)
                    : b.start
                }
                onChange={(e) =>
                  change(
                    "closeAt",
                    e.target.value
                      ? e.target.value + ":00+07:00"
                      : b.start + ":00+07:00",
                  )
                }
              />
            </label>
            {text("duration", "Thời lượng (phút)", "number")}
            {text("capacity", "Sức chứa", "number")}
            {text("budget", "Ngân sách (tùy chọn)", "text", 60)}
            {contest && (
              <label>
                Tổng giải thưởng (đồng)
                <input
                  type="number" min={0} max={1e12}
                  placeholder="Chưa xác định"
                  value={b.prizePool ?? ""}
                  onChange={(e) => change("prizePool", e.target.value === "" ? "" : Number(e.target.value))}
                />
                <small>Nhập 0 nếu không trao tiền. Để trống để dùng mức tạm tính.</small>
              </label>
            )}
          </fieldset>
          <small>
            Chỉ nhập thông tin giả lập. Nếu có khóa trên máy chủ, brief được gửi
            tới dịch vụ AI để tạo bản nháp.
          </small>
          {editing && (
            <div className="row">
              <button className="btn primary" disabled={busy}>
                Cập nhật kế hoạch và poster
              </button>
              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={() => {
                  setEditing(undefined);
                  fail("");
                }}
              >
                Hủy chỉnh sửa
              </button>
              <small>
                Giữ nội dung đã soạn. Nếu đổi chủ đề hoặc thời lượng, hãy tạo
                lại lịch trình bên dưới.
              </small>
            </div>
          )}
          <button
            type={editing ? "button" : "submit"}
            onClick={editing ? () => generate() : undefined}
            className={editing ? "btn" : "btn primary"}
            disabled={busy}
          >
            <ClipboardPenLine />
            {busy ? "Đang tạo bản nháp…" : "Tạo bản nháp bằng AI"}
          </button>
        </form>
      ) : (
        <div className="stack">
          <div className="between">
            <strong className="mint">
              {draft.mode} · {draft.approved ? "Đã duyệt" : "Bản nháp"}
            </strong>

            <button
              className="btn"
              onClick={() => {
                set(false);
                setEditing(b);
              }}
            >
              Sửa thông tin chung
            </button>
          </div>
          {!preview && (
            <div className="task-nav">
              {["Kế hoạch", "Nội dung", "Đối tác"].map((x) => (
                <button
                  key={x}
                  aria-pressed={pane === x}
                  onClick={() => {
                    showPane(x);
                    history.replaceState(
                      null,
                      "",
                      location.pathname +
                        (x === "Đối tác"
                          ? "#nguon-luc"
                          : x === "Nội dung"
                            ? "#noi-dung"
                            : ""),
                    );
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
          )}
          {!preview && pane === "Kế hoạch" && (
            <PlanKit
              editTitle={(title) =>
                update((d) => {
                  d.studio!.plan!.title = title;
                  d.studio!.approved = false;
                })
              }
              b={b}
              p={p}
              notes={draft.notes}
              edit={(notes) =>
                update((d) => {
                  d.studio = { ...draft, notes, approved: false };
                })
              }
            />
          )}
          {!preview && pane === "Đối tác" && <ResourceBoard b={b} p={p} />}
          {preview ? (
            <div className="panel">
              <Info event={publish(b, p, "preview")} />
            </div>
          ) : (
            pane === "Nội dung" && (
              <div className="panel stack" id="noi-dung">
                <h2>Nội dung {kindLabel(b).toLowerCase()}</h2>
                {(Object.keys(labels) as (keyof Plan)[]).map((k) => (
                  <label key={k}>
                    {contest && k === "outcomes"
                      ? "Sản phẩm và tiêu chí chấm"
                      : contest && k === "mentorCriteria"
                        ? "Tiêu chí giám khảo"
                        : labels[k]}
                    <textarea
                      rows={k === "title" ? 1 : k === "agenda" ? 5 : 3}
                      value={p[k]}
                      maxLength={k === "title" ? 180 : 1600}
                      onChange={(e) =>
                        update((d) => {
                          d.studio = {
                            ...draft,
                            plan: { ...p, [k]: e.target.value },
                            approved: false,
                          };
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            )
          )}
          {needsReview && (
            <p className="error">
              {issue ? "Trường chưa duyệt địa điểm. " : ""}
              {finance.own !== null && finance.gap > 0
                ? "Còn thiếu " + finance.gap.toLocaleString("vi-VN") + " đ. "
                : ""}
              Cần có phương án thay thế trước khi công bố.
            </p>
          )}
          <div className="row draft-actions">
            <small className="save-note">Tự lưu trên máy</small>
            <button
              className="btn"
              onClick={() => {
                set(!preview);
                window.scrollTo(0, 0);
              }}
            >
              {preview ? "Tiếp tục sửa" : "Xem trước"}
            </button>
            {!draft.approved ? (
              <button
                className="btn primary"
                onClick={() => {
                  if (!planSchema.safeParse(p).success) {
                    fail("Điền đầy đủ nội dung trước khi duyệt.");
                    return;
                  }
                  if (
                    needsReview &&
                    !confirm(
                      "Còn nguồn lực chưa xác nhận. Bạn đã chuẩn bị phương án thay thế và muốn duyệt bản demo?",
                    )
                  )
                    return;
                  fail("");
                  update((d) => {
                    d.studio!.approved = true;
                  });
                }}
              >
                <Check />
                Duyệt bản nháp
              </button>
            ) : (
              <button className="btn primary" disabled={busy} onClick={commit}>
                Công bố {kindLabel(b).toLowerCase()}
              </button>
            )}
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  );
}
function EventPicker({
  event,
  select,
}: {
  event: Activity;
  select: (id: string) => void;
}) {
  const { s } = useApp();
  return (
    <label>
      Hoạt động đang quản lý
      <select value={event.id} onChange={(e) => select(e.target.value)}>
        {s.events
          .filter((e) => e.origin === "internal")
          .map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} · {e.start.slice(0, 10)}
              {e.status === "hidden" ? " · Tạm ẩn" : ""}
            </option>
          ))}
      </select>
    </label>
  );
}
function Stats({ id }: { id: string }) {
  const { s } = useApp(),
    stats = eventStats(s, id),
    shared = !!s.cloud?.[id]?.owner;
  return (
    <div className="panel stack">
      <h2>Hành trình tham gia</h2>
      <small>
        {shared
          ? "Tính theo vé còn hiệu lực trên tất cả thiết bị. Lượt xem và lời mời chỉ lưu trên từng trình duyệt."
          : "Tính từ nhật ký demo. Đăng ký tính theo người từng đăng ký, kể cả khi đã hủy. Kích hoạt khi check-in."}
      </small>
      <div className="metrics">
        {Object.entries(stats).map(([name, value]) => (
          <div key={name}>
            <strong>{value}</strong>
            <small>{name}</small>
          </div>
        ))}
      </div>

      <h3>Nguồn giới thiệu</h3>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Nguồn</th>
              {!shared && <th>Xem</th>}
              <th>Đăng ký</th>
              <th>Tham dự</th>
              {!shared && <th>Mời</th>}
            </tr>
          </thead>
          <tbody>
            {(
              [
                ...Object.keys(sources),
                ...(s.logs.some(
                  (l) => l.eventId === id && l.referralCode === "retired",
                )
                  ? ["retired"]
                  : []),
                ...acceptedClubs(s, id).map((c) => c.id),
              ] as Source[]
            ).map((k) => {
              const a = eventStats(s, id, k);
              return (
                <tr key={k}>
                  <td>{sourceName(k)}</td>
                  {!shared && <td data-label="Xem">{a["Lượt xem riêng biệt"]}</td>}
                  <td data-label="Đăng ký">{a["Đăng ký"]}</td>
                  <td data-label="Tham dự">{a["Tham dự"]}</td>
                  {!shared && <td data-label="Mời">{a["Lượt mời"]}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function Requests({ team = false }: { team?: boolean }) {
  const { s, update } = useApp();
  const items = (team ? teams : mentors).filter((t) => s.requests[t.id]);
  function decide(id: string, v: Decision) {
    update((d) => {
      d.requests[id] = v;
    });
  }
  return (
    <div className="panel stack">
      <h2>{team ? "Yêu cầu vào đội" : "Yêu cầu cố vấn"}</h2>
      {!items.length && <p>Chưa có yêu cầu.</p>}
      {items.map((m) => (
        <div className="stack" key={m.id}>
          <p>
            {m.name} · SV01 · {s.requests[m.id]}
          </p>
          {s.requests[m.id] === "Đang chờ" ? (
            <div className="row">
              <button
                className="btn primary"
                onClick={() => decide(m.id, "Đã chấp nhận")}
              >
                Chấp nhận
              </button>
              <button
                className="btn"
                onClick={() => decide(m.id, "Đã từ chối")}
              >
                Từ chối
              </button>
            </div>
          ) : (
            !team &&
            s.requests[m.id] === "Đã chấp nhận" && (
              <label>
                Phản hồi sau buổi cố vấn (tự lưu)
                <textarea
                  maxLength={400}
                  value={s.feedback[m.id] || ""}
                  onChange={(e) =>
                    update((d) => {
                      d.feedback[m.id] = e.target.value;
                    })
                  }
                />
              </label>
            )
          )}
        </div>
      ))}
    </div>
  );
}
export function Organizer() {
  const { s, update } = useApp();
  const e = s.events.find((a) => a.id === s.focus) || s.events[0];
  const [fresh, newPlan] = useState(false);
  const [syncMsg, statusMsg] = useState("");
  const [syncing, sync] = useState(false);
  async function manage(action: "get" | "attend", ticket?: string) {
    sync(true);
    statusMsg("");
    try {
      const result = await attendance(s, e.id, action, { ticket });
      update((d) => mergeAttendance(d, e.id, result));
      statusMsg(action === "get" ? "Đã cập nhật danh sách." : "Đã check-in.");
    } catch (err) {
      statusMsg(syncError(err));
    } finally {
      sync(false);
    }
  }
  const published =
    new URLSearchParams(location.search).get("published") === e.id;
  const regs = s.registrations.filter((r) => r.eventId === e.id);
  const tabs = [
    ["create", "Tạo sự kiện"],
    ["partners", "Đối tác"],
    ["share", "Quảng bá"],
    ["manage", "Quản lý"],
  ];
  const query = new URLSearchParams(location.search).get("tab");
  const active =
    location.hash === "#nguon-luc" || location.hash === "#de-xuat"
      ? "partners"
      : location.hash === "#ket-noi" || published
        ? "share"
        : tabs.some(([key]) => key === query)
          ? query
          : "create";
  return (
    <div className="workbench stack">
      <div className="between">
        <h1>Không gian BTC</h1>
        {active === "create" && (
          <a className="link" href="/organizer/new">
            <Plus size={16} />
            {s.studio ? "Tiếp tục bản nháp" : "Tạo workshop thủ công"}
          </a>
        )}
      </div>
      <div className="task-nav">
        {tabs.map(([key, label]) => (
          <a
            key={key}
            aria-current={active === key ? "page" : undefined}
            href={"/organizer?tab=" + key}
          >
            {label}
            {key === "partners" &&
            s.opportunities?.some((x) => x.status === "Đang chờ")
              ? " •"
              : ""}
          </a>
        ))}
      </div>
      {active === "create" && (
        <>
          {((!s.studio?.plan && !published) || fresh) && <Planner />}
          {s.studio?.plan && (
            <div className="panel between">
              <strong>Bản nháp · {s.studio.plan.title}</strong>
              <button className="btn" onClick={() => newPlan(!fresh)}>
                {fresh ? "Đóng" : "Lập kế hoạch mới"}
              </button>
              <a className="link" href="/organizer/new">
                Xem kế hoạch và poster →
              </a>
            </div>
          )}
          <a className="link self-start" href="/connect">
            Chưa có ý tưởng? Bắt đầu từ nhu cầu của đối tác →
          </a>
        </>
      )}
      {active === "partners" && <Opportunities />}
      {published && (
        <p role="status" className="mint">
          Đã công bố {e.kind.toLowerCase()}. Mời CLB đăng tin để tiếp cận sinh
          viên ở các trường khác.{" "}
          <a className="link" href="/organizer">
            Lập kế hoạch mới →
          </a>
        </p>
      )}
      {active !== "create" && (
        <EventPicker
          event={e}
          select={(id) =>
            update((d) => {
              d.focus = id;
            })
          }
        />
      )}
      {active === "manage" && s.runbooks && Object.hasOwn(s.runbooks, e.id) && (
        <details className="published-kit">
          <summary>Kế hoạch nội bộ và poster · {e.title}</summary>
          <PlanKit b={e} p={e} notes={s.runbooks[e.id] || undefined} />
        </details>
      )}
      {active === "partners" && (
        <ResourceBoard key={"resources" + e.id} id={e.id} b={e} p={e} />
      )}
      {active === "share" && (
        <>
          <Promotion key={e.id} event={e} />
          <details className="fold quick-share">
            <summary>Link & QR đăng ký nhanh</summary>
            <Share event={e} />
          </details>
          {(availability(e, s) === "Đang mở" ||
            s.outreach?.some((x) => x.eventId === e.id)) && (
            <details
              className="fold club-share"
              open={
                location.hash === "#ket-noi" ||
                !!s.outreach?.some((x) => x.eventId === e.id)
              }
            >
              <summary>Mời CLB chia sẻ sự kiện</summary>
              <Outreach key={e.id} event={e} />
            </details>
          )}
        </>
      )}
      {active === "manage" && (
        <>
          <div className="panel stack">
            <h2>Danh sách đăng ký ({regs.length})</h2>
            {s.cloud?.[e.id]?.owner && (
              <button
                className="btn self-start"
                disabled={syncing}
                onClick={() => manage("get")}
              >
                {syncing ? "Đang cập nhật…" : "Cập nhật danh sách"}
              </button>
            )}
            {syncMsg && <p role="status">{syncMsg}</p>}
            {!regs.length && <Empty>Chưa có sinh viên đăng ký.</Empty>}
            {regs.map((r) => (
              <div className="between" key={r.userId}>
                <span>
                  {r.ticket
                    ? ticketCode(r.ticket)
                    : r.userId === student
                      ? "SV01"
                      : "SV mẫu"}{" "}
                  · {sourceName(r.ref)}
                </span>
                {r.attended ? (
                  <strong className="mint">Đã check-in</strong>
                ) : (
                  <button
                    className="btn primary"
                    disabled={
                      syncing || (!!r.ticket && !s.cloud?.[e.id]?.owner)
                    }
                    onClick={() =>
                      r.ticket
                        ? manage("attend", r.ticket)
                        : update((d) => {
                            const v = d.registrations.find(
                              (x) =>
                                x.userId === r.userId && x.eventId === e.id,
                            )!;
                            if (v.attended) return;
                            v.attended = Date.now();
                            log(d, e.id, "attend", r.ref);
                            const row = d.logs.at(-1)!;
                            row.userId = r.userId;
                          })
                    }
                  >
                    <ScanLine />
                    {r.ticket ? "Check-in" : "Check-in demo"}
                  </button>
                )}
              </div>
            ))}
            <a href={e.sourceUrl} className="link">
              Xem chi tiết hoạt động
            </a>
          </div>
          <Stats id={e.id} />
          <Requests team />
        </>
      )}
      {active === "partners" && (
        <div className="panel stack">
          <h2>Đề xuất cộng đồng</h2>
          {s.proposals.length ? (
            s.proposals.map((v, i) => <p key={i}>{v}</p>)
          ) : (
            <p>Chưa có đề xuất.</p>
          )}
        </div>
      )}
    </div>
  );
}
export function Management() {
  const { s, update } = useApp();
  if (s.role === "mentor")
    return (
      <div className="stack">
        <Head title="Không gian mentor" sub="Hồ sơ và lịch cố vấn giả lập" />
        <Requests />
        {mentors.map((m) => (
          <div className="panel" key={m.id}>
            {m.name} · {m.skill} · {m.day} · {m.time}
          </div>
        ))}
      </div>
    );
  const admin = s.role === "admin";
  return (
    <div className="stack">
      <Head title={admin ? "Quản trị demo" : "Quản lý campus"} />
      <p>
        {
          new Set(
            s.logs.filter((l) => l.eventName === "attend").map((l) => l.userId),
          ).size
        }{" "}
        sinh viên có minh chứng trong toàn bộ phiên demo.
      </p>
      <a className="link" href="/campus">
        Tra cứu trường và học viện
      </a>
      <h2>Quản lý CLB giả lập</h2>
      {clubs.map((v) => (
        <div className="between panel" key={v.id}>
          {v.name}
          {v.verified ? (
            "Đã xác minh"
          ) : (
            <button
              className="btn"
              onClick={() => update((d) => toggle(d.confirmed, v.id))}
            >
              {s.confirmed.includes(v.id) ? "Thu hồi xác minh" : "Xác minh"}
            </button>
          )}
        </div>
      ))}
      {admin &&
        s.events.map((e) => (
          <div className="between panel" key={e.id}>
            {e.title}
            <button
              className="btn"
              disabled={!!s.cloud?.[e.id] && !s.cloud[e.id].owner}
              onClick={async () => {
                if (s.cloud?.[e.id]) {
                  try {
                    await attendance(
                      s,
                      e.id,
                      e.status === "published" ? "hide" : "show",
                    );
                  } catch (err) {
                    window.alert(syncError(err));
                    return;
                  }
                }
                update((d) => {
                  if (e.status === "published") {
                    if (d.campaigns) delete d.campaigns[e.id];
                    for (const x of d.partnerships?.[e.id]?.invites ?? [])
                      delete x.publicLink;
                  }
                  d.events.find((v) => v.id === e.id)!.status =
                    e.status === "hidden" ? "published" : "hidden";
                });
              }}
            >
              {e.status === "hidden" ? "Hiện lại" : "Tạm ẩn"}
            </button>
          </div>
        ))}
    </div>
  );
}
