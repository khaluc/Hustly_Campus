"use client";
import { useState, useEffect, useRef } from "react";
import {
  Menu,
  UsersRound,
  RotateCcw,
  ChevronDown,
  Compass,
  GraduationCap,
  CalendarDays,
  UserRound,
  Search,
  Bell,
  Layers,
} from "lucide-react";
import {
  seed,
  isContest,
  normalizeChannels,
  campusId,
  type State,
  roles,
  home,
  type Role,
  log,
  sources,
  type Source,
} from "@/lib/model";
import { navigate, Context, Modal, useApp, type Update, Empty } from "./ui";
import {
  Landing,
  Campus,
  Events,
  Competitions,
  Directory,
  Hub,
  Partners,
} from "./Explore";
import { Detail, Me } from "./Student";
import { Onboarding, Avatar } from "./Profile";
import { Hack, Notices } from "./Hack";
import { Organizer, Studio, Management } from "./Organizer";
import { fromLink } from "@/lib/share";
import {
  attendance,
  mergeAttendance,
  sharedId,
  syncError,
} from "@/lib/attendance";
import { revokeRemoved } from "@/lib/promotion";
import { Match } from "./Match";
import { ClubInbox } from "./Outreach";
import { Connect } from "./Opportunities";
import { Trial, PublicLink, Funding } from "./Promotion";
import { PartnerInbox } from "./Resources";
import { acceptedClubs } from "@/lib/outreach";
import { pending } from "@/lib/peers";
import { Logo } from "./Art";
const key = "hustly-campus-v1";
const nav = [
  ["/", "Khám phá"],
  ["/campus", "Trường & CLB"],
  ["/events", "Sự kiện"],
  ["/competitions", "Cuộc thi"],
  ["/mentors", "Mentor"],
  ["/match", "Tìm đội"],
];
function Shell({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const { s, role, goStudent } = useApp();
  const [menu, open] = useState(false),
    [notes, show] = useState(false);
  const guest = s.role === "guest";
  const [account, toggleAccount] = useState(false),
    [demo, openDemo] = useState(
      () => new URLSearchParams(location.search).get("demo") === "1",
    );
  const accountBox = useRef<HTMLDivElement>(null);
  const student = s.role === "student";
  const invites =
    student && s.profile?.looking ? pending(s.matching).length : 0;
  useEffect(() => {
    if (!account) return;
    function dismiss(e: PointerEvent) {
      if (!accountBox.current?.contains(e.target as Node)) toggleAccount(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") toggleAccount(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [account]);
  const { update } = useApp();
  const current =
    path === "/hack" ||
    (path.startsWith("/events/") &&
      isContest(s.events.find((e) => e.id === path.split("/")[2])?.kind))
      ? "/competitions"
      : path;
  const links = nav.map(([href, label]) => (
    <a
      key={href}
      className={
        current === href || current.startsWith(href + "/") ? "active" : ""
      }
      href={href}
      onClick={
        href === "/match" && !student
          ? (event) => {
              event.preventDefault();
              goStudent("/match");
            }
          : undefined
      }
    >
      {label}
    </a>
  ));
  return (
    <>
      <header>
        <div className="wrap between">
          <Logo />
          <nav>
            {path.startsWith("/organizer") ? (
              <>
                <a href="/">Trang chủ</a>
                <a className="active" href="/organizer">
                  Không gian BTC
                </a>
                <a href="/events">Sự kiện</a>
              </>
            ) : (
              links
            )}
          </nav>
          <div className="row controls">
            {guest ? (
              <>
                <button
                  className="btn primary login"
                  onClick={() => openDemo(true)}
                >
                  Vào demo
                </button>
              </>
            ) : (
              <>
                <a
                  className="plain utility"
                  href="/events"
                  aria-label="Tìm hoạt động"
                >
                  <Search size={20} />
                </a>
                <button
                  className="plain utility"
                  aria-label="Thông báo"
                  onClick={() => show(true)}
                >
                  <Bell size={20} />
                </button>
                <div ref={accountBox} className="account-box">
                  <button
                    className="btn role"
                    aria-label="Menu tài khoản"
                    aria-expanded={account}
                    onClick={() => toggleAccount(!account)}
                  >
                    {s.role === "student" && s.profile ? (
                      <Avatar id={s.profile.avatar} name={s.profile.nickname} />
                    ) : (
                      <span className="avatar sm">{roles[s.role][0]}</span>
                    )}
                    <span className="account-name">
                      {student && s.profile?.nickname
                        ? s.profile.nickname
                        : roles[s.role]}
                    </span>
                    {!!invites && <span className="alert-dot" />}
                    <ChevronDown size={16} />
                  </button>
                  {account && (
                    <div className="account-links">
                      {student ? (
                        <>
                          <a href="/me">Hồ sơ của tôi</a>
                          <a href="/match">
                            Tìm đội {invites ? "(" + invites + " mới)" : ""}
                          </a>
                          {s.profile && <a href="/match?team=1">Mở đội</a>}
                          <a href="/onboarding">Sửa hồ sơ</a>
                        </>
                      ) : (
                        <a href={home[s.role]}>Không gian {roles[s.role]}</a>
                      )}
                      {s.role === "org" && (
                        <a href="/organizer/new">AI Event Studio</a>
                      )}
                      {!student && <a href="/connect">Đề xuất hợp tác</a>}
                      <button
                        onClick={() => {
                          toggleAccount(false);
                          openDemo(true);
                        }}
                      >
                        Chuyển vai demo
                      </button>
                      <button
                        onClick={() => {
                          update((d) => {
                            d.role = "guest";
                          });
                          navigate("/");
                        }}
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
            <button
              className="plain hamburger"
              aria-label="Mở menu"
              onClick={() => open(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {demo && (
        <Modal title="Chọn vai demo" close={() => openDemo(false)}>
          <div className="demo-roles">
            <button onClick={() => goStudent("/match")}>
              <GraduationCap />
              <strong>Sinh viên</strong>
              <small>Điền hồ sơ, tìm đồng đội và trao đổi.</small>
            </button>
            <button
              onClick={() => {
                update((d) => {
                  d.role = "org";
                });
                navigate("/organizer");
              }}
            >
              <CalendarDays />
              <strong>Ban tổ chức</strong>
              <small>Tạo cuộc thi, mời CLB đăng tin và theo dõi đăng ký.</small>
            </button>
          </div>
          <button
            className="plain link self-start"
            onClick={() => {
              openDemo(false);
              role();
            }}
          >
            Vai khác và đặt lại demo →
          </button>
        </Modal>
      )}
      <main>{children}</main>
      <footer>
        <div className="wrap">
          <div className="between">
            <Logo />
            <div className="row">
              <a href="/organizer">Dành cho BTC</a>
              <a href="/partners">Đối tác</a>
              <button onClick={role} className="btn">
                <UsersRound />
                Chuyển vai demo
              </button>
            </div>
          </div>
          <p>
            Hustly Campus · Đề xuất độc lập của đội Cá voi xanh, chưa phải tính
            năng chính thức của HustlySpace. Tên trường dùng để tra cứu. CLB,
            mentor và hoạt động nội bộ là dữ liệu giả lập. Lịch HACK@HUSTLY theo
            thông báo công khai của BTC.
          </p>
        </div>
      </footer>
      {!guest &&
        path !== "/onboarding" &&
        !(path === "/match" && !s.profile) &&
        !path.startsWith("/organizer") && (
          <div className="bottom">
            {[Compass, GraduationCap, CalendarDays, Layers, UserRound].map(
              (I, i) => (
                <a
                  key={i}
                  href={i === 4 ? home[s.role] : nav[i === 3 ? 5 : i][0]}
                >
                  <I size={19} />
                  {["Khám phá", "Campus", "Sự kiện", "Tìm đội", "Cá nhân"][i]}
                </a>
              ),
            )}
          </div>
        )}
      {menu && (
        <Modal title="Điều hướng" close={() => open(false)}>
          <div className="stack menu">
            {links}
            <a href="/organizer">Tổ chức cùng Hustly</a>
            {guest && (
              <button className="btn primary" onClick={() => goStudent("/me")}>
                Tham gia miễn phí
              </button>
            )}
            <button
              className="btn"
              onClick={() => {
                open(false);
                role();
              }}
            >
              {guest ? "Đăng nhập · " : ""}Chuyển vai demo
            </button>
          </div>
        </Modal>
      )}
      {notes && (
        <Modal title="Thông báo demo" close={() => show(false)}>
          {s.role === "student" && <Notices />}
          {s.role === "student" && Object.keys(s.requests).length
            ? Object.entries(s.requests).map(([k, v]) => (
                <a
                  className="link"
                  key={k}
                  href={k.startsWith("team") ? "/teams" : "/mentors"}
                >
                  {k.startsWith("team") ? "Yêu cầu vào đội" : "Yêu cầu cố vấn"}{" "}
                  · {v}
                </a>
              ))
            : s.role !== "student" && <Empty>Chưa có thông báo mới.</Empty>}
        </Modal>
      )}
    </>
  );
}
function Screen({ path }: { path: string }) {
  const { s, role } = useApp();
  const required: Record<string, Role> = {
    "/me": "student",
    "/organizer": "org",
    "/club": "club",
    "/organizer/new": "org",
    "/mentor": "mentor",
    "/school": "school",
    "/admin": "admin",
  };
  if (required[path] && s.role !== required[path])
    return (
      <div className="wrap page stack">
        <h1>Không gian {roles[required[path]]}</h1>
        <p>Chọn vai {roles[required[path]]} để tiếp tục với dữ liệu giả lập.</p>
        <button className="btn primary self-start" onClick={role}>
          Chuyển vai demo
        </button>
      </div>
    );
  if (path === "/") return <Landing />;
  const id = path.split("/")[2];
  return (
    <div className="wrap page">
      {["/partners", "/mentor", "/school", "/club"].includes(path) &&
        home[s.role] === path && <PartnerInbox />}
      {path === "/try" ? (
        <Trial />
      ) : path.startsWith("/p/") ? (
        <PublicLink code={id} />
      ) : path === "/funding" ? (
        <Funding />
      ) : path === "/connect" ? (
        <Connect />
      ) : path === "/match" ? (
        <Match />
      ) : path === "/campus" ? (
        <Campus />
      ) : path.startsWith("/campus/") ? (
        <Hub id={id} />
      ) : path === "/competitions" ? (
        <Competitions />
      ) : path === "/hack" ? (
        <Hack />
      ) : path === "/events" ? (
        <Events />
      ) : path.startsWith("/events/") ? (
        <Detail id={id} />
      ) : path === "/onboarding" ? (
        <Onboarding />
      ) : path === "/me" ? (
        s.role === "student" && s.profile ? (
          <Me />
        ) : (
          <Onboarding />
        )
      ) : path === "/mentors" || path === "/teams" ? (
        <Directory team={path === "/teams"} />
      ) : path === "/organizer" ? (
        <Organizer />
      ) : path === "/club" ? (
        <ClubInbox />
      ) : path === "/organizer/new" ? (
        <Studio />
      ) : path === "/partners" ? (
        <Partners />
      ) : ["/mentor", "/admin", "/school"].includes(path) ? (
        <Management />
      ) : (
        <Empty>
          Không tìm thấy trang.{" "}
          <a className="link" href="/">
            Về trang chủ
          </a>
        </Empty>
      )}
    </div>
  );
}
export default function CampusApp() {
  const [s, set] = useState<State>(),
    [modal, show] = useState(false),
    [reset, confirm] = useState(false),
    [error, warn] = useState("");
  const current = useRef<State>(undefined);
  function save(d: State) {
    if (current.current) revokeRemoved(current.current, d);
    current.current = d;
    set(d);
    try {
      localStorage.setItem(key, JSON.stringify(d));
    } catch {
      warn("Không thể lưu dữ liệu. Kiểm tra dung lượng và quyền lưu trữ.");
    }
  }
  const update: Update = (fn) => {
    const d = structuredClone(current.current!);
    fn(d);
    save(d);
  };
  useEffect(() => {
    function read() {
      let data: State;
      try {
        data = JSON.parse(localStorage.getItem(key) || "null");
        if (
          !data ||
          data.version !== 1 ||
          !Array.isArray(data.logs) ||
          !Array.isArray(data.events)
        )
          data = seed();
      } catch {
        data = seed();
        warn("Không đọc được dữ liệu cũ. Đã khởi tạo phiên mới.");
      }
      normalizeChannels(data);
      if (data.profile) data.profile.campus = campusId(data.profile.campus);
      data.joined = [...new Set(data.joined.map(campusId))];
      return data;
    }
    const d = read(),
      id = location.pathname.split("/")[2];
    if (
      location.pathname.startsWith("/events/") &&
      !d.events.some((e) => e.id === id)
    ) {
      const shared = fromLink(id, location.hash);
      if (shared) d.events.unshift(shared);
    }
    if (
      location.pathname.startsWith("/events/") &&
      d.events.some((e) => e.id === id && e.status === "published")
    ) {
      const ref = new URLSearchParams(location.search).get("ref") as Source;
      if (
        ref &&
        (Object.hasOwn(sources, ref) ||
          acceptedClubs(d, id).some((c) => c.id === ref))
      )
        d.refs[id] = ref;
      log(d, id, "visit");
    }
    save(d);
    if (location.hash && !location.hash.startsWith("#workshop="))
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      );
    function sync(event: StorageEvent | PageTransitionEvent) {
      // The initial pageshow can arrive while the first ticket refresh is
      // pending. Only restore from storage after a back/forward cache hit.
      if ("persisted" in event && !event.persisted) return;
      if ("key" in event && event.key !== null && event.key !== key) return;
      current.current = read();
      set(current.current);
    }
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  const focus = s?.focus;
  const session = s?.session;
  useEffect(() => {
    if (!session) return;
    const path = location.pathname;
    let stopped = false;
    let timer: number;
    async function refresh() {
      const state = current.current;
      if (!state || state.session !== session || stopped) return;
      const ids = path.startsWith("/events/")
        ? [path.split("/")[2]]
        : path === "/organizer" && focus && state.cloud?.[focus]?.owner
          ? [focus]
          : path === "/me"
            ? state.registrations
                .filter(
                  (r) => r.ticket && r.userId === "sv-demo" && !r.attended,
                )
                .map((r) => r.eventId)
            : [];
      let live = false;
      let retry = false;
      for (const id of ids.filter(sharedId)) {
        const before = current.current!;
        try {
          const result = await attendance(before, id, "get");
          if (stopped) return;
          if (result.local || result.missing) continue;
          live = true;
          if (before !== current.current) {
            // A newer action may have changed this ticket. Fetch fresh state
            // instead of overwriting it or waiting a full polling interval.
            retry = true;
            continue;
          }
          update((d) => {
            mergeAttendance(d, id, result);
            if (path.startsWith("/events/") && !result.hidden)
              log(d, id, "visit");
          });
        } catch (err) {
          if (!stopped) warn(syncError(err));
          live = true;
        }
      }
      if (live && !stopped)
        timer = window.setTimeout(refresh, retry ? 1000 : 15000);
    }
    void refresh();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
    // The current ref keeps each poll on the latest browser state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, session]);
  if (!s)
    return (
      <div className="loading" role="status">
        Đang mở Hustly Campus…
      </div>
    );
  const path = location.pathname.replace(/\/$/, "") || "/";
  const goStudent = (target = location.pathname + location.search) => {
    update((d) => {
      d.role = "student";
    });
    navigate(
      s.profile ? target : "/onboarding?next=" + encodeURIComponent(target),
    );
  };
  function choose(r: Role) {
    update((d) => {
      d.role = r;
    });
    show(false);
    if (r === "student" && path.startsWith("/events/")) return;
    if (
      r === "org" &&
      (path === "/organizer/new" || (path === "/organizer" && !location.hash))
    )
      return;
    if (r === "org" && s?.focus && path !== "/organizer") {
      navigate("/organizer?tab=manage");
      return;
    }
    if (r === "org" && path === "/organizer" && location.hash === "#ket-noi") {
      requestAnimationFrame(() =>
        document.getElementById("ket-noi")?.scrollIntoView(),
      );
      return;
    }
    navigate(r === "student" && !s!.profile ? "/onboarding" : home[r]);
  }
  return (
    <Context.Provider value={{ s, update, role: () => show(true), goStudent }}>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <Shell path={path}>
        <Screen path={path} />
      </Shell>
      {modal && (
        <Modal
          title="Chuyển vai demo"
          close={() => {
            show(false);
            confirm(false);
          }}
        >
          <p>
            Một phiên dùng chung trên trình duyệt. Không cần tài khoản hay mật
            khẩu.
          </p>
          <div className="rolegrid">
            {(Object.keys(roles) as Role[]).map((r) => (
              <button
                key={r}
                className={"btn " + (r === s.role ? "selected" : "")}
                onClick={() => choose(r)}
              >
                {roles[r]}
              </button>
            ))}
          </div>
          {reset ? (
            <>
              <p>Xóa toàn bộ thay đổi trong phiên demo này?</p>
              <div className="row">
                <button
                  className="btn danger"
                  onClick={() => {
                    save(seed());
                    navigate("/");
                  }}
                >
                  Xác nhận đặt lại
                </button>
                <button className="btn" onClick={() => confirm(false)}>
                  Giữ dữ liệu
                </button>
              </div>
            </>
          ) : (
            <button className="plain danger" onClick={() => confirm(true)}>
              <RotateCcw size={17} /> Đặt lại demo
            </button>
          )}
        </Modal>
      )}
    </Context.Provider>
  );
}
