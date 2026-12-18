import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Bookmark,
  MapPin,
  Clock,
  Copy,
  Check,
  Globe2,
  ExternalLink,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  type State,
  type Activity,
  type Source,
  log,
  sources,
  clubOf,
  availability,
  hour,
} from "@/lib/model";
import { fragment } from "@/lib/share";
import { Poster } from "./Posters";
// The Next.js app and the standalone preview share ordinary document navigation.
export function navigate(path: string) {
  window.location.assign(path);
}
export type Update = (fn: (s: State) => void) => void;
export const Context = createContext<{
  s: State;
  update: Update;
  role: () => void;
  goStudent: (path?: string) => void;
}>(null!);
export const useApp = () => useContext(Context);
export function toggle(list: string[], id: string) {
  if (list.includes(id)) list.splice(list.indexOf(id), 1);
  else list.push(id);
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <div className="stack">
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" onClick={close} aria-label="Đóng">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Head({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <div className="pagehead between">
      <div>
        <div className="crumb">
          <a href="/">Khám phá</a> / {title}
        </div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
export function Empty({
  children = "Không có kết quả phù hợp. Hãy thử đổi bộ lọc.",
}: {
  children?: ReactNode;
}) {
  return <p className="empty">{children}</p>;
}
export function Select({
  title,
  value,
  values,
  set,
}: {
  title: string;
  value: string;
  values: string[];
  set: (v: string) => void;
}) {
  return (
    <select
      aria-label={title}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      {values.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}
export function Save({ id }: { id: string }) {
  const { s, update } = useApp();
  const saved = s.saved.includes(id);
  return (
    <button
      title={saved ? "Bỏ lưu" : "Lưu hoạt động"}
      aria-label={saved ? "Bỏ lưu" : "Lưu hoạt động"}
      aria-pressed={saved}
      className="icon save"
      onClick={() => update((d) => toggle(d.saved, id))}
    >
      <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Cards({ items }: { items: Activity[] }) {
  const { s } = useApp();
  return !items.length ? (
    <Empty />
  ) : (
    <div className="cards">
      {items.map((e) => {
        const ext = e.origin === "external",
          status = availability(e, s);
        return (
          <article key={e.id} className="card event-card">
            <div className="cover">
              <Poster art={e.art} />
              {!ext && (
                <div className="date">
                  <strong>{e.start.slice(8, 10)}</strong>THG{" "}
                  {e.start.slice(5, 7)}
                </div>
              )}
              <Save id={e.id} />
            </div>
            <div className="card-body">
              <div className="meta">
                {e.kind}
                <span>·</span>
                {ext
                  ? "Trang ngoài"
                  : status !== "Đang mở"
                    ? status
                    : e.price
                      ? e.price.toLocaleString("vi-VN") + " đ"
                      : "Miễn phí"}
              </div>
              <h3>
                <a href={"/events/" + e.id}>{e.title}</a>
              </h3>
              <div className="row muted">
                {ext ? (
                  <>
                    <ExternalLink size={16} />
                    Kaggle
                  </>
                ) : (
                  <>
                    <Clock size={16} />
                    {hour(e.startAt)} – {hour(e.endAt)} <span>·</span>
                    {e.format === "Trực tuyến" ? (
                      <>
                        <Globe2 size={16} />
                        Online
                      </>
                    ) : (
                      <>
                        <MapPin size={16} />
                        {clubOf(e).campus.city}
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
export function Share({
  event,
  friend = false,
  amb = false,
}: {
  event: Activity;
  friend?: boolean;
  amb?: boolean;
}) {
  const { update } = useApp();
  const [ref, set] = useState<Source>(friend ? "friend" : "amb01");
  const [feedback, info] = useState("");
  const base = location.origin + "/events/" + event.id + "?ref=" + ref;
  const link = base + fragment(event),
    qr = link.length > 2600 ? base : link;
  const [large, zoom] = useState(false);
  const code = (
    <QRCodeSVG
      value={qr}
      size={760}
      marginSize={4}
      level="L"
      title="Mã QR giới thiệu"
    />
  );
  if (event.status === "hidden")
    return (
      <Empty>Hoạt động đang ẩn. Admin có thể mở lại trước khi chia sẻ.</Empty>
    );
  const track = () => {
    if (friend) update((d) => log(d, event.id, "share", ref));
  };
  return (
    <div className="panel stack">
      <h3>{friend ? "Mời bạn cùng tham gia" : "Chia sẻ hoạt động"}</h3>
      {!friend && (
        <label>
          Nguồn giới thiệu
          <select
            value={ref}
            onChange={(e) => {
              set(e.target.value as Source);
              info("");
            }}
          >
            {(amb ? ["amb01"] : (["amb01", "amb02", "club"] as Source[])).map(
              (key) => (
                <option key={key} value={key}>
                  {sources[key as Source]}
                </option>
              ),
            )}
          </select>
        </label>
      )}
      <div className="row share">
        <button
          className="qr-thumb"
          aria-label="Phóng to mã QR"
          onClick={() => zoom(true)}
        >
          {code}
        </button>
        {large && (
          <Modal title="Mã QR giới thiệu" close={() => zoom(false)}>
            {code}
            <p>Quét để mở trang hoạt động. Mã nguồn · {ref}</p>
          </Modal>
        )}
        <div className="stack grow">
          <input
            aria-label="Liên kết giới thiệu"
            readOnly
            value={link}
            onFocus={(e) => e.target.select()}
          />
          <div className="row">
            <button
              className="btn"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  track();
                  info("Đã sao chép");
                } catch {
                  info("Chọn liên kết và sao chép thủ công.");
                }
              }}
            >
              {feedback === "Đã sao chép" ? <Check /> : <Copy />} Sao chép
            </button>
            <a className="link" href={link} onClick={track}>
              Mở trang công khai
            </a>
          </div>
          <small role="status">{feedback}</small>
        </div>
      </div>
      <small>
        {qr !== link
          ? "Nội dung dài. Dùng Sao chép để mở trên thiết bị khác. "
          : ""}
        Nhấn mã QR để phóng to. Vé và báo cáo chỉ đồng bộ trong cùng trình
        duyệt.
      </small>
    </div>
  );
}
