import { holdsOnBothBasemaps as h } from "./colors.js";
import { bboxOfShape as y, centerOfBbox as b } from "./geo.js";
const g = (e) => "geometry" in e;
function m(e) {
  return e.normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").toLowerCase();
}
function I(e) {
  return e.map((t) => {
    const i = g(t), s = i ? y(t.geometry) : [t.lng, t.lat, t.lng, t.lat];
    return {
      source: t,
      id: t.id,
      layerId: t.kind ?? "",
      recordId: t.id,
      label: t.label,
      haystack: m(t.label),
      isShape: i,
      position: i ? b(s) : [t.lng, t.lat],
      bbox: s
    };
  });
}
const u = (e, t) => `${e}:${t}`;
function F(e, t, i, s) {
  const c = [];
  for (const n of i) {
    const r = u(e, n.id), p = n.state === "dimmed" || n.state === "stale" || n.state === "inactive" || void 0, l = n.geometry, o = l.type !== "Point", a = o ? { id: r, label: n.title, kind: t, geometry: l, dimmed: p, properties: n.properties } : { id: r, label: n.title, kind: t, lng: l.coordinates[0], lat: l.coordinates[1], initial: s, dimmed: p, properties: n.properties }, d = o ? y(l) : [a.lng, a.lat, a.lng, a.lat];
    c.push({
      source: a,
      id: r,
      layerId: e,
      recordId: n.id,
      parentId: n.parentId,
      titleLang: n.titleLang,
      state: n.state,
      label: n.title,
      haystack: m(n.title),
      isShape: o,
      position: o ? b(d) : [a.lng, a.lat],
      bbox: d
    });
  }
  return c;
}
function S(e, t) {
  const { source: i } = e, s = !e.isShape;
  return {
    layerId: e.layerId,
    id: e.recordId,
    title: e.label,
    titleLang: e.titleLang,
    kind: i.kind ?? t,
    properties: i.properties ?? {},
    geometry: s ? { type: "Point", coordinates: [i.lng, i.lat] } : i.geometry,
    parentId: e.parentId,
    state: e.state ?? (i.dimmed ? "dimmed" : void 0)
  };
}
function v(e, t, i = {}) {
  const s = [], c = [];
  for (const n of e) {
    const { source: r, id: p, isShape: l } = n, o = { id: p };
    if (i.withLayer && (o.layer = n.layerId), r.kind && (o.kind = r.kind), r.dimmed && (o.dimmed = !0), l) {
      r.kind && (o.color = t.shape(r.kind));
      const a = i.style?.(n);
      a?.color && h(a.color) && (o.color = a.color), (a?.state === "dimmed" || a?.state === "inactive") && (o.dimmed = !0), c.push({ type: "Feature", geometry: r.geometry, properties: o });
    } else {
      const a = r;
      a.kind && (o.color = t.pin(a.kind));
      const d = i.style?.(n);
      d?.color && (o.color = d.color), d?.state && (o.state = d.state), (d?.state === "dimmed" || d?.state === "inactive") && (o.dimmed = !0), d?.label && (o.label = d.label), d?.bearing !== void 0 && (o.bearing = d.bearing);
      const f = a.initial ?? (a.kind ? t.initial(a.kind) : void 0);
      f && (o.initial = f), s.push({ type: "Feature", geometry: { type: "Point", coordinates: [a.lng, a.lat] }, properties: o });
    }
  }
  return { points: { type: "FeatureCollection", features: s }, shapes: { type: "FeatureCollection", features: c } };
}
function L(e) {
  let t;
  for (const { bbox: i } of e)
    t = t ? [Math.min(t[0], i[0]), Math.min(t[1], i[1]), Math.max(t[2], i[2]), Math.max(t[3], i[3])] : [...i];
  return t;
}
function O([e, t], [i, s, c, n]) {
  return e >= i && e <= c && t >= s && t <= n;
}
function B([e, t], [i, s]) {
  return (e - i) ** 2 + (t - s) ** 2;
}
function M(e, t, i) {
  const s = m(t.trim()), c = [], n = [];
  for (const l of e) {
    const o = l.haystack.indexOf(s);
    o === 0 ? c.push(l) : o > 0 && n.push(l);
  }
  const r = (l, o) => l.label.localeCompare(o.label), p = [...c.sort(r), ...n.sort(r)];
  return { items: p.slice(0, i), total: p.length };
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
