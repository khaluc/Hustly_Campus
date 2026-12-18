import { Planner, PlanKit } from "./EventKit";
import { kindLabel, samplePlan } from "@/lib/planner";
import { useState } from "react";
import { Assistant } from "./Assistant";
import { Plus, Check, ScanLine, ClipboardPenLine } from "lucide-react";
import {
  type Brief,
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
  funnel,
  teams,
  mentors,
  student,
  organizers,
} from "@/lib/model";
import { navigate, useApp, Head, Empty, Share, toggle } from "./ui";
import { Info } from "./Student";
import { Proposal } from "./Explore";
import { CampusPicker } from "./CampusPicker";
export function Studio() {
  const { s, update } = useApp();
  const [initial] = useState(initialBrief);
  const [editing, setEditing] = useState<Brief>();
  const draft = s.studio || { brief: initial },
    b = editing || draft.brief,
    p = editing ? undefined : draft.plan;
  const school = organizers.find((v) => v.id === b.organizerId)!.campus.id;
  const [preview, set] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const contest = b.eventType === "Cuộc thi";
  function change(key: keyof Brief, v: string | number) {
    const brief = { ...b, [key]: v };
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
    if (keep && editing) {
      update((d) => {
        d.studio = { ...draft, brief: b, approved: false };
      });
      setEditing(undefined);
      return;
    }
    wait(true);
    let plan = contest ? samplePlan(b) : fallback(b),
      mode = "Chế độ mô phỏng";
    try {
      const res = await fetch("/api/ai/event-plan", {
        method: "POST",
        body: JSON.stringify(b),
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(48000),
      });
      if (!res.ok) throw Error();
      const result = await res.json();
      plan = planSchema.parse(result.plan);
      mode = result.mode;
    } catch {
      fail("Không kết nối được máy chủ. Đang dùng bản nháp mô phỏng.");
    }
    update((d) => {
      d.studio = { brief: b, plan, mode };
    });
    setEditing(undefined);
    wait(false);
  }
  function commit() {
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
    update((d) => {
      d.events.unshift(publish(b, p, id));
      (d.runbooks ??= {})[id] = draft.notes ?? "";
      d.focus = id;
      delete d.studio;
    });
    navigate("/organizer?published=" + id);
  }
  return (
    <div className={p ? "studio-wide" : "narrow"}>
      <Head
        title="AI Event Studio"
        sub={kindLabel(b) + " nội bộ · Nội dung tự lưu trên trình duyệt."}
      />
      {!p && !contest && !editing && <Assistant studio disabled={busy} />}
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
            {["Workshop", "Cuộc thi"].map((k) => (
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
              Sửa thời gian và địa điểm
            </button>
          </div>
          {!preview && (
            <PlanKit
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
          {preview ? (
            <div className="panel">
              <Info event={publish(b, p, "preview")} />
            </div>
          ) : (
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
          )}
          <div className="row draft-actions">
            {!preview && (
              <a className="link" href="#noi-dung">
                Sửa nội dung
              </a>
            )}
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
              <button className="btn primary" onClick={commit}>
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
function Stats({ id, refCode }: { id: string; refCode?: Source }) {
  const { s } = useApp(),
    stats = funnel(s.logs, id, refCode);
  return (
    <div className="panel stack">
      <h2>Hành trình tham gia</h2>
      <small>
        Tính từ nhật ký demo · Đăng ký tính theo người từng đăng ký, kể cả khi
        đã hủy. Kích hoạt khi check-in.
      </small>
      <div className="metrics">
        {Object.entries(stats).map(([name, value]) => (
          <div key={name}>
            <strong>{value}</strong>
            <small>{name}</small>
          </div>
        ))}
      </div>
      {!refCode && (
        <>
          <h3>Nguồn giới thiệu</h3>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Nguồn</th>
                  <th>Xem</th>
                  <th>Đăng ký</th>
                  <th>Tham dự</th>
                  <th>Mời</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(sources) as Source[]).map((k) => {
                  const a = funnel(s.logs, id, k);
                  return (
                    <tr key={k}>
                      <td>{sources[k]}</td>
                      <td data-label="Xem">{a["Lượt xem riêng biệt"]}</td>
                      <td data-label="Đăng ký">{a["Đăng ký"]}</td>
                      <td data-label="Tham dự">{a["Tham dự"]}</td>
                      <td data-label="Mời">{a["Lượt mời"]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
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
  const published =
    new URLSearchParams(location.search).get("published") === e.id;
  const regs = s.registrations.filter((r) => r.eventId === e.id);
  return (
    <div className="stack spaced">
      <Head
        title="Không gian BTC"
        sub="Lên kế hoạch, duyệt nội dung và quản lý đăng ký."
      >
        <a className="btn" href="/organizer/new">
          <Plus />
          {s.studio ? "Tiếp tục bản nháp" : "Tạo workshop thủ công"}
        </a>
      </Head>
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
      {published && (
        <p role="status" className="mint">
          Đã công bố {e.kind.toLowerCase()}. Bạn có thể chia sẻ đường dẫn bên
          dưới.{" "}
          <a className="link" href="/organizer">
            Lập kế hoạch mới →
          </a>
        </p>
      )}
      <EventPicker
        event={e}
        select={(id) =>
          update((d) => {
            d.focus = id;
          })
        }
      />
      {s.runbooks && Object.hasOwn(s.runbooks, e.id) && (
        <details className="published-kit">
          <summary>Kế hoạch nội bộ và poster · {e.title}</summary>
          <PlanKit b={e} p={e} notes={s.runbooks[e.id] || undefined} />
        </details>
      )}
      <div className="columns">
        <div className="panel stack">
          <h2>Danh sách đăng ký ({regs.length})</h2>
          {!regs.length && <Empty>Chưa có sinh viên đăng ký.</Empty>}
          {regs.map((r) => (
            <div className="between" key={r.userId}>
              <span>
                {r.userId === student ? "SV01" : "SV mẫu"} · {sources[r.ref]}
              </span>
              {r.attended ? (
                <strong className="mint">Đã check-in</strong>
              ) : (
                <button
                  className="btn primary"
                  onClick={() =>
                    update((d) => {
                      const v = d.registrations.find(
                        (x) => x.userId === r.userId && x.eventId === e.id,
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
                  Check-in demo
                </button>
              )}
            </div>
          ))}
          <a href={e.sourceUrl} className="link">
            Xem chi tiết hoạt động
          </a>
        </div>
        <Share event={e} />
      </div>
      <Stats id={e.id} />
      <Requests team />
      <div className="panel stack">
        <h2>Đề xuất cộng đồng</h2>
        {s.proposals.length ? (
          s.proposals.map((v, i) => <p key={i}>{v}</p>)
        ) : (
          <p>Chưa có đề xuất.</p>
        )}
      </div>
    </div>
  );
}
export function Ambassador() {
  const { s, update } = useApp();
  const [id, set] = useState(s.focus || s.events[0].id),
    e = s.events.find((v) => v.id === id)!;
  return (
    <div className="stack spaced">
      <Head
        title="Đại sứ An"
        sub="Theo dõi chuyển đổi tổng hợp của mã amb01 · Giả lập"
      />
      <EventPicker event={e} select={set} />
      <div className="columns">
        <Share event={e} amb />
        <div className="panel stack">
          <h3>Nhiệm vụ cộng đồng</h3>
          {[
            "Chuẩn bị nội dung giới thiệu",
            "Chia sẻ trong nhóm được phép",
            "Tổng hợp phản hồi sau workshop",
          ].map((t) => (
            <label className="choice" key={t}>
              <input
                type="checkbox"
                checked={s.tasks.includes(id + t)}
                onChange={() => update((d) => toggle(d.tasks, id + t))}
              />
              {t}
            </label>
          ))}
          <p>{e.promo}</p>
        </div>
      </div>
      <Stats id={id} refCode="amb01" />
      <Proposal />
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
              onClick={() =>
                update((d) => {
                  d.events.find((v) => v.id === e.id)!.status =
                    e.status === "hidden" ? "published" : "hidden";
                })
              }
            >
              {e.status === "hidden" ? "Hiện lại" : "Tạm ẩn"}
            </button>
          </div>
        ))}
    </div>
  );
}
