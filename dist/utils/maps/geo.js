function x(n) {
  if (!n.length) return;
  let [t, i, u, c] = [1 / 0, 1 / 0, -1 / 0, -1 / 0];
  for (const [r, o] of n)
    t = Math.min(t, r), u = Math.max(u, r), i = Math.min(i, o), c = Math.max(c, o);
  return [t, i, u, c];
}
function d(n) {
  return n.type === "Point" ? [n.coordinates] : n.type === "LineString" ? n.coordinates : n.coordinates.flat();
}
function M(n) {
  return Array.isArray(n) ? typeof n[0] == "number" ? [n] : n.flatMap(M) : [];
}
function P(n) {
  return x(M(n.coordinates));
}
function b([n, t, i, u]) {
  return [(n + i) / 2, (t + u) / 2];
}
function I(n) {
  return x(d(n));
}
function v([n, t, i, u]) {
  return {
    type: "Polygon",
    coordinates: [[[n, t], [i, t], [i, u], [n, u], [n, t]]]
  };
}
function y([n, t], i) {
  const u = (o) => {
    let e = !1;
    for (let f = 0, s = o.length - 1; f < o.length; s = f++) {
      const [a, l] = o[f], [h, p] = o[s];
      l > t != p > t && n < (h - a) * (t - l) / (p - l) + a && (e = !e);
    }
    return e;
  }, [c, ...r] = i.coordinates;
  return !!c && u(c) && !r.some(u);
}
function g(n, t) {
  return t.type === "Polygon" ? y(n, t) : t.coordinates.some((i) => y(n, { coordinates: i }));
}
function O(n, t, i = x(M(t.coordinates))) {
  const [u, c, r, o] = i;
  return n.filter((e) => e.lng >= u && e.lng <= r && e.lat >= c && e.lat <= o && g([e.lng, e.lat], t));
}
const w = (n, t = 6) => Number(n.toFixed(t));
function j(n) {
  const t = [...new Map(n.map((r) => [`${r[0]},${r[1]}`, r])).values()].sort((r, o) => r[0] - o[0] || r[1] - o[1]);
  if (t.length < 3) return;
  const i = (r, o, e) => (o[0] - r[0]) * (e[1] - r[1]) - (o[1] - r[1]) * (e[0] - r[0]), u = (r) => {
    const o = [];
    for (const e of r) {
      for (; o.length >= 2 && i(o[o.length - 2], o[o.length - 1], e) <= 0; ) o.pop();
      o.push(e);
    }
    return o.pop(), o;
  }, c = [...u(t), ...u([...t].reverse())];
  return c.length < 3 ? void 0 : [...c, c[0]];
}
function m([n, t], i, u) {
  const c = 512 * 2 ** i, r = u / 2, o = (n + 180) / 360 * c, e = Math.sin(t * Math.PI / 180), f = (0.5 - Math.log((1 + e) / (1 - e)) / (4 * Math.PI)) * c, s = (l) => l / c * 360 - 180, a = (l) => {
    const h = Math.PI - 2 * Math.PI * l / c;
    return 180 / Math.PI * Math.atan(0.5 * (Math.exp(h) - Math.exp(-h)));
  };
  return [s(o - r), a(f + r), s(o + r), a(f - r)].map((l) => Number(l.toFixed(6)));
}
export {
  I as bboxOfGeometry,
  x as bboxOfPositions,
  P as bboxOfShape,
  v as bboxToPolygon,
  b as centerOfBbox,
  m as clusterCell,
  j as convexHull,
  M as flattenPositions,
  y as inPolygon,
  g as inShape,
  d as positionsOf,
  w as round,
  O as withinArea
};
