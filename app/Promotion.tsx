import { useEffect, useState, useRef } from "react";
import { ArrowRight, Copy, RefreshCw } from "lucide-react";
import {
  type Activity,
  type Brief,
  type Plan,
  dateText,
  hour,
  availability,
} from "@/lib/model";
import { fragment, fromLink } from "@/lib/share";
import {
  channels,
  request,
  link,
  caption,
  hit,
  viaSchema,
  type Key,
  type Shared,
  type Channel,
  type Payload,
  type Attribution,
} from "@/lib/promotion";
import { type Invitation, workspace, money } from "@/lib/resources";
import { useApp, Head, Empty } from "./ui";
import { Planner, EventArtwork } from "./EventKit";
export function Trial({ source }: { source?: Attribution }) {
  return (
    <div className="workbench stack">
      <Head
        title="Tạo sự kiện miễn phí"
        sub="Nhập ý tưởng để nhận kế hoạch, dự toán và poster. Không cần tài khoản."
      />
      <Planner source={source} />
    </div>
  );
}
export function OrganizeLink({ id }: { id: string }) {
  const { s } = useApp();
  const source = s.arrivals?.[id];
  return (
    <div className="event-credit">
      <small>Organized with Hustly Campus</small>
      <a
        className="link"
        href={
          source
            ? "/p/" + source.code + "?via=" + source.via + "&trial=1"
            : "/try"
        }
      >
        Tổ chức sự kiện của bạn <ArrowRight size={16} />
      </a>
    </div>
  );
}
function CopyText({ text, label }: { text: string; label: string }) {
  const [status, set] = useState("");
  return (
    <div className="row">
      <button
        className="btn"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            set("Đã sao chép");
          } catch {
            set("Hãy chọn và sao chép nội dung phía trên.");
          }
        }}
      >
        <Copy />
        {label}
      </button>
      <small role="status">{status}</small>
    </div>
  );
}
export function Promotion({ event: e }: { event: Activity }) {
  const { s, update } = useApp();
  const [target, choose] = useState<"event" | "trial">("event"),
    [via, setVia] = useState<Channel>("school");
  const storeKey = target === "event" ? e.id : "trial",
    key = s.campaigns?.[storeKey];
  const [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [summary, show] = useState<Shared>();
  const [view, select] = useState("Bài đăng");
  const url = key ? link(key, via) : "";
  async function create() {
    wait(true);
    fail("");
    try {
      const data: Payload =
        target === "event"
          ? { type: "event", eventId: e.id, fragment: fragment(e, true) }
          : { type: "trial" };
      const result: Key = await request({ action: "create", data });
      update((d) => {
        (d.campaigns ??= {})[storeKey] = result;
      });
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function refresh() {
    if (!key) return;
    fail("");
    wait(true);
    try {
      show(await request({ action: "get", ...key }));
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  async function revoke() {
    if (
      !key ||
      !confirm(
        "Ngừng liên kết và QR này trên tất cả kênh? Số liệu của liên kết cũng sẽ được xóa.",
      )
    )
      return;
    wait(true);
    try {
      await request({ action: "revoke", ...key });
    } catch (e) {
      if (!(e as Error).message.includes("hết hạn")) {
        fail("Chưa thể ngừng liên kết.");
        wait(false);
        return;
      }
    }
    update((d) => {
      delete d.campaigns![storeKey];
    });
    show(undefined);
    fail("");
    wait(false);
  }
  if (e.status === "hidden") return null;
  const text = caption(via, target === "event" ? e : undefined) + "\n" + url;
  return (
    <section className="stack panel campaign">
      <div className="between">
        <h2>Chia sẻ theo kênh</h2>
        <select
          aria-label="Mục tiêu quảng bá"
          disabled={busy}
          value={target}
          onChange={(ev) => {
            choose(ev.target.value as typeof target);
            show(undefined);
            select("Bài đăng");
            fail("");
          }}
        >
          <option value="event">Mời sinh viên đăng ký</option>
          <option value="trial">Mời CLB dùng thử miễn phí</option>
        </select>
      </div>
      {!key ? (
        <>
          <p>
            {target === "event"
              ? "Tạo bài đăng và poster có QR mở trang đăng ký. Chỉ thông tin công khai của sự kiện được chia sẻ."
              : "Tạo đường dẫn đến công cụ lập kế hoạch miễn phí để chia sẻ cho CLB khác."}
          </p>
          <button
            className="btn primary self-start"
            disabled={busy}
            onClick={create}
          >
            {busy ? "Đang tạo…" : "Tạo liên kết theo dõi"}
          </button>
        </>
      ) : (
        <>
          <div className="task-nav small-tabs">
            {[
              "Bài đăng",
              ...(target === "event" ? ["Poster QR"] : []),
              "Hiệu quả",
            ].map((t) => (
              <button
                disabled={busy}
                key={t}
                aria-pressed={t === view}
                onClick={() => {
                  select(t);
                  if (t === "Hiệu quả") refresh();
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {view === "Bài đăng" ? (
            <>
              <label>
                Kênh chia sẻ
                <select
                  value={via}
                  onChange={(v) => setVia(v.target.value as Channel)}
                >
                  {Object.entries(channels)
                    .filter(([k]) => k !== "poster")
                    .map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                </select>
              </label>
              <textarea
                aria-label="Bài đăng mẫu"
                readOnly
                rows={5}
                value={text}
              />
              <div className="row">
                <CopyText key={url} text={text} label="Sao chép bài đăng" />
                <a className="link" href={url} target="_blank" rel="noreferrer">
                  Mở thử liên kết ↗
                </a>
              </div>
            </>
          ) : view === "Poster QR" ? (
            <div className="campaign-art">
              <EventArtwork b={e} p={e} qrUrl={link(key, "poster")} />
            </div>
          ) : (
            <>
              <div className="between">
                <p>Mỗi trình duyệt được tính một lần cho từng bước và kênh.</p>
                <button
                  className="plain link"
                  disabled={busy}
                  onClick={refresh}
                >
                  <RefreshCw size={16} /> Làm mới
                </button>
              </div>
              {busy ? (
                <p role="status">Đang tổng hợp…</p>
              ) : summary?.metrics && Object.keys(summary.metrics).length ? (
                <div className="tablewrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Kênh</th>
                        <th>Mở</th>
                        {target === "event" && <th>Đăng ký</th>}
                        <th>Dùng thử</th>
                        <th>Tạo kế hoạch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(summary.metrics).map(([name, row]) => (
                        <tr key={name}>
                          <td>{channels[name as Channel]}</td>
                          <td data-label="Mở">{row.open}</td>
                          {target === "event" && (
                            <td data-label="Đăng ký">{row.register}</td>
                          )}
                          <td data-label="Dùng thử">{row.trial}</td>
                          <td data-label="Tạo kế hoạch">{row.plan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>Chưa có lượt mở được ghi nhận.</p>
              )}
              <button className="plain danger self-start" onClick={revoke}>
                Ngừng liên kết
              </button>
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <small>
        Link demo có hiệu lực tối đa 7 ngày, đến khi máy chủ khởi động lại hoặc
        bạn thu hồi. Địa chỉ localhost chỉ mở trên máy này.
      </small>
    </section>
  );
}
export function PublicLink({ code }: { code: string }) {
  const { s, update } = useApp();
  const [shared, set] = useState<Shared>(),
    [error, fail] = useState("");
  const once = useRef(false);
  const params = new URLSearchParams(location.search);
  const via = viaSchema.safeParse(params.get("via")).data ?? "campus";
  const trial = params.get("trial") === "1";
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    request({ action: "get", code })
      .then((result: Shared) => {
        const source = { code, via };
        const data = result.data;
        if (data.type !== "sponsor") {
          if (!trial) hit(source, s.session, "open");
          if (data.type === "event" && !trial) {
            const event = fromLink(data.eventId, data.fragment);
            if (!event) throw Error("Không đọc được thông tin sự kiện.");
            update((d) => {
              (d.arrivals ??= {})[event.id] = source;
            });
            location.replace(
              "/events/" + event.id + "?ref=club" + data.fragment,
            );
            return;
          }
          hit(source, s.session, "trial");
        }
        set(result);
      })
      .catch((e) => fail(e.message));
  }, [code, via, trial, s.session, update]);
  if (error)
    return (
      <Empty>
        {error}{" "}
        <a className="link" href="/events">
          Xem sự kiện khác
        </a>
      </Empty>
    );
  if (!shared) return <p role="status">Đang mở liên kết…</p>;
  if (shared.data.type !== "sponsor") return <Trial source={{ code, via }} />;
  return <SponsorPage record={shared} code={code} />;
}
function SponsorPage({ record, code }: { record: Shared; code: string }) {
  const { update } = useApp();
  const [decision, set] = useState(record.decision),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const data = record.data;
  if (data.type !== "sponsor") return null;
  async function answer(yes: boolean) {
    wait(true);
    try {
      const r = await request({
        action: "reply",
        code,
        answer: yes ? "yes" : "no",
      });
      set(r.decision);
      update((d) => {
        for (const net of [
          d.studio?.network,
          ...Object.values(d.partnerships ?? {}),
        ]) {
          const item = net?.invites.find((x) => x.publicLink?.code === code);
          if (item && item.status === "Đang chờ") {
            item.status = r.decision === "yes" ? "Đã chấp nhận" : "Đã từ chối";
            if (net === d.studio?.network && d.studio)
              d.studio.approved = false;
          }
        }
      });
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="narrow stack">
      <span className="eyebrow">Hồ sơ tài trợ · Demo</span>
      <h1>{data.title}</h1>
      <p>{data.summary}</p>
      <div className="panel stack">
        <strong>
          {data.kind} · {hour(data.start)} ngày {dateText(data.start)}
        </strong>
        <p>{data.location}</p>
        <p>
          {data.audience} · Dự kiến {data.capacity} người
        </p>
      </div>
      <section className="panel stack">
        <h2>Đề xuất cho {data.name}</h2>
        <strong className="mint">
          {data.amount ? money(data.amount) : "Gói hiện vật"}
        </strong>
        <p>{data.terms}</p>
        <small>
          Phản hồi mô phỏng, không tạo nghĩa vụ tài chính. Bất kỳ ai có đường
          dẫn đều có thể phản hồi một lần.
        </small>
        {decision ? (
          <strong role="status">
            {decision === "yes" ? "Đã đồng ý hợp tác" : "Đã từ chối hợp tác"}
          </strong>
        ) : (
          <div className="row">
            <button
              disabled={busy}
              className="btn primary"
              onClick={() => answer(true)}
            >
              Đồng ý hợp tác
            </button>
            <button
              className="btn"
              disabled={busy}
              onClick={() => answer(false)}
            >
              Từ chối
            </button>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
      <a className="link" href="/funding">
        Khám phá sự kiện khác cần tài trợ →
      </a>
    </div>
  );
}
export function SponsorShare({
  item,
  id,
  b,
  p,
}: {
  item: Invitation;
  id?: string;
  b: Brief;
  p: Plan;
}) {
  const { update } = useApp();
  const [busy, wait] = useState(false),
    [msg, notify] = useState("");
  const key = item.publicLink;
  const url = key ? location.origin + "/p/" + key.code : "";
  async function run(action: "create" | "get" | "revoke") {
    wait(true);
    notify("");
    try {
      const data: Payload = {
        type: "sponsor",
        title: p.title,
        kind: b.eventType ?? "Workshop",
        start: b.start + ":00+07:00",
        summary: p.summary,
        audience: b.audience,
        capacity: b.capacity,
        location: b.location,
        name: item.name,
        terms: item.deliverable,
        amount: item.amount,
      };
      const r =
        action === "create"
          ? await request({ action, data })
          : key
            ? await request({ action, ...key })
            : null;
      if (!r) return;
      update((d) => {
        const x = workspace(d, id)?.invites.find((v) => v.id === item.id);
        if (!x) return;
        if (action === "create") x.publicLink = r;
        else if (action === "revoke") delete x.publicLink;
        else if (r.decision && x.status === "Đang chờ") {
          x.status = r.decision === "yes" ? "Đã chấp nhận" : "Đã từ chối";
          if (!id && d.studio) d.studio.approved = false;
        }
      });
      if (action === "get")
        notify(r.decision ? "Đã cập nhật phản hồi." : "Chưa có phản hồi.");
    } catch (e) {
      const message = (e as Error).message;
      notify(message);
      if (message.includes("hết hạn"))
        update((d) => {
          const x = workspace(d, id)?.invites.find((v) => v.id === item.id);
          if (x) delete x.publicLink;
        });
    } finally {
      wait(false);
    }
  }
  return (
    <details className="fold">
      <summary>Hồ sơ tài trợ riêng</summary>
      <div className="stack">
        <small>
          Chỉ chia sẻ mô tả, lịch, đối tượng, quy mô và gói của đối tác này.
          Người giữ link có thể phản hồi. Dùng dữ liệu giả lập.
        </small>
        {!key ? (
          <button
            className="btn self-start"
            disabled={busy}
            onClick={() => run("create")}
          >
            Tạo link hồ sơ tài trợ
          </button>
        ) : (
          <>
            <input
              aria-label="Link hồ sơ tài trợ"
              value={url}
              readOnly
              onFocus={(e) => e.target.select()}
            />
            <div className="row">
              <CopyText text={url} label="Sao chép hồ sơ" />
              <a href={url} target="_blank" rel="noreferrer" className="link">
                Xem hồ sơ ↗
              </a>
              <button
                className="btn"
                disabled={busy}
                onClick={() => run("get")}
              >
                Cập nhật phản hồi
              </button>
              <button
                className="plain danger"
                disabled={busy}
                onClick={() => run("revoke")}
              >
                Thu hồi
              </button>
            </div>
          </>
        )}
        {msg && <small role="status">{msg}</small>}
      </div>
    </details>
  );
}
export function Funding() {
  const { s, update } = useApp();
  const [open, show] = useState(""),
    [sent, save] = useState("");
  return (
    <div className="workbench stack">
      <Head
        title="Cơ hội tài trợ"
        sub="Các sự kiện minh họa đang tìm đơn vị hỗ trợ. Đề xuất của bạn sẽ được chuyển đến BTC trong phiên demo."
      />
      {s.events
        .filter(
          (e) => /^hd-[0-5]$/.test(e.id) && availability(e, s) === "Đang mở",
        )
        .slice(0, 4)
        .map((e) => (
          <div className="panel between" key={e.id}>
            <div>
              <small>
                {e.kind} · {dateText(e.startAt)} · {e.capacity} người
              </small>
              <h3>{e.title}</h3>
              <p>
                {e.kind === "Hackathon"
                  ? "Tìm đơn vị hỗ trợ giải thưởng và cố vấn."
                  : "Tìm đơn vị hỗ trợ học liệu và diễn giả."}
              </p>
            </div>
            <button
              className="btn"
              onClick={() => show(open === e.id ? "" : e.id)}
            >
              Đề xuất tài trợ
            </button>
            {open === e.id && (
              <form
                className="stack grow"
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const v = String(
                    new FormData(ev.currentTarget).get("offer"),
                  ).trim();
                  if (!v) return;
                  update((d) =>
                    d.proposals.push("Đối tác · " + e.title + " · " + v),
                  );
                  save(e.id);
                  show("");
                }}
              >
                <label>
                  Hình thức hỗ trợ (giả lập)
                  <textarea
                    name="offer"
                    required
                    maxLength={300}
                    placeholder="Ví dụ, tặng 50 tài khoản học tập"
                  />
                </label>
                <button className="btn primary">Gửi đến BTC demo</button>
              </form>
            )}
            {sent === e.id && (
              <p role="status">Đã lưu vào Đề xuất cộng đồng của BTC.</p>
            )}
          </div>
        ))}
      <a href="/connect" className="link">
        Đề xuất một chương trình mới →
      </a>
    </div>
  );
}
