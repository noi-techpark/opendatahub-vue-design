import { countInRange as s, lowerBound as i } from "./lines.js";
import { decimalsOf as m } from "./scales.js";
const c = (t, n, e = 2) => new Intl.NumberFormat(n, { maximumFractionDigits: e }).format(t), v = (t, n, e) => {
  const o = c(t, e);
  return n ? `${o} ${n}` : o;
}, k = (t, n, e) => c(t, e, m(n)), d = (t, n) => t || n("unitless"), x = (t, n) => {
  const e = t.forecast ? n("legendForecast", { label: t.label }) : t.label, o = t.detail ? n("legendDetail", { label: e, detail: t.detail }) : e, r = t.kind === "number" ? d(t.unit, n) : void 0;
  return {
    label: e,
    detail: t.detail,
    unit: r,
    name: o,
    title: r ? n("legendUnit", { name: o, unit: r }) : o
  };
}, y = (t) => t.error ? "error" : t.series.length === 0 ? "no-series" : t.series.some((e) => s(e.points, t.range) > 0) ? "ready" : t.loading ? "loading" : "empty", f = (t, n) => {
  const e = i(t, n.from), o = i(t, n.to + 1);
  if (o <= e) return;
  let r = 1 / 0, a = -1 / 0;
  const l = t.slice(e, o);
  for (const u of l)
    r = Math.min(r, u.value), a = Math.max(a, u.value);
  return {
    kind: "number",
    count: o - e,
    min: r,
    max: a,
    latest: l[l.length - 1]
  };
}, b = (t, n) => {
  const e = i(t, n.from), o = i(t, n.to + 1);
  if (o <= e) return;
  const r = /* @__PURE__ */ new Set(), a = t.slice(e, o);
  for (const l of a) r.add(l.value);
  return {
    kind: "string",
    count: o - e,
    values: [...r].sort(),
    latest: a[a.length - 1]
  };
}, I = (t, n) => t.kind === "number" ? f(t.points, n) : b(t.points, n);
export {
  y as chartState,
  c as formatNumber,
  k as formatTick,
  v as formatValue,
  x as legendText,
  I as summarize,
  f as summarizeNumbers,
  d as unitName
};
