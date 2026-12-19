import { student, type Source, type State } from "./model";
import { fromLink } from "./share";

type Ticket = {
  ticket: string;
  ref: Source;
  mine: boolean;
  registered: string;
  attended?: string;
};
type Snapshot = {
  owner?: string;
  local?: boolean;
  missing?: boolean;
  hidden?: boolean;
  count: number;
  fragment?: string;
  rows: Ticket[];
};
type Action =
  "register" | "get" | "attend" | "cancel" | "publish" | "hide" | "show";
export const sharedId = (id: string) =>
  /^[a-z0-9-]{1,64}-[a-f0-9]{8}$/.test(id);
export async function attendance(
  s: State,
  id: string,
  action: Action,
  options: { ticket?: string; fragment?: string; ref?: Source } = {},
): Promise<Snapshot> {
  const res = await fetch("/api/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id,
      action,
      visitor: s.session,
      owner: s.cloud?.[id]?.owner,
      ...options,
    }),
    signal: AbortSignal.timeout(14000),
  });
  const result = await res.json();
  if (
    !res.ok &&
    !(
      res.status === 404 &&
      action === "get" &&
      result.missing &&
      !s.cloud?.[id]
    )
  )
    throw Error(result.error || "Không đồng bộ được dữ liệu. Hãy thử lại.");
  if (s.cloud?.[id] && result.local)
    throw Error("Chưa kết nối được cơ sở dữ liệu.");
  return result;
}
export function mergeAttendance(s: State, id: string, data: Snapshot) {
  if (data.local || data.missing) return;
  const owner = data.owner || s.cloud?.[id]?.owner;
  const existing = s.events.find((e) => e.id === id);
  if (data.fragment && !owner) {
    const event = fromLink(id, data.fragment);
    if (!event) return;
    if (existing) Object.assign(existing, event);
    else s.events.unshift(event);
  }
  const e = s.events.find((v) => v.id === id);
  if (!e) return;
  e.status = data.hidden ? "hidden" : "published";
  (s.cloud ??= {})[id] = { owner, count: data.count ?? 0 };
  if (!data.rows) return;
  const old = s.registrations.filter((r) => r.eventId === id);
  s.registrations = s.registrations.filter((r) => r.eventId !== id);
  for (const row of data.rows) {
    const userId = row.mine ? student : row.ticket;
    const attended = row.attended ? Date.parse(row.attended) : undefined;
    s.registrations.push({
      eventId: id,
      userId,
      ref: row.ref,
      ticket: row.ticket,
      attended,
      challenge: old.find((r) => r.ticket === row.ticket)?.challenge,
    });
    for (const eventName of ["register", "attend"] as const) {
      if (eventName === "attend" && !attended) continue;
      const logId = row.ticket + ":" + eventName;
      if (!s.logs.some((l) => l.id === logId))
        s.logs.push({
          id: logId,
          sessionId: row.mine ? s.session : row.ticket,
          userId,
          eventId: id,
          eventName,
          timestamp:
            eventName === "register" ? Date.parse(row.registered) : attended!,
          referralCode: row.ref,
        });
    }
  }
}
export const ticketCode = (id?: string) =>
  id ? "Vé " + id.slice(0, 8).toUpperCase() : "SV01";
export const syncError = (error: unknown) =>
  error instanceof Error && error.name === "Error"
    ? error.message
    : "Chưa thể đồng bộ. Vui lòng thử lại.";
