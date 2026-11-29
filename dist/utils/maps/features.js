import { holdsOnBothBasemaps as h } from "./colors.js";
import { bboxOfShape as y, centerOfBbox as b } from "./geo.js";
const g = (e) => "geometry" in e;
function m(e) {
  return e.normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").toLowerCase();
}
function I(e) {
  return e.map((t) => {
    const i = g(t), a = i ? y(t.geometry) : [t.lng, t.lat, t.lng, t.lat];
    return {
      source: t,
      id: t.id,
      layerId: t.kind ?? "",
      recordId: t.id,
      label: t.label,
      haystack: m(t.label),
      isShape: i,
      position: i ? b(a) : [t.lng, t.lat],
      bbox: a
    };
  });
}
const u = (e, t) => `${e}:${t}`;
function F(e, t, i) {
  const a = [];
  for (const o of i) {
    const r = u(e, o.id), l = o.state === "dimmed" || o.state === "stale" || o.state === "inactive" || void 0, c = o.geometry, d = c.type !== "Point", n = d ? { id: r, label: o.title, kind: t, geometry: c, dimmed: l, properties: o.properties } : { id: r, label: o.title, kind: t, lng: c.coordinates[0], lat: c.coordinates[1], dimmed: l, properties: o.properties }, s = d ? y(c) : [n.lng, n.lat, n.lng, n.lat];
    a.push({
      source: n,
      id: r,
      layerId: e,
      recordId: o.id,
      parentId: o.parentId,
      titleLang: o.titleLang,
      state: o.state,
      label: o.title,
      haystack: m(o.title),
      isShape: d,
      position: d ? b(s) : [n.lng, n.lat],
      bbox: s
    });
  }
  return a;
}
function S(e, t) {
  const { source: i } = e, a = !e.isShape;
  return {
    layerId: e.layerId,
    id: e.recordId,
    title: e.label,
    titleLang: e.titleLang,
    kind: i.kind ?? t,
    properties: i.properties ?? {},
    geometry: a ? { type: "Point", coordinates: [i.lng, i.lat] } : i.geometry,
    parentId: e.parentId,
    state: e.state ?? (i.dimmed ? "dimmed" : void 0)
  };
}
function v(e, t, i = {}) {
  const a = [], o = [];
  for (const r of e) {
    const { source: l, id: c, isShape: d } = r, n = { id: c };
    if (i.withLayer && (n.layer = r.layerId), l.kind && (n.kind = l.kind), l.dimmed && (n.dimmed = !0), d) {
      l.kind && (n.color = t.shape(l.kind));
      const s = i.style?.(r);
      s?.color && h(s.color) && (n.color = s.color), (s?.state === "dimmed" || s?.state === "inactive") && (n.dimmed = !0), o.push({ type: "Feature", geometry: l.geometry, properties: n });
    } else {
      const s = l;
      s.kind && (n.color = t.pin(s.kind));
      const p = i.style?.(r);
      p?.color && (n.color = p.color), p?.state && (n.state = p.state), (p?.state === "dimmed" || p?.state === "inactive") && (n.dimmed = !0), p?.label && (n.label = p.label), p?.bearing !== void 0 && (n.bearing = p.bearing);
      const f = s.initial ?? (s.kind ? t.initial(s.kind) : void 0);
      f && (n.initial = f), a.push({ type: "Feature", geometry: { type: "Point", coordinates: [s.lng, s.lat] }, properties: n });
    }
  }
  return { points: { type: "FeatureCollection", features: a }, shapes: { type: "FeatureCollection", features: o } };
}
function L(e) {
  let t;
  for (const { bbox: i } of e)
    t = t ? [Math.min(t[0], i[0]), Math.min(t[1], i[1]), Math.max(t[2], i[2]), Math.max(t[3], i[3])] : [...i];
  return t;
}
function O([e, t], [i, a, o, r]) {
  return e >= i && e <= o && t >= a && t <= r;
}
function B([e, t], [i, a]) {
  return (e - i) ** 2 + (t - a) ** 2;
}
function M(e, t, i) {
  const a = m(t.trim()), o = [], r = [];
  for (const d of e) {
    const n = d.haystack.indexOf(a);
    n === 0 ? o.push(d) : n > 0 && r.push(d);
  }
  const l = (d, n) => d.label.localeCompare(n.label), c = [...o.sort(l), ...r.sort(l)];
  return { items: c.slice(0, i), total: c.length };
}
export {
  v as collectionsOf,
  B as distance2,
  m as fold,
  O as inBbox,
  g as isShape,
  u as layerKey,
  F as layerSceneFeatures,
  M as matchFeatures,
  S as recordOfScene,
  I as sceneFeatures,
  L as unionBbox
};
