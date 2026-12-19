import { useState } from "react";
import { UsersRound, ArrowRight, Pencil, LogOut } from "lucide-react";
import { campuses, teams } from "@/lib/model";
import {
  emptyConnections,
  peers,
  teamLimit,
  teamNeeds,
  teamSkills,
} from "@/lib/peers";
import { Avatar } from "./Profile";
import { Modal, useApp } from "./ui";

export function TeamButton({
  finder = false,
  onLeave,
  onEdit,
}: {
  finder?: boolean;
  onLeave?: () => void;
  onEdit?: () => void;
}) {
  const { s, update } = useApp();
  const [open, show] = useState(
    () => finder && new URLSearchParams(location.search).get("team") === "1",
  );
  const [editing, edit] = useState(false);
  const [leaving, leave] = useState(false);
  const [selection, choose] = useState("");
  const p = s.profile;
  if (s.role !== "student" || !p) return null;
  const c = s.matching ?? emptyConnections();
  const friends = c.matched.flatMap((id) => peers.filter((x) => x.id === id));
  const projects = teams.filter((t) => s.requests[t.id] === "Đã chấp nhận");
  const waiting = teams.filter((t) => s.requests[t.id] === "Đang chờ");
  const project = projects.find((t) => t.id === selection);
  const mine = p.nickname || "Sinh viên 01";
  const name = project?.name || c.team?.name || "Đội của " + mine;
  const count = project ? 2 : friends.length + 1;
  const need = project ? project.need.split(", ") : teamNeeds(p, c);
  const full = count >= teamLimit;
  const lead =
    project && ["Quỳnh An", "Hoàng Nam", "Gia Minh"][teams.indexOf(project)];
  function close() {
    show(false);
    edit(false);
    leave(false);
    choose("");
    if (finder && new URLSearchParams(location.search).has("team"))
      history.replaceState(null, "", "/match");
  }
  function member(
    id: string | undefined,
    label: string,
    school: string | undefined,
    role: string,
    leader = false,
  ) {
    return (
      <div key={label} className="team-member">
        <Avatar id={id} name={label} />
        <div>
          <strong>
            {label}
            {leader && <span className="mint"> · Trưởng đội</span>}
          </strong>
          <p>{[school, role].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
    );
  }
  function exitTeam() {
    update((d) => {
      if (project) {
        delete d.requests[project.id];
        delete d.feedback[project.id];
      } else {
        const prev = d.matching ?? emptyConnections();
        d.matching = {
          ...emptyConnections(),
          passed: [...new Set([...prev.matched, ...prev.passed])],
        };
      }
    });
    if (!project) onLeave?.();
    close();
  }
  return (
    <>
      <button className="btn team-open" onClick={() => show(true)}>
        <UsersRound size={18} />
        Mở đội
      </button>
      {open && (
        <Modal title={editing ? "Chỉnh sửa đội" : name} close={close}>
          <div className="team-sheet stack">
            {editing ? (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  const name = String(form.get("name")).trim();
                  if (!name) return;
                  const idea = String(form.get("idea")).trim();
                  const needs = form.getAll("needs").map(String);
                  update((d) => {
                    (d.matching ??= emptyConnections()).team = {
                      name,
                      idea,
                      needs,
                    };
                  });
                  onEdit?.();
                  edit(false);
                }}
              >
                <label>
                  Tên đội
                  <input
                    name="name"
                    required
                    pattern=".*\S.*"
                    maxLength={60}
                    defaultValue={name}
                  />
                </label>
                <label>
                  Ý tưởng của đội
                  <textarea
                    name="idea"
                    maxLength={200}
                    rows={3}
                    defaultValue={c.team?.idea}
                  />
                </label>
                <fieldset>
                  <legend>Kỹ năng muốn tìm</legend>
                  <div className="row team-needs">
                    {teamSkills.map((skill) => (
                      <label key={skill} className="choice">
                        <input
                          type="checkbox"
                          name="needs"
                          value={skill}
                          defaultChecked={c.team?.needs.includes(skill)}
                        />
                        {skill}
                      </label>
                    ))}
                  </div>
                  <small>
                    Bỏ trống để tự gợi ý theo mục tiêu và kỹ năng của thành
                    viên.
                  </small>
                </fieldset>
                <div className="row">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => edit(false)}
                  >
                    Hủy
                  </button>
                  <button className="btn primary">Lưu đội</button>
                </div>
              </form>
            ) : (
              <>
                {projects.length > 0 && (
                  <select
                    aria-label="Chọn đội"
                    value={selection}
                    onChange={(e) => {
                      choose(e.target.value);
                      leave(false);
                    }}
                  >
                    <option value="">Đội ghép theo hồ sơ</option>
                    {projects.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                )}
                <div className="between">
                  <b className="mint">
                    {project?.topic ||
                      [p.goal, p.track].filter(Boolean).join(" · ")}
                  </b>
                  <b>
                    {count}/{teamLimit} thành viên
                  </b>
                </div>
                <p>
                  {project
                    ? "Đội dự án tại " + project.campus.name
                    : c.team?.idea ||
                      s.competition?.idea ||
                      "Cùng phát triển dự án về " + p.goal + "."}
                </p>
                <div>
                  <h3>{full ? "Đội đã đủ thành viên" : "Kỹ năng còn thiếu"}</h3>
                  {!full && (
                    <div className="row plan-facts">
                      {need.length ? (
                        need.map((x) => <b key={x}>{x}</b>)
                      ) : (
                        <span>Đội đã có đủ các kỹ năng đang tìm.</span>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <h3>Thành viên</h3>
                  {project &&
                    member(
                      "pixel-12",
                      lead!,
                      project.campus.name,
                      project.topic,
                      true,
                    )}
                  {member(
                    p.avatar,
                    mine + " (bạn)",
                    p.customSchool ||
                      campuses.find((x) => x.id === p.campus)?.name,
                    p.position || p.major || p.skills,
                    !project,
                  )}
                  {!project &&
                    friends.map((x) =>
                      member(
                        x.avatar,
                        x.name,
                        campuses.find((v) => v.id === x.campus)?.name,
                        x.skills,
                      ),
                    )}
                </div>
                {!project && !!waiting.length && (
                  <small>
                    Đang chờ vào đội dự án ·{" "}
                    {waiting.map((t) => t.name).join(", ")}
                  </small>
                )}
                {leaving ? (
                  <div className="stack team-confirm" role="alert">
                    <p>
                      {project
                        ? "Rời đội dự án này?"
                        : "Rời đội sẽ xóa nhóm ghép, lời mời đã gửi và tin nhắn của nhóm trên máy này."}
                    </p>
                    <div className="row">
                      <button className="btn" onClick={() => leave(false)}>
                        Hủy
                      </button>
                      <button className="btn primary" onClick={exitTeam}>
                        Xác nhận rời đội
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="row team-tools">
                    {!project &&
                      !full &&
                      (finder ? (
                        <button className="btn primary" onClick={close}>
                          Xem gợi ý <ArrowRight size={16} />
                        </button>
                      ) : (
                        <a href="/match" className="btn primary">
                          Tìm đội với AI
                        </a>
                      ))}
                    {!project && (
                      <button className="btn" onClick={() => edit(true)}>
                        <Pencil size={16} />
                        Sửa đội
                      </button>
                    )}
                    {(project || friends.length > 0) && (
                      <button
                        className="plain danger"
                        onClick={() => leave(true)}
                      >
                        <LogOut size={16} /> Rời đội
                      </button>
                    )}
                  </div>
                )}
                <small>
                  Đội demo · Chỉ những người đã đồng ý mới được tính là thành
                  viên.
                </small>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
