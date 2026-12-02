import { CalendarDate as a } from "@internationalized/date";
const m = 864e5, s = (t) => new a(t.getFullYear(), t.getMonth() + 1, t.getDate()), g = (t) => `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
function u(t) {
  const e = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t ?? "");
  return e ? { hour: Number(e[1]), minute: Number(e[2]) } : void 0;
}
function h(t, e) {
  const { hour: r, minute: o } = u(e) ?? { hour: 0, minute: 0 };
  return new Date(t.year, t.month - 1, t.day, r, o);
}
const f = (t) => new Date(t.year, t.month - 1, t.day), l = (t) => new Date(t.year, t.month - 1, t.day, 23, 59, 59, 999), d = (t) => t ?? (typeof navigator < "u" ? navigator.language : "en"), n = { day: "numeric", month: "short", year: "numeric" }, c = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
function D(t, e) {
  return new Intl.DateTimeFormat(t, e ? { ...n, ...c } : n);
}
export {
  m as DAY_MS,
  h as atClock,
  g as clockOf,
  s as dayOf,
  l as endOfDay,
  D as formatter,
  u as parseClock,
  d as resolvedLocale,
  f as startOfDay
};
