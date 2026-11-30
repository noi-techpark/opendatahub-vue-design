import { decimateMinMax as h } from "./decimate.js";
const v = (t) => t.filter((e) => Number.isFinite(e.t) && Number.isFinite(e.value)), d = (t) => t.filter((e) => Number.isFinite(e.t)), a = (t, e) => {
  let l = 0, n = t.length;
  for (; l < n; ) {
    const o = l + n >> 1;
    t[o].t < e ? l = o + 1 : n = o;
  }
  return l;
}, g = (t, e) => a(t, e.to + 1) - a(t, e.from), x = (t, e) => {
  const l = 2 * e * 1e3;
  if (t.length < 2) return l;
  const n = new Float64Array(t.length - 1);
  for (let o = 1; o < t.length; o++)
    n[o - 1] = t[o].t - t[o - 1].t;
  return n.sort(), Math.max(l, 3 * n[n.length - 1 >> 1]);
}, f = (t, e, l) => t.value + (e.value - t.value) * (l - t.t) / (e.t - t.t), M = (t, e, l) => {
  const n = a(t, e.from), o = a(t, e.to + 1), r = t.slice(n, o), i = t[n - 1], u = t[o], s = r[0] ?? u, c = r[r.length - 1] ?? i;
  return i != null && s != null && s.t - i.t <= l && r.unshift({
    t: e.from,
    value: f(i, s, e.from)
  }), u != null && c != null && u.t - c.t <= l && r.push({ t: e.to, value: f(c, u, e.to) }), r;
}, F = (t, e, l) => {
  const n = [];
  let o = !1, r = 0;
  for (let i = 1; i <= t.length; i++) {
    if (i < t.length && t[i].t - t[i - 1].t <= e)
      continue;
    const u = t.slice(r, i), s = Math.max(1, Math.round(l * u.length / t.length)), c = h(u, s);
    c.points.length > 0 && n.push(c.points), o ||= c.decimated, r = i;
  }
  return { runs: n, decimated: o };
}, b = (t, e, l, n = 1) => t.map(
  (o) => o.map((r, i) => `${i === 0 ? "M" : "L"}${e(r.t).toFixed(n)} ${l(r.value).toFixed(n)}`).join("") + (o.length === 1 ? "h0" : "")
).join(""), w = (t) => {
  let e = 1 / 0, l = -1 / 0;
  for (const n of t)
    n.value < e && (e = n.value), n.value > l && (l = n.value);
  return { min: e, max: l };
}, y = () => {
  const t = /* @__PURE__ */ new WeakMap();
  return (e, l, n) => {
    const o = t.get(e);
    if (o != null && o.key === l) return o.value;
    const r = n();
    return t.set(e, { key: l, value: r }), r;
  };
};
export {
  M as clipToRange,
  g as countInRange,
  y as createArrayMemo,
  w as extent,
  v as finiteNumbers,
  d as finiteTimes,
  x as gapThreshold,
  b as linePath,
  F as lineRuns,
  a as lowerBound
};
