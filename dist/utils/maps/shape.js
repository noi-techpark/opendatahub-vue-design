import { bboxOfPositions as y, flattenPositions as P } from "./geo.js";
import { parseWkt as v, toWkt as g } from "./wkt.js";
const l = { characters: 5e3, vertices: 250, polygons: 10, decimals: 5, tolerance: 5e-4 };
function w(e) {
  if (/^\s*SRID\s*=/i.test(e)) return { error: "srid" };
  const o = v(e);
  if (o.error) return { error: o.error };
  const { geometry: t } = o;
  return t.type === "Polygon" || t.type === "MultiPolygon" ? { shape: t } : { error: "unsupported" };
}
const d = (e) => e.type === "Polygon" ? [e.coordinates] : e.coordinates, u = (e) => d(e).reduce((o, t) => o + t.reduce((n, r) => n + r.length, 0), 0), L = (e) => d(e).reduce((o, t) => o + t.reduce((n, r) => n + Math.max(0, r.length - 1), 0), 0);
function O(e) {
  return y(P(e.coordinates));
}
function V([e, o, t, n]) {
  return { type: "Polygon", coordinates: [[[e, o], [t, o], [t, n], [e, n], [e, o]]] };
}
function W(e) {
  if (d(e).length > l.polygons) return "tooManyPolygons";
  if (u(e) > l.vertices) return "tooManyVertices";
  if (g(e, l.decimals).length > l.characters) return "tooLong";
}
const h = (e) => [Number(e[0].toFixed(l.decimals)), Number(e[1].toFixed(l.decimals))];
function M([e, o], [t, n], [r, c]) {
  const i = r - t, a = c - n, s = i * i + a * a, f = s === 0 ? 0 : Math.max(0, Math.min(1, ((e - t) * i + (o - n) * a) / s));
  return Math.hypot(e - (t + f * i), o - (n + f * a));
}
function m(e, o) {
  const t = new Uint8Array(e.length);
  t[0] = t[e.length - 1] = 1;
  const n = [[0, e.length - 1]];
  for (; n.length; ) {
    const [r, c] = n.pop();
    let i = -1, a = o;
    for (let s = r + 1; s < c; s++) {
      const f = M(e[s], e[r], e[c]);
      f > a && (a = f, i = s);
    }
    i < 0 || (t[i] = 1, n.push([r, i], [i, c]));
  }
  return e.filter((r, c) => t[c]);
}
function k(e, o) {
  const t = e.slice(0, -1);
  let n = 0, r = -1;
  for (let s = 1; s < t.length; s++) {
    const f = Math.hypot(t[s][0] - t[0][0], t[s][1] - t[0][1]);
    f > r && (r = f, n = s);
  }
  if (n === 0) return;
  const c = m(t.slice(0, n + 1), o), i = m([...t.slice(n), t[0]], o), a = [...c, ...i.slice(1, -1)];
  return a.length < 3 ? void 0 : [...a, a[0]];
}
function b(e, o) {
  const t = [];
  for (const n of e) {
    const r = n.map((c) => k(c.map(h), o));
    r[0] && t.push(r.filter((c) => c !== void 0));
  }
  return t;
}
const p = (e) => e.length === 1 ? { type: "Polygon", coordinates: e[0] } : { type: "MultiPolygon", coordinates: e };
function F(e) {
  const o = u(e);
  if (d(e).length > l.polygons) return { simplified: !1, from: o, to: o, error: "tooManyPolygons" };
  const t = p(d(e).map((c) => c.map((i) => i.map(h)))), n = g(t, l.decimals);
  if (u(t) <= l.vertices && n.length <= l.characters)
    return { shape: t, wkt: n, simplified: !1, from: o, to: u(t) };
  let r = l.tolerance;
  for (; r <= 90; ) {
    const c = b(d(t), r);
    if (!c.length) return { simplified: !1, from: o, to: 0, error: "collapsed" };
    const i = p(c), a = g(i, l.decimals), s = u(i);
    if (s <= l.vertices && a.length <= l.characters) return { shape: i, wkt: a, simplified: s < o, from: o, to: s };
    r *= 2;
  }
  return { simplified: !1, from: o, to: o, error: o > l.vertices ? "tooManyVertices" : "tooLong" };
}
export {
  O as bboxOf,
  L as distinctVertices,
  w as parseShape,
  d as polygonsOf,
  V as rectangle,
  l as shapeLimits,
  F as simplifyShape,
  W as validateShape,
  u as vertexCount
};
