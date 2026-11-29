import { pinHeight as a, pinWidth as u } from "./pinImage.js";
const p = 6, f = 39.5, $ = 30.5, y = 30.7162, R = 34.7162, T = 24.7162, h = 13, s = 4, M = 1.3, m = (t, n = s) => t > n ? n + 1 : t;
function g(t, n = h) {
  const r = f - p, o = Math.max(0, t * n - r), i = (r + o) / t;
  return { extra: o, height: a + o, band: i, font: Math.min(11, Math.round(i * 0.8)) };
}
function l(t, { maxBands: n = s, bandHeight: r = h } = {}) {
  return t < 2 ? a : g(m(t, n), r).height;
}
function C(t, n = {}) {
  return t < 2 ? Math.round(Math.hypot(u, a)) : Math.round(Math.hypot(u, l(t, n)) * (n.radiusMargin ?? M));
}
function b(t) {
  return t >= 999500 ? `${Number((t / 1e6).toFixed(1))}M` : t >= 1e4 ? `${Math.round(t / 1e3)}k` : String(t);
}
function F(t, n = s) {
  const o = t.filter((e) => e.count > 0).map((e, c) => ({ entry: e, index: c })).sort((e, c) => e.entry.count - c.entry.count || e.index - c.index).map(({ entry: e }) => e), i = o.slice(-n), d = o.length - i.length;
  return [...d ? [{ more: d }] : [], ...i.map((e) => ({ entry: e }))];
}
const H = (t) => t.more ? `+${t.more}` : `${t.entry.letter} ${b(t.entry.count)}`;
export {
  b as abbreviate,
  g as bandGeometry,
  F as bandRows,
  H as bandText,
  C as bandedRadius,
  m as bandsFor,
  h as defaultBandHeight,
  s as defaultMaxBands,
  M as defaultRadiusMargin,
  R as discCenterX,
  y as discCenterY,
  T as discRadius,
  p as headTop,
  f as patchTop,
  $ as splitY,
  l as tallestPin
};
