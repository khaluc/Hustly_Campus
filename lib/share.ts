import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";
import { z } from "zod";
import { briefSchema, planSchema, publish, type Activity } from "./model";

// Only fields shown on a published page may travel with a public link.
// The same public snapshot can be persisted for cross-device attendance.
const briefKeys = [
  "topic",
  "goal",
  "audience",
  "level",
  "organizerId",
  "format",
  "location",
  "duration",
  "start",
  "capacity",
] as const;
const planKeys = [
  "title",
  "summary",
  "agenda",
  "prerequisites",
  "outcomes",
  "next",
] as const;
function encode(values: unknown[]) {
  const bytes = deflateSync(strToU8(JSON.stringify(values)), { level: 8 });
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
export function fragment(e: Activity, includeSeed = false) {
  if (
    (!includeSeed && /^hd-\d+$/.test(e.id)) ||
    e.origin !== "internal" ||
    e.status !== "published"
  )
    return "";
  const fields = [...briefKeys, ...planKeys].map((k) => e[k]);
  const full = encode([...fields, e.kind, e.registrationDeadline]);
  // Keep an upper bound for the QR. Long public descriptions can travel via copy.
  return "#workshop=" + full;
}
export function fromLink(id: string, hash: string) {
  if (
    !/^(?:[a-z0-9-]{1,64}-[a-f0-9]{8}|hd-\d+)$/.test(id) ||
    !/^#workshop=[A-Za-z0-9_-]{8,48000}$/.test(hash)
  )
    return;
  try {
    const bytes = Uint8Array.from(
      atob(hash.slice(10).replaceAll("-", "+").replaceAll("_", "/")),
      (v) => v.charCodeAt(0),
    );
    const raw = inflateSync(bytes, { out: new Uint8Array(48000) });
    const fields = z
      .array(z.union([z.string(), z.number()]))
      .refine((values) =>
        [
          briefKeys.length + planKeys.length,
          briefKeys.length + planKeys.length + 2,
        ].includes(values.length),
      )
      .parse(JSON.parse(strFromU8(raw)));
    const record = Object.fromEntries(
      [...briefKeys, ...planKeys].map((key, i) => [key, fields[i]]),
    );
    const extras = fields.slice(briefKeys.length + planKeys.length);
    const b = briefSchema.parse({
      ...record,
      budget: "",
      eventType: extras[0],
      closeAt: extras[1],
    });
    if (b.closeAt && Date.parse(b.closeAt) > Date.parse(b.start + ":00+07:00"))
      return;
    const plan = planSchema.parse({
      ...Object.fromEntries(planKeys.map((k) => [k, record[k]])),
      promo: "Chưa xác minh",
      mentorCriteria: "Chưa xác minh",
    });
    return { ...publish(b, plan, id), lastVerifiedAt: null };
  } catch {
    return;
  }
}
