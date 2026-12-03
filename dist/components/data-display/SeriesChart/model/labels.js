import { lowerBound as i, countInRange as l } from "./lines.js";
import { decimalsOf as c } from "./scales.js";
const m = (t, n, e = 2) => new Intl.NumberFormat(n, { maximumFractionDigits: e }).format(t), d = (t, n, e) => {
  const o = m(t, e);
  return n ? `${o} ${n}` : o;
}, k = (t, n, e) => m(t, e, c(n)), x = (t) => t.kind === "number" && t.unit ? t.unit : void 0, y = (t, n, e, o) => {
  const r = v(t, n);
  if (r == null) return { latest: "–" };
  if (r.kind === "string") return { latest: r.latest.value };
  const a = t.kind === "number" ? t.unit : "", s = (u) => d(u, a, e);
  return { latest: s(r.latest.value), range: o("legendRange", { min: s(r.min), max: s(r.max) }) };
}, w = (t) => t.error ? "error" : t.series.length === 0 ? "no-series" : t.series.some((e) => l(e.points, t.range) > 0) ? "ready" : t.loading ? "loading" : "empty", f = (t, n) => {
  const e = i(t, n.from), o = i(t, n.to + 1);
  if (o <= e) return;
  let r = 1 / 0, a = -1 / 0;
  const s = t.slice(e, o);
  for (const u of s)
    r = Math.min(r, u.value), a = Math.max(a, u.value);
  return {
    kind: "number",
    count: o - e,
    min: r,
    max: a,
    latest: s[s.length - 1]
  };
}, g = (t, n) => {
  const e = i(t, n.from), o = i(t, n.to + 1);
  if (o <= e) return;
  const r = /* @__PURE__ */ new Set(), a = t.slice(e, o);
  for (const s of a) r.add(s.value);
  return {
    kind: "string",
    count: o - e,
    values: [...r].sort(),
    latest: a[a.length - 1]
  };
}, v = (t, n) => t.kind === "number" ? f(t.points, n) : g(t.points, n);
export {
  w as chartState,
  m as formatNumber,
  k as formatTick,
  d as formatValue,
  y as legendValues,
  v as summarize,
  f as summarizeNumbers,
  x as unitText
};
