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
  reasons,
  type Connections,
} from "@/lib/peers";
import { campuses, type Profile } from "@/lib/model";
import { useApp } from "./ui";
import { Avatar } from "./Profile";

export function Match() {
  const { s, goStudent } = useApp();
  if (s.role !== "student" || !s.profile)
    return (
      <div className="narrow stack">
        <h1>Ghép đội</h1>
        <p>Hoàn thành hồ sơ sinh viên để tìm người cùng ý tưởng.</p>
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
      Ghép đội{" "}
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
  const key = JSON.stringify(peerInput(p)),
    ranking = key === c.ranking?.key ? c.ranking : undefined;
  const [offset, move] = useState(0),
    [active, select] = useState(""),
    [message, type] = useState(""),
    [notice, say] = useState("");
  const ordered = rankPeers(p, ranking?.ids);
  const pool = ordered.filter(
    (x) => ![...c.sent, ...c.passed, ...c.matched].includes(x.id),
  );
  const peer = pool[offset % pool.length];
  const received = pending(c);
  const chosen = peers.find(
    (x) => x.id === (active || c.matched[0]) && c.matched.includes(x.id),
  );
  function change(fn: (state: Connections) => void) {
    update((d) => {
      fn((d.matching ??= emptyConnections()));
    });
  }
  useEffect(() => {
    if (!p.looking || ranking) return;
    const ctrl = new AbortController();
    async function load() {
      let ids = rankPeers(p).map((x) => x.id),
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
      update((d) => {
        if (
          d.role === "student" &&
          d.profile?.looking &&
          JSON.stringify(peerInput(d.profile)) === key
        )
          (d.matching ??= emptyConnections()).ranking = { ids, key, mode };
      });
    }
    void load();
    return () => ctrl.abort();
    // Reload suggestions only when the learning profile changes, not on each message.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, !!ranking, p.looking]);
  function decide(x: Peer, yes: boolean) {
    change((d) => {
      if (!yes) d.passed.push(x.id);
      else if (x.invited) d.matched.push(x.id);
      else d.sent.push(x.id);
    });
    if (yes && x.invited) {
      select(x.id);
      type("");
    }
    say(
      !yes
        ? "Đã bỏ qua " + x.name
        : x.invited
          ? "Đã ghép với " + x.name + ". Bạn có thể nhắn tin."
          : "Đã gửi lời mời demo cho " + x.name,
    );
    move(0);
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
          <span className="eyebrow">
            <Sparkles size={17} /> HUSTLY MATCH
          </span>
          <h1>Ghép đội</h1>
          <p>
            Tìm người cùng mục tiêu. Khi cả hai đồng ý, bạn có thể nhắn tin.
          </p>
        </div>
        <a className="btn" href="/onboarding?next=/match">
          Sửa hồ sơ
        </a>
      </div>
      <div className="match-grid">
        <div>
          {!p.looking ? (
            <div className="panel stack">
              <h2>Bật tìm đồng đội</h2>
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
                Bắt đầu ghép đội
              </button>
            </div>
          ) : peer ? (
            <section className="peer-card" aria-label="Gợi ý đồng đội">
              <div className="peer-cover">
                <div className="between">
                  <span>{ranking ? ranking.mode : "Đang xếp theo hồ sơ…"}</span>
                  <strong>
                    {(offset % pool.length) + 1} / {pool.length}
                  </strong>
                </div>
                <button
                  className="peer-next"
                  aria-label="Xem gợi ý tiếp theo"
                  disabled={pool.length < 2}
                  onClick={() => move((i) => i + 1)}
                >
                  <Avatar id={peer.avatar} name={peer.name} />
                </button>
                <button
                  className="plain link"
                  disabled={pool.length < 2}
                  onClick={() => move((i) => i + 1)}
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
                  {reasons(p, peer).map((r) => (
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
          {p.looking && (
            <div className="between mt-4">
              {!!c.passed.length && (
                <button
                  className="plain link"
                  onClick={() => {
                    change((d) => {
                      d.passed = [];
                    });
                    move(0);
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
        <div className="stack match-inbox">
          {notice && (
            <b className="mint" role="status">
              {notice}
            </b>
          )}
          <h2>Tin nhắn</h2>
          {!chosen ? (
            <p>Chưa có kết nối. Đồng ý một lời mời để mở cuộc trò chuyện.</p>
          ) : (
            <>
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
          <hr />
          <div className="between">
            <h2>Lời mời</h2>
            <b className="mint">
              {p.looking ? received.length : 0} cần trả lời
            </b>
          </div>
          {p.looking &&
            received.map((x) => (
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
          {(!p.looking || !received.length) && (
            <p>
              {p.looking
                ? "Đã xử lý hết lời mời."
                : "Bật tìm đội để xem lời mời."}
            </p>
          )}
          <h3>Đã gửi</h3>
          {!c.sent.length && <p>Chưa có lời mời đang chờ.</p>}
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
                    move(0);
                  }}
                >
                  Thu hồi
                </button>
              </div>
            );
          })}
          <small>
            Hồ sơ và lời mời giả lập. Tin nhắn chỉ lưu trên trình duyệt này.
            Không gửi thông tin liên hệ thật.
          </small>
        </div>
      </div>
    </div>
  );
}
