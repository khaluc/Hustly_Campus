import { campuses, clubs, slug } from "./model";

type CampusRecord = (typeof campuses)[number];
export function matchesField(c: CampusRecord, field: string) {
  const text = (c.name + " " + c.fields)
    .toLocaleLowerCase("vi")
    .replace(/[^\p{L}]+/gu, " ");
  return (" " + text + " ").includes(" " + field.toLocaleLowerCase("vi") + " ");
}
export const locations = [...new Set(campuses.map((c) => c.city))].sort(
  (a, b) => a.localeCompare(b, "vi"),
);
const normalize = (v: string) =>
  slug(v)
    .replace(/(^|-)dai-hoc(?=-|$)/g, "$1dh")
    .replace(/(^|-)hoc-vien(?=-|$)/g, "$1hv")
    .replace(/(^|-)quoc-gia(?=-|$)/g, "$1qg")
    .replaceAll("thanh-pho-", "tp-")
    .replaceAll("ho-chi-minh", "hcm")
    .replaceAll("tp-hcm", "tphcm")
    .replaceAll("dh-qg", "dhqg");
const locationKeys = new Set([
  ...locations.map(normalize),
  "hcm",
  "hn",
  "sai-gon",
]);
const index = campuses.map((c) => {
  const city =
    c.city === "TP. Hồ Chí Minh"
      ? "TPHCM HCM Sài Gòn"
      : c.city === "Hà Nội"
        ? "HN"
        : "";
  const names = normalize([c.name, c.code, c.aliases].join(" "));
  const search = [
    names,
    normalize(
      c.city +
        " " +
        city +
        " " +
        c.fields +
        " " +
        clubs
          .filter((v) => v.campus.id === c.id)
          .map((v) => v.name)
          .join(" "),
    ),
  ].join("-");
  const keys = [
    c.code,
    c.id,
    ...c.aliases.split(" ").filter((v) => /^[A-Z0-9]{2,}$/.test(v)),
  ]
    .map(slug)
    .filter(Boolean);
  return { c, names, search, keys };
});
export function findCampuses(query: string) {
  const q = normalize(query);
  if (!q) return campuses;
  const terms = q.split("-").filter(Boolean);
  const compact = q.replaceAll("-", "");
  if (q === "hv")
    return campuses.filter((c) => /^(Học viện|Nhạc viện)/.test(c.name));
  if (q === "dh") return campuses.filter((c) => c.type === "Đại học");
  if (q === "ai" || q === "y")
    return campuses.filter((c) => matchesField(c, q));
  if (locationKeys.has(q)) {
    const city =
      q === "hn" ? "ha-noi" : q === "hcm" || q === "sai-gon" ? "tphcm" : q;
    return campuses.filter((c) => normalize(c.city) === city);
  }
  const exact = index.filter((row) => row.keys.includes(q));
  if (exact.length && q.length >= 3 && !q.includes("-"))
    return exact.map((row) => row.c);
  const score = ({ keys, names }: (typeof index)[number]) =>
    keys.includes(q) ? 0 : names.includes(q) ? 1 : 2;
  return index
    .filter(
      ({ search }) =>
        ("-" + search).includes("-" + q) ||
        (q.length > 3 && search.replaceAll("-", "").includes(compact)) ||
        terms.every((token) =>
          search.split("-").some((word) => word.startsWith(token)),
        ),
    )
    .sort((a, b) => score(a) - score(b))
    .map(({ c }) => c);
}
