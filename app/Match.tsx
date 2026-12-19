import { useState, useEffect } from "react";
import {
  Check,
  ArrowRight,
  Sparkles,
  X,
  Send,
  RotateCcw,
  UsersRound,
} from "lucide-react";
import {
  type Peer,
  emptyConnections,
  peerInput,
  peerOrder,
  peers,
  pending,
  rankPeers,
  teamLimit,
  teamNeeds,
  reasons,
  type Connections,
} from "@/lib/peers";
import { campuses, type Profile } from "@/lib/model";
import { useApp } from "./ui";
import { Avatar, Onboarding } from "./Profile";
import { TeamButton } from "./MyTeam";

export function Match() {
  const { s, goStudent } = useApp();
  if (!s.profile) return <Onboarding forMatch />;
  if (s.role !== "student")
    return (
      <div className="narrow stack">
        <h1>Tìm đội</h1>
        <p>Chuyển sang vai sinh viên để xem gợi ý đồng đội của bạn.</p>
        <button
          className="btn primary self-start"
          onClick={() => goStudent("/match")}
        >
          Vào vai sinh viên
        </button>
      </div>
    );
  return <Finder p={s.profile} />;
}
export function MatchLink() {
  const { s, goStudent } = useApp();
  return (
    <button className="btn primary" onClick={() => goStudent("/match")}>
      <UsersRound />
      Tìm đội với AI{" "}
      {s.role === "student" &&
      s.profile?.looking &&
      pending(s.matching).length > 0
        ? "· " + pending(s.matching).length + " lời mời"
        : ""}
    </button>
  );
}
function Finder({ p }: { p: Profile }) {
  const { s, update } = useApp();
  const c = s.matching ?? emptyConnections();
  const needs = teamNeeds(p, c);
  const full = c.matched.length >= teamLimit - 1;
  const [temporary, setTemporary] = useState<Connections["ranking"]>();
  const key = JSON.stringify(peerInput(p, needs));
  const ranking =
    key === c.ranking?.key && c.ranking.mode === "AI"
      ? c.ranking
      : temporary?.key === key
        ? temporary
        : undefined;
  const [browsed, browse] = useState(""),
    [active, select] = useState(""),
    [message, type] = useState(""),
    [notice, say] = useState("");
  const ordered = rankPeers(p, ranking?.ids, needs);
  const pool = ordered.filter(
    (x) => ![...c.sent, ...c.passed, ...c.matched].includes(x.id),
  );
  const offset = Math.max(
    0,
    pool.findIndex((x) => x.id === browsed),
  );
  const peer = pool[offset];
  function nextPeer() {
    browse(pool[(offset + 1) % pool.length].id);
  }
  const received = pending(c);
  const chosen = peers.find(
    (x) => x.id === (c.matched.includes(active) ? active : c.matched[0]),
  );
  function change(fn: (state: Connections) => void) {
    update((d) => {
      fn((d.matching ??= emptyConnections()));
    });
  }
  useEffect(() => {
    if (!p.looking || full || ranking) return;
    const ctrl = new AbortController();
    async function load() {
      let ids = rankPeers(p, [], needs).map((x) => x.id),
        mode = "Chế độ mô phỏng";
      try {
        const r = await fetch("/api/ai/peers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: key,
          signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(46500)]),
        });
        if (!r.ok) throw Error();
        const out = await r.json();
        const result = peerOrder.parse({ ids: out.ids });
        if (
          new Set(result.ids).size === peers.length &&
          result.ids.every((id) => peers.some((x) => x.id === id))
        ) {
          ids = result.ids;
          if (out.mode === "AI") mode = "AI";
        }
      } catch {}
      if (ctrl.signal.aborted) return;
      if (mode !== "AI") {
        setTemporary({ ids, key, mode });
        return;
      }
      update((d) => {
        if (
          d.role === "student" &&
          d.profile?.looking &&
          JSON.stringify(
            peerInput(
              d.profile,
              teamNeeds(d.profile, d.matching ?? emptyConnections()),
            ),
          ) === key
        )
          (d.matching ??= emptyConnections()).ranking = { ids, key, mode };
      });
    }
    void load();
    return () => ctrl.abort();
    // Reload suggestions only when the learning profile changes, not on each message.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, !!ranking, p.looking, full]);
  function decide(x: Peer, yes: boolean) {
    if (full || !pool.some((candidate) => candidate.id === x.id)) return;
    change((d) => {
      if (!yes) d.passed.push(x.id);
      else if (x.invited) {
        d.matched.push(x.id);
        if (d.matched.length >= teamLimit - 1) d.sent = [];
      } else d.sent.push(x.id);
    });
    if (yes && x.invited) {
      select(x.id);
      type("");
    }
    say(
      !yes
        ? "Đã bỏ qua " + x.name
        : x.invited
          ? "Đã ghép với " +
            x.name +
            (c.matched.length === teamLimit - 2 && c.sent.length
              ? ". Đội đã đủ người, các lời mời đang chờ đã được thu hồi."
              : ". Bạn có thể nhắn tin.")
          : "Đã gửi lời mời demo cho " + x.name,
    );
    browse("");
  }
  const actions = (x: Peer) => (
    <div className="row match-actions">
      <button className="btn" onClick={() => decide(x, false)}>
        <X />
        Bỏ qua
      </button>
      <button className="btn primary" onClick={() => decide(x, true)}>
        {x.invited ? <Check /> : <Send />}
        {x.invited ? "Đồng ý ghép đội" : "Mời vào đội"}
      </button>
    </div>
  );
  return (
    <div className="match-page">
      <div className="between pagehead">
        <div className="stack">
          <h1>Tìm đội</h1>
          <p>Gợi ý theo mục tiêu, lịch rảnh và kỹ năng đội còn thiếu.</p>
        </div>
        <div className="row finder-tools">
          <TeamButton
            finder
            onEdit={() => browse("")}
            onLeave={() => {
              browse("");
              select("");
              type("");
              say("Bạn đã rời đội.");
            }}
          />
          <a className="link" href="/onboarding?next=/match">
            Sửa hồ sơ
          </a>
        </div>
      </div>
      {(p.looking || chosen) && (
        <a className="mobile-inbox-link link" href="#loi-moi">
          {chosen ? "Tin nhắn" : "Lời mời"}{" "}
          {!full && received.length > 0 ? "· " + received.length + " mới" : ""}{" "}
          ↓
        </a>
      )}
      <div className="match-grid">
        <div>
          {full ? (
            <div className="panel stack">
              <h2>Đội đã đủ 3 thành viên</h2>
              <p>
                Bạn có thể xem thành viên trong Mở đội và nhắn tin với từng
                người.
              </p>
            </div>
          ) : !p.looking ? (
            <div className="panel stack">
              <h2>Gợi ý đồng đội đang tạm dừng</h2>
              <p>
                Dùng mục tiêu, kỹ năng, ngành, trường, hướng thi và lịch rảnh để
                xếp gợi ý. Tên, ảnh, liên hệ, tiểu sử và tin nhắn ở lại trên
                máy.
              </p>
              <button
                className="btn primary"
                onClick={() =>
                  update((d) => {
                    d.profile!.looking = true;
                  })
                }
              >
                Bật gợi ý với AI
              </button>
            </div>
          ) : peer ? (
            <section className="peer-card" aria-label="Gợi ý đồng đội">
              <div className="peer-cover">
                <div className="between">
                  <span className="row">
                    <Sparkles size={16} />
                    {ranking
                      ? ranking.mode === "AI"
                        ? "AI đề xuất"
                        : "Chế độ mô phỏng"
                      : "Đang xếp theo hồ sơ…"}
                  </span>
                  <strong>
                    {offset + 1} / {pool.length}
                  </strong>
                </div>
                <button
                  className="peer-next"
                  aria-label="Xem gợi ý tiếp theo"
                  disabled={pool.length < 2}
                  onClick={nextPeer}
                >
                  <Avatar id={peer.avatar} name={peer.name} />
                </button>
                <button
                  className="plain link"
                  disabled={pool.length < 2}
                  onClick={nextPeer}
                >
                  Xem người tiếp theo <ArrowRight size={16} />
                </button>
              </div>
              <div className="stack peer-body">
                <div>
                  <div className="between">
                    <h2>{peer.name}</h2>
                    {peer.invited && <b className="mint">Đã mời bạn</b>}
                  </div>
                  <p>{campuses.find((v) => v.id === peer.campus)?.name}</p>
                </div>
                <strong>{peer.skills}</strong>
                <p>“{peer.idea}”</p>
                <div className="row plan-facts">
                  {reasons(p, peer, needs)
                    .slice(0, 3)
                    .map((r) => (
                      <b key={String(r)}>{r}</b>
                    ))}
                </div>
                <small>
                  {peer.goal} · {peer.track} · {peer.time}
                </small>
                {actions(peer)}
              </div>
            </section>
          ) : (
            <div className="panel stack">
              <h2>Đã xem hết gợi ý</h2>
              <p>Kiểm tra các lời mời và trò chuyện với người đã ghép.</p>
            </div>
          )}
          {p.looking && !full && (
            <div className="between mt-4">
              {!!c.passed.length && (
                <button
                  className="plain link"
                  onClick={() => {
                    change((d) => {
                      d.passed = [];
                    });
                    browse("");
                    say("");
                  }}
                >
                  <RotateCcw size={16} />
                  Xem lại người đã bỏ qua
                </button>
              )}
              <button
                className="plain"
                onClick={() =>
                  update((d) => {
                    d.profile!.looking = false;
                  })
                }
              >
                Tạm dừng tìm đội
              </button>
            </div>
          )}
        </div>
        <div className="stack match-inbox" id="loi-moi">
          {notice && (
            <b className="mint" role="status">
              {notice}
            </b>
          )}
          {chosen && (
            <>
              <h2>Tin nhắn</h2>
              <div className="row switcher">
                {c.matched.map((id) => {
                  const x = peers.find((v) => v.id === id)!;
                  return (
                    <button
                      key={id}
                      aria-pressed={id === chosen.id}
                      onClick={() => {
                        select(id);
                        type("");
                      }}
                    >
                      <Avatar id={x.avatar} />
                      {x.name}
                    </button>
                  );
                })}
              </div>
              <div className="thread" key={chosen.id}>
                <p>
                  <b>{chosen.name}</b> · Lời chào mẫu
                </p>
                <p>{chosen.idea} Bạn muốn cùng thử không?</p>
                {c.messages[chosen.id]?.map((m, i) => (
                  <p className="bubble" key={i}>
                    {m}
                  </p>
                ))}
              </div>
              <form
                className="chatbox"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!message.trim()) return;
                  change((d) => {
                    if (d.matched.includes(chosen.id))
                      (d.messages[chosen.id] ??= []).push(message.trim());
                  });
                  type("");
                }}
              >
                <input
                  aria-label="Tin nhắn demo"
                  value={message}
                  maxLength={500}
                  onChange={(e) => type(e.target.value)}
                  placeholder="Viết tin nhắn demo…"
                />
                <button className="btn primary" disabled={!message.trim()}>
                  <Send />
                  Gửi
                </button>
              </form>
            </>
          )}
          {chosen && <hr />}
          {!full && p.looking && (
            <>
              <div className="between">
                <h2>Lời mời</h2>
                <b className="mint">{received.length} cần trả lời</b>
              </div>
              {received.map((x) => (
                <div className="invite" key={x.id}>
                  <Avatar id={x.avatar} />
                  <div>
                    <strong>{x.name}</strong>
                    <p>
                      {x.goal} · {x.track}
                    </p>
                  </div>
                  {actions(x)}
                </div>
              ))}
              {!received.length && <p>Đã xử lý hết lời mời.</p>}
            </>
          )}
          {!!c.sent.length && <h3>Đã gửi</h3>}
          {c.sent.map((id) => {
            const x = peers.find((v) => v.id === id)!;
            return (
              <div className="invite" key={id}>
                <Avatar id={x.avatar} />
                <div>
                  <strong>{x.name}</strong>
                  <p>Đang chờ phản hồi</p>
                </div>
                <button
                  className="btn"
                  onClick={() => {
                    change((d) => {
                      d.sent = d.sent.filter((v) => v !== id);
                    });
                    say("Đã thu hồi lời mời");
                    browse("");
                  }}
                >
                  Thu hồi
                </button>
              </div>
            );
          })}
          <a className="link" href="/teams">
            Xem đội dự án đang tuyển →
          </a>
          <small>
            Hồ sơ và lời mời giả lập. Tin nhắn chỉ lưu trên trình duyệt này.
            Không gửi thông tin liên hệ thật.
          </small>
        </div>
      </div>
    </div>
  );
}
