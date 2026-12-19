import { useRef, useState } from "react";
import { ImagePlus, Check, X, Pencil, UsersRound } from "lucide-react";
import {
  campuses,
  goals,
  times,
  profileSchema,
  type Profile,
} from "@/lib/model";
import { CampusPicker } from "./CampusPicker";
import { tracks, trackLabel } from "./Hack";
import { Modal, useApp } from "./ui";
import { teamSkills as skills } from "@/lib/peers";

const palette = [
  "#fa9e79",
  "#7bcdc5",
  "#e8b1ed",
  "#9abaff",
  "#f1c76d",
  "#c1d68f",
  "#fa95ae",
  "#ac9aea",
];
const pixelIds = Array.from({ length: 22 }, (_, i) => "pixel-" + i);

export function Avatar({ id, name }: { id?: string; name?: string }) {
  if (id?.startsWith("data:image/webp;base64,"))
    return (
      <span className="face" style={{ backgroundImage: "url(" + id + ")" }} />
    );
  if (!id || id === "auto")
    return (
      <span className="face initials">
        {(name?.trim() || "Sinh viên")
          .split(/\s+/)
          .slice(-2)
          .map((x) => x[0]?.toUpperCase())
          .join("")}
      </span>
    );
  const i = Number(id.slice(6)) || 0,
    ink = "#252335",
    coat = palette[(i * 3 + 2) % 8];
  return (
    <svg
      className="face"
      aria-hidden="true"
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
    >
      <rect width="24" height="24" fill={palette[i % 8]} />
      <path
        fill="#fff"
        opacity=".23"
        d="M0 19L19 0H23L0 23ZM8 24L24 8V12L12 24Z"
      />
      <path fill={ink} d="M3 24V20H5V18H7V16H17V18H19V20H21V24Z" />
      <path fill={coat} d="M4 24V21H6V19H18V21H20V24Z" />
      <path
        fill={ink}
        d={
          [
            "M4 10V3H7V5H9V7H15V5H17V3H20V10Z",
            "M6 10V3H7V1H10V7H14V1H17V3H18V10Z",
            "M3 10V5H5V3H9V7H15V3H19V5H21V10Z",
            "M5 8V4H8V3H16V4H19V8Z",
          ][i % 4]
        }
      />
      <path fill={ink} d="M3 9H5V7H19V9H21V16H19V18H16V19H8V18H5V16H3Z" />
      <path
        fill={i % 3 === 0 ? "#ffedcf" : i % 3 === 1 ? "#f7f6fa" : coat}
        d="M4 10H6V8H18V10H20V15H18V17H15V18H9V17H6V15H4Z"
      />
      <path
        fill={ink}
        d="M7 11H9V14H7ZM15 11H17V14H15ZM11 14H13V15H11ZM10 15H11V16H10ZM13 15H14V16H13Z"
      />
      <path fill="#f18488" d="M5 14H8V15H5ZM16 14H19V15H16Z" />
      {i % 3 === 0 && (
        <path
          fill={ink}
          d="M5 10H19V13H18V14H14V13H13V11H11V13H10V14H6V13H5Z"
        />
      )}
      {i % 4 === 3 && (
        <path fill="#ffd063" stroke={ink} strokeWidth="1" d="M2 8L12 2L22 8Z" />
      )}
      {i % 3 === 1 && (
        <path fill={ink} d="M7 19H10V20H14V19H17V22H14V21H10V22H7Z" />
      )}
    </svg>
  );
}
async function photo(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw Error();
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const size = Math.min(img.width, img.height);
  canvas
    .getContext("2d")!
    .drawImage(
      img,
      (img.width - size) / 2,
      (img.height - size) / 2,
      size,
      size,
      0,
      0,
      256,
      256,
    );
  img.close();
  return canvas.toDataURL("image/webp", 0.8);
}
function Editor({ safe, close }: { safe: string; close?: () => void }) {
  const { s, update } = useApp(),
    p = s.profile;
  const params = new URLSearchParams(location.search);
  const chosen = tracks.find((t) => t.name === params.get("track"));
  const [name, setName] = useState(p?.nickname ?? "Sinh viên 01"),
    [avatar, pick] = useState(p?.avatar || "pixel-3"),
    [tags, setTags] = useState(
      () =>
        p?.skills
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 8) || [],
    ),
    [err, error] = useState(""),
    [busy, setBusy] = useState(false);
  const quick = !p && safe === "/match";
  const file = useRef<HTMLInputElement>(null);
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const result = profileSchema.safeParse({
      ...Object.fromEntries(form),
      nickname: name,
      avatar,
      skills: tags.join(", "),
      looking: form.has("looking"),
    });
    if (!result.success) {
      error(
        "Kiểm tra tên hiển thị, Telegram dạng @tendemo và GitHub dạng https://github.com/tendemo.",
      );
      return;
    }
    const profile = result.data;
    update((d) => {
      d.profile = profile;
      d.role = "student";
      if (profile.campus !== "other" && !d.joined.includes(profile.campus))
        d.joined.push(profile.campus);
      const idea = chosen?.ideas.find((x) => x[0] === params.get("idea"));
      if (idea && chosen?.name === profile.track)
        d.competition = { ...d.competition, idea: idea[0] };
      else if (p?.track !== profile.track && d.competition)
        delete d.competition.idea;
    });
    if (close) close();
    else location.assign(safe);
  }
  return (
    <form className={quick ? "editor quick-profile" : "editor"} onSubmit={save}>
      <small>
        Hồ sơ demo lưu trên trình duyệt này. Hãy dùng tên và thông tin liên hệ
        giả lập.
      </small>
      <div className={quick ? "stack" : "edit-grid"}>
        <label>
          Tên hiển thị <em>*</em>
          <input
            name="nickname"
            required
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {!quick && (
          <label>
            Telegram
            <input
              name="telegram"
              placeholder="@tendemo"
              maxLength={33}
              defaultValue={p?.telegram}
            />
          </label>
        )}
      </div>
      <CampusPicker
        customName={p?.customSchool || ""}
        initial={
          p?.campus || (safe.startsWith("/campus/") ? safe.split("/")[2] : "")
        }
      />
      <details className="profile-extra" open={!quick || undefined}>
        <summary>Ảnh đại diện và thông tin học tập</summary>
        <div className="stack">
          <fieldset>
            <legend>Ảnh đại diện</legend>
            <input
              type="file"
              hidden
              className="hidden"
              aria-label="Tệp ảnh đại diện"
              accept="image/png,image/jpeg,image/webp"
              ref={file}
              onChange={async (e) => {
                const img = e.target.files?.[0];
                e.target.value = "";
                if (!img) return;
                setBusy(true);
                error("");
                try {
                  pick(await photo(img));
                } catch {
                  error("Chọn ảnh PNG, JPEG hoặc WebP dưới 5 MB.");
                } finally {
                  setBusy(false);
                }
              }}
            />
            <div className="face-grid">
              <button
                className="add-photo"
                disabled={busy}
                type="button"
                onClick={() => file.current?.click()}
                aria-label="Tải ảnh lên"
              >
                {avatar.startsWith("data:") ? (
                  <Avatar id={avatar} />
                ) : (
                  <>
                    <ImagePlus size={18} />
                    Ảnh
                  </>
                )}
              </button>
              {["auto", ...pixelIds].map((v, i) => (
                <button
                  key={v}
                  type="button"
                  disabled={busy}
                  aria-label={i ? "Avatar " + i : "Dùng tên viết tắt"}
                  aria-pressed={avatar === v}
                  onClick={() => pick(v)}
                >
                  <Avatar id={v} name={name} />
                  {avatar === v && <Check size={15} />}
                </button>
              ))}
            </div>
            <small>
              Chọn nhân vật, dùng tên viết tắt hoặc tải ảnh từ máy (tối đa 5
              MB).
            </small>
          </fieldset>
          <div className="edit-grid">
            <label>
              Ngành học
              <input
                maxLength={80}
                name="major"
                defaultValue={p?.major}
                placeholder="Khoa học máy tính"
              />
            </label>
            <label>
              Năm học
              <select name="year" defaultValue={p?.year || ""}>
                <option value="">Chọn năm học</option>
                {[
                  "Năm 1",
                  "Năm 2",
                  "Năm 3",
                  "Năm 4",
                  "Năm 5",
                  "Năm 6",
                  "Sau đại học",
                  "Đã tốt nghiệp",
                ].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Vai trò trong đội
              <input
                maxLength={60}
                name="position"
                defaultValue={p?.position}
                placeholder="VD. Lập trình viên"
              />
            </label>
            <label>
              Lịch rảnh
              <select name="time" defaultValue={p?.time}>
                {times.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </details>
      <fieldset>
        <legend>Kỹ năng · {tags.length}/8</legend>
        <div className="row skill-picker">
          {Array.from(new Set([...skills, ...tags])).map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={tags.includes(x)}
              disabled={tags.length >= 8 && !tags.includes(x)}
              onClick={() =>
                setTags(
                  tags.includes(x) ? tags.filter((t) => t !== x) : [...tags, x],
                )
              }
            >
              {x}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>
          Mục tiêu học tập <em>*</em>
        </legend>
        <div className="row goals">
          {goals.map((g) => (
            <label className="choice" key={g}>
              <input
                type="radio"
                required
                name="goal"
                value={g}
                defaultChecked={(p?.goal || "AI") === g}
              />
              {g}
            </label>
          ))}
        </div>
      </fieldset>
      <details className="profile-extra" open={!quick || undefined}>
        <summary>Hướng thi, ý tưởng và liên hệ</summary>
        <div className="stack">
          {quick && (
            <label>
              Telegram
              <input name="telegram" placeholder="@tendemo" maxLength={33} />
            </label>
          )}
          <label>
            Hướng thi HACK@HUSTLY
            <select name="track" defaultValue={chosen?.name ?? p?.track ?? ""}>
              <option value="">Chưa chọn</option>
              {tracks.map((t, i) => (
                <option key={t.name} value={t.name}>
                  {trackLabel(i)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Giới thiệu bản thân
            <textarea
              name="bio"
              maxLength={380}
              rows={3}
              defaultValue={p?.bio}
              placeholder="Bạn muốn xây gì và có thể đóng góp gì cho đội?"
            />
          </label>
          <label>
            GitHub
            <input
              type="url"
              name="github"
              maxLength={65}
              placeholder="https://github.com/tendemo"
              defaultValue={p?.github}
            />
          </label>
        </div>
      </details>
      <label className="looking check-row">
        <input
          type="checkbox"
          name="looking"
          defaultChecked={p?.looking ?? safe === "/match"}
        />
        Tôi đang tìm đồng đội
      </label>
      <small>
        Chỉ trường, hướng thi, mục tiêu, ngành, kỹ năng cá nhân, kỹ năng đội cần
        và lịch rảnh được dùng để xếp hạng bằng AI. Ảnh, tên, liên hệ và phần
        giới thiệu ở lại trên thiết bị.
      </small>
      {err && (
        <p className="danger" role="alert">
          {err}
        </p>
      )}
      <div className="row edit-actions">
        {close ? (
          <button type="button" className="btn" onClick={close}>
            Hủy
          </button>
        ) : (
          <a
            className="btn"
            href={(safe === "/me" || safe === "/match") && !p ? "/" : safe}
          >
            Hủy
          </a>
        )}
        <button type="submit" disabled={busy} className="btn primary">
          {busy
            ? "Đang xử lý ảnh…"
            : safe.startsWith("/events/")
              ? "Lưu và quay lại đăng ký"
              : "Lưu hồ sơ"}
        </button>
      </div>
    </form>
  );
}
export function Onboarding({ forMatch = false }: { forMatch?: boolean }) {
  const { s, update } = useApp();
  const next = forMatch
    ? "/match"
    : new URLSearchParams(location.search).get("next") || "/me";
  const safe =
    /^\/(events|campus|mentors|teams|me|hack|match)(\/[a-z0-9-]+)?(\?ref=[\w-]+)?$/.test(
      next,
    )
      ? next
      : "/me";
  if (s.role !== "student" && s.profile)
    return (
      <div className="narrow stack">
        <h2>Hồ sơ sinh viên</h2>
        <p>Chuyển sang vai sinh viên để xem và chỉnh sửa hồ sơ demo.</p>
        <button
          className="btn primary"
          onClick={() =>
            update((d) => {
              d.role = "student";
            })
          }
        >
          Chuyển sang sinh viên
        </button>
      </div>
    );
  return (
    <section className="editor-shell">
      <div className="between editor-title">
        <h1>
          {s.profile
            ? "Sửa hồ sơ"
            : safe === "/match"
              ? "Hồ sơ tìm đội"
              : "Tạo hồ sơ sinh viên"}
        </h1>
        <a
          className="icon"
          aria-label="Đóng"
          href={
            (safe === "/me" || safe === "/match") && !s.profile ? "/" : safe
          }
        >
          <X />
        </a>
      </div>
      {!s.profile && safe === "/match" && (
        <p className="quick-intro">
          Chọn trường và mục tiêu. Khi bạn lưu, Hustly sẽ tự gợi ý đồng đội.
        </p>
      )}
      <Editor safe={safe} />
    </section>
  );
}
export function Identity({ p }: { p: Profile }) {
  const [edit, set] = useState(false);
  const name = p.nickname || "Sinh viên 01";
  const percent =
    [p.campus, p.goal, p.time, p.major.trim(), p.skills.trim()].filter(Boolean)
      .length * 20;
  return (
    <>
      <div className="identity">
        <Avatar id={p.avatar} name={name} />
        <div className="stack">
          <div className="eyebrow">Hồ sơ sinh viên · {percent}%</div>
          <h1>{name}</h1>
          <p>
            {[
              p.customSchool || campuses.find((c) => c.id === p.campus)?.name,
              p.major,
              p.year,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="row">
            {p.position && <b>{p.position}</b>}
            <span className="muted">{p.skills || p.goal}</span>
            {p.looking && (
              <span className="mint row">
                <UsersRound size={17} />
                Đang tìm đội
              </span>
            )}
          </div>
          {p.bio && <p>{p.bio}</p>}
          {p.github && /^https:\/\/github\.com\//.test(p.github) && (
            <a
              className="link"
              target="_blank"
              rel="noreferrer"
              href={p.github}
            >
              GitHub ↗
            </a>
          )}
        </div>
        <button className="btn" onClick={() => set(true)}>
          <Pencil /> Sửa hồ sơ
        </button>
      </div>
      {edit && (
        <Modal title="Sửa hồ sơ" close={() => set(false)}>
          <Editor safe="/me" close={() => set(false)} />
        </Modal>
      )}
    </>
  );
}
