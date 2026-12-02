import { decimateMinMax as d } from "./decimate.js";
const g = (t) => t.filter((e) => Number.isFinite(e.t) && Number.isFinite(e.value)), x = (t) => t.filter((e) => Number.isFinite(e.t)), h = (t, e) => {
  let l = 0, n = t.length;
  for (; l < n; ) {
    const o = l + n >> 1;
    t[o].t < e ? l = o + 1 : n = o;
  }
  return l;
}, M = (t, e) => h(t, e.to + 1) - h(t, e.from), F = (t, e) => {
  const l = 2 * e * 1e3;
  if (t.length < 2) return l;
  const n = new Float64Array(t.length - 1);
  for (let o = 1; o < t.length; o++)
    n[o - 1] = t[o].t - t[o - 1].t;
  return n.sort(), Math.max(l, 3 * n[n.length - 1 >> 1]);
}, $ = (t, e, l) => t.value + (e.value - t.value) * (l - t.t) / (e.t - t.t), b = (t, e, l) => {
  const { threshold: n, valueBetween: o } = l, r = h(t, e.from), c = h(t, e.to + 1), s = t.slice(r, c), i = t[r - 1], u = t[c], a = s[0] ?? u, f = s[s.length - 1] ?? i;
  return i != null && a != null && a.t - i.t <= n && s.unshift({ t: e.from, value: o(i, a, e.from) }), u != null && f != null && u.t - f.t <= n && s.push({ t: e.to, value: o(f, u, e.to) }), s;
}, w = (t, e, l) => {
  const n = [];
  let o = !1, r = 0;
  for (let c = 1; c <= t.length; c++) {
    if (c < t.length && t[c].t - t[c - 1].t <= e)
      continue;
    const s = t.slice(r, c), i = Math.max(1, Math.round(l * s.length / t.length)), u = d(s, i);
    u.points.length > 0 && n.push(u.points), o ||= u.decimated, r = c;
  }
  return { runs: n, decimated: o };
}, m = (t, e, l, n, o) => t.map((r) => r.map((s, i) => {
  const u = e(s.t).toFixed(n), a = l(s.value).toFixed(n);
  return i === 0 ? `M${u} ${a}` : o(u, a);
}).join("") + (r.length === 1 ? "h0" : "")).join(""), y = (t, e, l, n = 1) => m(t, e, l, n, (o, r) => `L${o} ${r}`), N = (t, e, l, n = 1) => m(t, e, l, n, (o, r) => `H${o}V${r}`), P = (t) => {
  let e = 1 / 0, l = -1 / 0;
  for (const n of t)
    n.value < e && (e = n.value), n.value > l && (l = n.value);
  return { min: e, max: l };
}, I = () => {
  const t = /* @__PURE__ */ new WeakMap();
  return (e, l, n) => {
    const o = t.get(e);
    if (o != null && o.key === l) return o.value;
    const r = n();
    return t.set(e, { key: l, value: r }), r;
  };
};
export {
  b as clipToRange,
  M as countInRange,
  I as createArrayMemo,
  P as extent,
  g as finiteNumbers,
  x as finiteTimes,
  F as gapThreshold,
  $ as interpolate,
  y as linePath,
  w as lineRuns,
  h as lowerBound,
  N as stepPath
};
