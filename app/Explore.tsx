import { MatchLink } from "./Match";
import { CampusPosts } from "./Outreach";
import { acceptedClubs } from "@/lib/outreach";
import { useState } from "react";
import { Assistant } from "./Assistant";
import {
  MapPin,
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Handshake,
  Landmark,
  BadgeCheck,
  UsersRound,
  CalendarDays,
  Plus,
  Minus,
} from "lucide-react";
import {
  campusId,
  campuses,
  clubs,
  mentors,
  teams,
  goals,
  has,
  clubOf,
  availability,
  isContest,
  log,
  type Activity,
} from "@/lib/model";
import {
  navigate,
  useApp,
  Cards,
  Select,
  Empty,
  Head,
  toggle,
  Modal,
} from "./ui";
import { CompetitionBanner } from "./Hack";
import { CampusPoster, HatDivider } from "./Art";
import { findCampuses, locations, matchesField } from "../lib/directory";
const cities = ["Tất cả khu vực", ...locations];
const question = [
  [
    "Mình chưa từng thi hackathon, có thể tham gia không?",
    "Có. Chọn workshop nhập môn để làm quen, thử một bài tập nhỏ rồi tìm đồng đội theo kỹ năng bạn muốn học.",
  ],
  [
    "Tham gia Campus có mất phí không?",
    "Tìm trường, tham gia campus và đăng ký workshop miễn phí đều không mất phí. Hoạt động có phí được ghi riêng.",
  ],
  [
    "Mình có thể đăng ký khi chưa có đội không?",
    "Bạn có thể đăng ký cá nhân. Mở Tìm đội để nhận gợi ý đồng đội dựa trên hồ sơ.",
  ],
  [
    "Làm sao để CLB tổ chức workshop?",
    "Chọn Tổ chức cùng Hustly, mở Studio, nhập yêu cầu rồi xem và duyệt bản nháp trước khi công bố.",
  ],
];
function SearchBar() {
  const [city, set] = useState(cities[0]);
  return (
    <form className="searchbar" action="/campus">
      <label className="row">
        <Search />
        <input
          name="q"
          aria-label="Tìm campus"
          placeholder="Tìm trường, ngành học hoặc sở thích..."
        />
      </label>
      <div className="city">
        <MapPin size={20} />
        <Select title="Khu vực" values={cities} value={city} set={set} />
        <input name="city" type="hidden" value={city} />
      </div>
      <button className="btn primary">Tìm kiếm</button>
    </form>
  );
}
function SectionTitle({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="between sec-title">
      <h2>{title}</h2>
      <div className="row">
        {href && (
          <a className="link" href={href}>
            Xem tất cả
          </a>
        )}
        {children}
      </div>
    </div>
  );
}
export function Landing() {
  const { s, update } = useApp();
  const [pos, set] = useState(0);
  const [ask, talk] = useState(false);
  const events = s.events
    .filter((e) => availability(e, s) === "Đang mở")
    .sort((a, b) => a.startAt.localeCompare(b.startAt));
  const size = events.length;
  return (
    <div className="landing">
      <div className="hero-stage">
        <section className="wrap hero">
          <div className="hero-text">
            <div className="eyebrow">
              <GraduationCap size={21} />
              Mạng lưới sinh viên Việt Nam
            </div>
            <h1>
              Từ giảng đường,
              <br />
              <span>vươn ra thế giới.</span>
            </h1>
            <p>
              Tìm workshop, cuộc thi và đồng đội. Nếu bạn phụ trách CLB, hãy thử
              lập kế hoạch sự kiện miễn phí bằng AI.
            </p>
            <div className="row actions">
              <a className="btn primary" href="/events">
                <CalendarDays />
                Tìm sự kiện
              </a>
              <button
                className="btn"
                onClick={() => {
                  update((d) => {
                    d.role = "org";
                  });
                  navigate("/organizer");
                }}
              >
                <Handshake />
                Tổ chức cùng Hustly
              </button>
            </div>
            <button className="plain link open-ai" onClick={() => talk(true)}>
              <Sparkles size={17} /> Hỏi Hustly AI
            </button>
            {ask && (
              <Modal close={() => talk(false)} title="Trợ lý Hustly Campus">
                <Assistant />
              </Modal>
            )}
          </div>
          <CampusPoster />
        </section>
      </div>
      <div className="wrap page-feed">
        <section className="upcoming">
          <SectionTitle title="Sắp diễn ra" href="/events">
            {size > 1 && (
              <div className="row carousel">
                <button
                  aria-label="Hoạt động trước"
                  className="icon"
                  onClick={() => set((pos + size - 1) % size)}
                >
                  <ChevronLeft />
                </button>
                <button
                  aria-label="Hoạt động sau"
                  className="icon"
                  onClick={() => set((pos + 1) % size)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </SectionTitle>
          <Cards
            items={[...events.slice(pos), ...events.slice(0, pos)].slice(0, 3)}
          />
        </section>
        <HatDivider />
        <section className="featured-campuses">
          <SectionTitle title="Campus nổi bật" href="/campus" />
          <SearchBar />
          <Schools items={campuses.slice(0, 3)} />
        </section>
        <CompetitionBanner />
        <section>
          <SectionTitle title="Gặp gỡ mentor" href="/mentors" />
          <People items={mentors} compact />
        </section>

        <section className="faq">
          <h2>Câu hỏi thường gặp</h2>
          <div>
            {question.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus />
                  <Minus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
function Verified({ yes }: { yes: boolean }) {
  return (
    <small className="row">
      {yes && <BadgeCheck size={16} />}
      {yes ? "Đã xác minh" : "Chưa xác minh"} · Giả lập
    </small>
  );
}
function Schools({ items }: { items: typeof campuses }) {
  return !items.length ? (
    <Empty>
      Không tìm thấy cơ sở phù hợp. Thử tên ngắn hơn hoặc bỏ bớt bộ lọc.
    </Empty>
  ) : (
    <div className="cards schools">
      {items.map((c) => (
        <a
          key={c.id}
          className="panel stack school-card"
          href={"/campus/" + c.id}
        >
          <div className="between">
            <span className="row mint">
              <Landmark size={21} />
              {c.code ||
                c.aliases.split(" ").filter((v) => /^[A-Z]{2,}$/.test(v))[0] ||
                c.type}
            </span>
            <span>{c.city}</span>
          </div>
          <h3>{c.name}</h3>
          {c.fields && <p>{c.fields}</p>}
          <small className="row mt-auto">{c.type} · Xem chi tiết</small>
        </a>
      ))}
    </div>
  );
}
export function Campus() {
  const params = new URLSearchParams(location.search);
  const [q, setQ] = useState(params.get("q") || ""),
    [city, setCity] = useState(params.get("city") || cities[0]),
    [type, setType] = useState("Tất cả loại hình"),
    [field, setField] = useState("Tất cả lĩnh vực"),
    [limit, more] = useState(12);
  const found = findCampuses(q).filter(
    (c) =>
      (city === cities[0] || city === c.city) &&
      (type === "Tất cả loại hình" || c.type === type) &&
      (field === "Tất cả lĩnh vực" || matchesField(c, field)),
  );
  const change = (set: (v: string) => void) => (value: string) => {
    more(12);
    set(value);
  };
  return (
    <>
      <Head
        title="Khám phá campus"
        sub="Tìm đại học, học viện và phân hiệu tại Việt Nam theo tên, mã hoặc địa phương."
      />
      <div className="filters campus-filters">
        <input
          type="search"
          aria-label="Từ khóa"
          placeholder="Tên trường, mã hoặc tên viết tắt…"
          value={q}
          onChange={(e) => change(setQ)(e.target.value)}
        />
        <Select
          title="Tỉnh, thành phố"
          value={city}
          set={change(setCity)}
          values={cities}
        />
        <Select
          title="Loại hình"
          value={type}
          set={change(setType)}
          values={[
            "Tất cả loại hình",
            "Đại học",
            "Học viện",
            "Phân hiệu / Cơ sở",
            "Viện",
          ]}
        />
        <Select
          title="Lĩnh vực"
          value={field}
          set={change(setField)}
          values={[
            "Tất cả lĩnh vực",
            "Công nghệ",
            "Kinh tế",
            "Kỹ thuật",
            "Kinh doanh",
            "Sư phạm",
            "Y",
            "Dược",
            "Luật",
            "Tài chính",
            "Ngoại ngữ",
            "Nông nghiệp",
            "Xây dựng",
            "Nghệ thuật",
            "Môi trường",
            "AI",
            "Thiết kế",
          ]}
        />
      </div>
      <div className="between directory-summary">
        <strong aria-live="polite">{found.length} cơ sở</strong>
        <a href="/campus" className="link">
          Xóa bộ lọc
        </a>
      </div>
      <Schools items={found.slice(0, limit)} />
      {found.length > limit && (
        <button className="btn more-schools" onClick={() => more(limit + 24)}>
          Xem thêm {Math.min(24, found.length - limit)} cơ sở
        </button>
      )}
      <p className="catalog-note">
        Danh mục tham khảo, có cả trường thành viên và phân hiệu. Bộ lọc lĩnh
        vực dựa trên tên trường và chủ đề demo. Các hoạt động là giả lập, không
        thể hiện quan hệ hợp tác với trường.{" "}
        <a
          className="link"
          href="https://huongnghiep.hocmai.vn/ma-truong"
          target="_blank"
          rel="noopener noreferrer"
        >
          Tra cứu mã trường
        </a>
      </p>
    </>
  );
}
export function Hub({ id: routeId }: { id: string }) {
  const id = campusId(routeId);
  const { s, update, goStudent } = useApp(),
    c = campuses.find((c) => c.id === id);
  const [tab, set] = useState("Tổng quan"),
    [club, choose] = useState("");
  if (!c)
    return (
      <Empty>
        Không tìm thấy campus. <a href="/campus">Xem danh sách</a>
      </Empty>
    );
  const all = tab === "Tổng quan",
    items = s.events.filter(
      (e) =>
        e.status === "published" &&
        clubOf(e).campus.id === id &&
        e.origin === "internal",
    );
  return (
    <>
      <Head
        title={c.name}
        sub={[c.city, c.code, c.fields].filter(Boolean).join(" · ")}
      >
        <button
          className="btn primary"
          onClick={() =>
            s.role !== "student" || !s.profile
              ? goStudent()
              : update((d) => toggle(d.joined, id))
          }
        >
          {s.joined.includes(id) ? "Rời campus" : "Tham gia campus"}
        </button>
      </Head>
      <div className="stack">
        {c.website && (
          <a
            className="link self-start"
            href={c.website}
            rel="noopener noreferrer"
            target="_blank"
          >
            Website chính thức của trường
          </a>
        )}
        <small>
          Campus cộng đồng chưa được trường xác minh. CLB, mentor và hoạt động
          trên Hustly Campus là dữ liệu giả lập.
        </small>
      </div>
      <div className="filters tabs">
        {["Tổng quan", "CLB", "Workshop", "Mentor", "Dự án"].map((t) => (
          <button
            className={"btn " + (tab === t ? "selected" : "")}
            key={t}
            onClick={() => {
              set(t);
              choose("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="stack spaced">
        {(all || tab === "CLB" || tab === "Workshop") && (
          <CampusPosts schools={[id]} />
        )}
        {(all || tab === "CLB") && (
          <>
            <h2>Câu lạc bộ</h2>
            {!clubs.some((v) => v.campus.id === id) && (
              <Empty>
                Chưa có CLB trong bản demo.{" "}
                <a href="/partners" className="link">
                  Đề xuất hoạt động tại trường
                </a>
              </Empty>
            )}
            <div className="cards">
              {clubs
                .filter((v) => v.campus.id === id)
                .map((v) => (
                  <button
                    key={v.id}
                    className="panel stack text-left"
                    onClick={() => choose(v.id)}
                  >
                    <h3>{v.name}</h3>
                    <Verified yes={v.verified || s.confirmed.includes(v.id)} />
                    Xem giới thiệu
                  </button>
                ))}
            </div>
          </>
        )}
        {(all || tab === "Workshop") && (
          <>
            <h2>Hoạt động tại trường</h2>
            {items.length ? (
              <Cards items={items} />
            ) : (
              <Empty>
                Chưa có hoạt động tại trường.{" "}
                <a className="link" href="/events">
                  Tìm workshop liên trường
                </a>
              </Empty>
            )}
          </>
        )}
        {(all || tab === "Mentor") && (
          <>
            <h2>Mentor</h2>
            {mentors.some((m) => m.campus.id === id) ? (
              <People items={mentors.filter((m) => m.campus.id === id)} />
            ) : (
              <Empty>
                Chưa có mentor tại trường.{" "}
                <a className="link" href="/mentors">
                  Xem danh sách mentor
                </a>
              </Empty>
            )}
          </>
        )}
        {(all || tab === "Dự án") && (
          <>
            <h2>Dự án</h2>
            <TeamList items={teams.filter((t) => t.campus.id === id)} />
          </>
        )}
      </div>
      {club && (
        <Modal
          title={clubs.find((v) => v.id === club)!.name}
          close={() => choose("")}
        >
          <p>
            Cộng đồng sinh viên tại {c.name} cùng học, tổ chức thực hành và tìm
            bạn làm dự án.
          </p>
          {s.events
            .filter(
              (e) =>
                availability(e, s) === "Đang mở" &&
                acceptedClubs(s, e.id).some((c) => c.id === club),
            )
            .map((e) => (
              <a
                className="link"
                key={e.id}
                href={e.sourceUrl + "?ref=" + club}
              >
                CLB giới thiệu · {e.title}
              </a>
            ))}
          {items
            .filter((e) => e.organizerId === club)
            .map((e) => (
              <a className="link" key={e.id} href={"/events/" + e.id}>
                {e.title}
              </a>
            ))}
        </Modal>
      )}
    </>
  );
}
export function Competitions() {
  const { s } = useApp();
  const [query, search] = useState("");
  const [status, filter] = useState("Mọi trạng thái");
  const q = query.trim();
  const matches = (value: string) =>
    status === "Mọi trạng thái" || status === value;
  const showHack =
    matches("Đã đóng") &&
    has("HACK@HUSTLY 2026 HustlySpace Hackathon Enhance Expand Pivot", q);
  const contests = s.events.filter(
    (e) =>
      e.status === "published" &&
      isContest(e.kind) &&
      matches(availability(e, s)) &&
      has(
        [
          e.title,
          e.kind,
          e.goal,
          clubOf(e).campus.name,
          clubOf(e).campus.code,
        ].join(" "),
        q,
      ),
  );
  const local = contests
    .filter((e) => e.origin === "internal")
    .sort(
      (a, b) =>
        Number(availability(b, s) === "Đang mở") -
          Number(availability(a, s) === "Đang mở") ||
        Date.parse(a.startAt) - Date.parse(b.startAt),
    );
  const external = contests.filter((e) => e.origin === "external");
  return (
    <div className="contest-list">
      <Head title="Cuộc thi" />
      <div className="filters">
        <input
          type="search"
          aria-label="Tìm cuộc thi"
          placeholder="Tên cuộc thi, chủ đề hoặc trường…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <Select
          title="Trạng thái"
          value={status}
          set={filter}
          values={[
            "Mọi trạng thái",
            "Đang mở",
            "Hết chỗ",
            "Đã đóng",
            "Trang ngoài",
          ]}
        />
      </div>
      {local.length > 0 && (
        <section>
          <h2>
            Trên Campus <small>Giả lập</small>
          </h2>
          <Cards items={local} />
        </section>
      )}
      {showHack && (
        <section>
          <h2>Trên HustlySpace</h2>
          <CompetitionBanner />
        </section>
      )}
      {external.length > 0 && (
        <section>
          <h2>Nguồn ngoài</h2>
          {external.map((e) => (
            <a
              key={e.id}
              className="hack-banner between"
              href={"/events/" + e.id}
            >
              <strong>{e.title}</strong>
              <span className="link">Xem thông tin →</span>
            </a>
          ))}
        </section>
      )}
      {!showHack && !contests.length && (
        <Empty>
          Không tìm thấy cuộc thi phù hợp.{" "}
          <button
            className="plain link"
            onClick={() => {
              search("");
              filter("Mọi trạng thái");
            }}
          >
            Xóa bộ lọc
          </button>
        </Empty>
      )}
    </div>
  );
}
export function Events() {
  const { s } = useApp();
  const [q, search] = useState(""),
    [kind, k] = useState("Tất cả loại"),
    [format, f] = useState("Hình thức"),
    [time, t] = useState("Thời gian"),
    [status, st] = useState("Trạng thái"),
    [free, set] = useState(false);
  const [now] = useState(Date.now);
  function visible(e: Activity) {
    const days = (Date.parse(e.startAt) - now) / 86400000;
    return (
      e.status === "published" &&
      has(e.title + " " + e.goal + " " + clubOf(e).campus.name, q) &&
      (kind === "Tất cả loại" || e.kind === kind) &&
      (format === "Hình thức" || e.format === format) &&
      (time === "Thời gian" ||
        (e.origin === "internal" && days >= 0 && days <= parseInt(time))) &&
      (status === "Trạng thái" || status === availability(e, s)) &&
      (!free || (!e.price && e.origin === "internal"))
    );
  }
  return (
    <>
      <Head
        title="Workshop & cơ hội"
        sub="Hoạt động giả lập và nguồn ngoài. Giờ Việt Nam (GMT+7)."
      />
      <CompetitionBanner />
      <div className="filters">
        <input
          aria-label="Tìm hoạt động"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Tìm theo chủ đề, trường…"
        />
        <Select
          title="Loại"
          value={kind}
          set={k}
          values={[
            "Tất cả loại",
            "Workshop",
            "Hackathon",
            "Cuộc thi",
            "Business Case Competition",
            "Talkshow",
            "Bootcamp",
            "Dự án",
          ]}
        />
        <Select
          title="Hình thức"
          value={format}
          set={f}
          values={["Hình thức", "Trực tuyến", "Trực tiếp"]}
        />
        <Select
          title="Thời gian"
          value={time}
          set={t}
          values={["Thời gian", "7 ngày tới", "30 ngày tới"]}
        />
        <Select
          title="Trạng thái"
          value={status}
          set={st}
          values={[
            "Trạng thái",
            "Đang mở",
            "Đã đóng",
            "Hết chỗ",
            "Trang ngoài",
          ]}
        />
        <button
          aria-pressed={free}
          className={"btn " + (free ? "selected" : "")}
          onClick={() => set(!free)}
        >
          Miễn phí
        </button>
      </div>
      <Cards items={s.events.filter(visible)} />
    </>
  );
}
function Request({ id }: { id: string }) {
  const { s, update, goStudent } = useApp(),
    team = id.startsWith("team");
  return s.requests[id] ? (
    <p className="mint">Yêu cầu · {s.requests[id]}</p>
  ) : (
    <button
      className="btn"
      onClick={() =>
        s.role !== "student" || !s.profile
          ? goStudent()
          : update((d) => {
              d.requests[id] = "Đang chờ";
              log(
                d,
                d.registrations.filter((r) => r.attended).at(-1)?.eventId || id,
                team ? "team" : "mentor",
              );
            })
      }
    >
      {team ? "Yêu cầu vào đội" : "Gửi yêu cầu cố vấn"}
    </button>
  );
}
function People({
  items,
  compact = false,
}: {
  items: typeof mentors;
  compact?: boolean;
}) {
  return items.length ? (
    <>
      <div className="mentor-grid">
        {items.map((m) => {
          const i = mentors.indexOf(m);
          const title = [
            "Kỹ sư AI",
            "Nhà nghiên cứu UX",
            "Quản lý sản phẩm",
            "Kỹ sư phần mềm",
            "Cố vấn phát triển bền vững",
            "Chuyên viên dữ liệu",
          ][i];
          const bio = (
            <>
              <span
                className="mentor-mark"
                aria-hidden="true"
                style={{
                  backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%`,
                }}
              />
              <span className="mentor-bio">
                <strong>{m.name}</strong>
                <b>{title}</b>
                <span>{m.skill}</span>
              </span>
            </>
          );
          return compact ? (
            <a key={m.id} className="mentor-tile" href={"/mentors#" + m.id}>
              {bio}
            </a>
          ) : (
            <article className="mentor-detail" key={m.id} id={m.id}>
              <div className="mentor-tile">{bio}</div>
              <div className="mentor-foot">
                <small className="row">
                  <CalendarDays size={16} />
                  {m.day} · {m.time}
                </small>
                <Verified yes={m.verified} />
                <Request id={m.id} />
              </div>
            </article>
          );
        })}
      </div>
      <small className="mentor-disclaimer">
        Hồ sơ mentor giả lập, ảnh minh họa tạo bằng AI. Đây không phải ban giám
        khảo HACK@HUSTLY.
      </small>
    </>
  ) : (
    <Empty />
  );
}
function TeamList({ items }: { items: typeof teams }) {
  return items.length ? (
    <div className="cards">
      {items.map((t) => (
        <article key={t.id} id={t.id} className="panel stack">
          <UsersRound className="mint" />
          <h3>{t.name}</h3>
          <p>Cần thêm {t.need}</p>
          <small>{t.campus.name} · Giả lập</small>
          <Request id={t.id} />
        </article>
      ))}
    </div>
  ) : (
    <Empty>
      Chưa có đội phù hợp.{" "}
      <a className="link" href="/teams">
        Tìm đội liên trường
      </a>
    </Empty>
  );
}
export function Directory({ team }: { team: boolean }) {
  const [topic, set] = useState("Tất cả chuyên môn");
  return (
    <>
      <Head
        title={team ? "Đội dự án đang tuyển" : "Kết nối mentor"}
        sub={
          team
            ? "Tìm nhóm đang cần kỹ năng của bạn. BTC đóng vai trưởng đội trong demo."
            : "Chọn người hướng dẫn có chuyên môn và lịch phù hợp."
        }
      >
        {team && <MatchLink />}
      </Head>
      <div className="filters">
        <Select
          title="Chuyên môn"
          value={topic}
          values={["Tất cả chuyên môn", ...goals]}
          set={set}
        />
      </div>
      {team ? (
        <TeamList
          items={teams.filter(
            (t) => topic.startsWith("Tất") || has(t.topic + t.need, topic),
          )}
        />
      ) : (
        <People
          items={mentors.filter(
            (m) => topic.startsWith("Tất") || m.topic === topic,
          )}
        />
      )}
    </>
  );
}
function Proposal() {
  const { update } = useApp(),
    [sent, set] = useState(false);
  return (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        const value = String(new FormData(e.currentTarget).get("need")).trim();
        if (!value) return;
        update((d) => d.proposals.push("Đối tác · " + value));
        set(true);
        e.currentTarget.reset();
      }}
    >
      <h3>Đề xuất hoạt động</h3>
      <label>
        Nhu cầu hợp tác hoặc chủ đề workshop
        <textarea
          name="need"
          required
          maxLength={500}
          onChange={() => set(false)}
          placeholder="Chỉ dùng dữ liệu giả lập, không nhập thông tin liên hệ."
        />
      </label>
      <button className="btn primary">Gửi đề xuất demo</button>
      {sent && <p role="status">Đã lưu trong hộp đề xuất của BTC.</p>}
    </form>
  );
}
export function Partners() {
  return (
    <>
      <Head title="Đồng hành cùng Campus" />
      <div className="formgrid mb-8">
        <a href="/funding" className="panel stack">
          <h3>Tìm sự kiện cần tài trợ →</h3>
          <p>Xem quy mô, đối tượng sinh viên và quyền lợi đồng hành.</p>
        </a>
        <a href="/connect" className="panel stack">
          <h3>Đề xuất từ nhu cầu →</h3>
          <p>Chia sẻ mục tiêu để tìm trường, CLB và mentor phù hợp.</p>
        </a>
      </div>
      <details className="fold">
        <summary>Gửi đề xuất hợp tác khác</summary>
        <Proposal />
      </details>
    </>
  );
}
