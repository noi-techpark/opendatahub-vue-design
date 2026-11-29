const a = [
  { unit: "minute", count: 1, approxMs: 6e4 },
  { unit: "minute", count: 5, approxMs: 3e5 },
  { unit: "minute", count: 15, approxMs: 9e5 },
  { unit: "minute", count: 30, approxMs: 18e5 },
  { unit: "hour", count: 1, approxMs: 36e5 },
  { unit: "hour", count: 3, approxMs: 108e5 },
  { unit: "hour", count: 6, approxMs: 216e5 },
  { unit: "hour", count: 12, approxMs: 432e5 },
  { unit: "day", count: 1, approxMs: 864e5 },
  { unit: "day", count: 2, approxMs: 1728e5 },
  { unit: "day", count: 7, approxMs: 6048e5 },
  { unit: "day", count: 14, approxMs: 12096e5 },
  { unit: "month", count: 1, approxMs: 2592e6 },
  { unit: "month", count: 3, approxMs: 78624e5 },
  { unit: "month", count: 6, approxMs: 157248e5 },
  { unit: "year", count: 1, approxMs: 31536e6 },
  { unit: "year", count: 2, approxMs: 63072e6 },
  { unit: "year", count: 5, approxMs: 15768e7 },
  { unit: "year", count: 10, approxMs: 31536e7 }
];
function m(n, t) {
  t.unit === "minute" ? n.setMinutes(n.getMinutes() + t.count) : t.unit === "hour" ? n.setHours(n.getHours() + t.count) : t.unit === "day" ? n.setDate(n.getDate() + t.count) : t.unit === "month" ? n.setMonth(n.getMonth() + t.count) : n.setFullYear(n.getFullYear() + t.count);
}
function M(n, t) {
  const o = new Date(n);
  return t.unit === "minute" ? (o.setSeconds(0, 0), o.setMinutes(Math.floor(o.getMinutes() / t.count) * t.count)) : t.unit === "hour" ? (o.setMinutes(0, 0, 0), o.setHours(Math.floor(o.getHours() / t.count) * t.count)) : t.unit === "day" ? o.setHours(0, 0, 0, 0) : t.unit === "month" ? (o.setDate(1), o.setHours(0, 0, 0, 0), o.setMonth(Math.floor(o.getMonth() / t.count) * t.count)) : (o.setMonth(0, 1), o.setHours(0, 0, 0, 0), o.setFullYear(Math.floor(o.getFullYear() / t.count) * t.count)), o;
}
function l(n, t, o) {
  const u = t - n, i = Math.max(2, o), e = a.find((s) => u / s.approxMs <= i - 1) ?? a[a.length - 1], c = [];
  if (!(u > 0)) return { values: Number.isFinite(n) ? [n] : [], unit: e.unit };
  const r = M(n, e);
  for (let s = 0; r.getTime() <= t && s < 1e3; s++)
    r.getTime() >= n && c.push(r.getTime()), m(r, e);
  return { values: c, unit: e.unit };
}
function h(n, t, o) {
  let u;
  t === "minute" || t === "hour" ? u = o <= 1.5 * 864e5 ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : t === "day" ? u = { day: "numeric", month: "short" } : t === "month" ? u = { month: "short", year: "numeric" } : u = { year: "numeric" };
  const i = new Intl.DateTimeFormat(n, u);
  return (e) => i.format(e);
}
function f(n, t) {
  const o = t.every((i) => {
    const e = new Date(i);
    return e.getHours() === 0 && e.getMinutes() === 0 && e.getSeconds() === 0 && e.getMilliseconds() === 0;
  }), u = new Intl.DateTimeFormat(n, o ? { dateStyle: "medium" } : { dateStyle: "medium", timeStyle: "short" });
  return (i) => u.format(i);
}
const p = (n) => n instanceof Date ? n.getTime() : typeof n == "number" ? n : new Date(n).getTime();
export {
  f as sampleFormatter,
  h as tickFormatter,
  l as timeTicks,
  p as toTimestamp
};
