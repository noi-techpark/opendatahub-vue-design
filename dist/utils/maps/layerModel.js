import { toRaw as g } from "vue";
import { allLayers as m, defaultCalloutMinZoom as P } from "./contract.js";
import { sceneFeatures as I, layerSceneFeatures as w } from "./features.js";
const h = /* @__PURE__ */ new WeakMap();
function v(l, t, a) {
  const i = g(a), r = h.get(i) ?? /* @__PURE__ */ new Map();
  h.set(i, r);
  const s = `${l}\0${t}`, o = r.get(s);
  if (o) return o;
  const d = w(l, t, a);
  return r.set(s, d), d;
}
const k = (l) => (l.trim()[0] ?? "").toUpperCase();
function b(l, t) {
  const a = { ...t };
  for (const i of l) {
    const r = i.kind ?? i.id;
    a[r] = {
      color: i.color ?? t?.[r]?.color,
      label: t?.[r]?.label ?? i.title,
      initial: i.initial ?? t?.[r]?.initial ?? k(i.title)
    };
  }
  return a;
}
function C(l, t, a, i) {
  const r = l.kind ?? l.id;
  return {
    id: `mapview-tiles-${l.id}`,
    layerId: l.id,
    url: t.url,
    layers: t.layers,
    minzoom: t.minzoom,
    maxzoom: t.maxzoom,
    bounds: t.bounds,
    kind: r,
    idProperty: t.idProperty ?? "id",
    ...t.recordIdProperty ? { recordIdProperty: t.recordIdProperty } : {},
    labelProperty: t.titleProperty,
    titleLangProperty: t.titleLangProperty,
    clustering: t.serverClustering ? {} : !1,
    sendClustering: !!t.serverClustering,
    tileProps: t.tileProperties,
    filter: t.filter,
    keys: a.map((s) => ({ id: s.id, kind: s.kind ?? s.id, hidden: i.has(s.id) }))
  };
}
function $(l, t, a, i) {
  const r = m(l), s = (e) => !t || t.includes(e.id), o = { features: [], parts: [], live: [], tiles: [], kinds: b(r, a), layers: [], specs: new Map(r.map((e) => [e.id, e])) }, d = (e, n) => {
    const c = e.kind ?? e.id;
    return { id: e.id, kind: c, title: e.title, initial: o.kinds[c]?.initial ?? k(e.title), source: n };
  };
  for (const e of r) {
    const n = e.source;
    if (!n || !s(e)) continue;
    const c = m(e.children ?? []);
    if (n.type === "tiles") {
      const p = new Set(c.filter((f) => !s(f)).map((f) => f.id));
      if (c.length && c.every((f) => p.has(f.id))) continue;
      o.tiles.push(C(e, n, c, p)), c.length || o.layers.push(d(e, "tiles"));
      for (const f of c) p.has(f.id) || o.layers.push(d(f, "tiles"));
      continue;
    }
    const y = e.kind ?? e.id, u = v(e.id, y, i?.get(e.id) ?? n.features);
    o.layers.push(d(e, n.type)), n.type === "live" ? o.live.push({ layerId: e.id, kind: y, features: u, ...n.marker === "callout" ? { callout: { minZoom: n.calloutMinZoom ?? P } } : {} }) : (o.features.push(...u), o.parts.push(u));
  }
  return o;
}
function z(l, t, a, i) {
  const r = I([...l, ...t]), s = [], o = /* @__PURE__ */ new Set();
  for (const e of r) {
    if (e.isShape && !e.source.kind || o.has(e.layerId)) continue;
    o.add(e.layerId);
    const n = e.layerId;
    s.push({ id: n, kind: n, title: i?.[n]?.label ?? n, initial: i?.[n]?.initial ?? e.source.initial ?? "", source: "features" });
  }
  const d = a.map((e, n) => ({ ...e, id: `mapview-tiles-${n}`, layerId: e.kind ?? `tiles-${n}`, idProperty: e.idProperty ?? "id", sendClustering: !0 }));
  for (const e of d)
    o.has(e.layerId) || (o.add(e.layerId), s.push({ id: e.layerId, kind: e.kind ?? "", title: i?.[e.kind ?? ""]?.label ?? e.layerId, initial: e.initial ?? i?.[e.kind ?? ""]?.initial ?? "", source: "tiles" }));
  return { features: r, parts: [r], live: [], tiles: d, kinds: i ?? {}, layers: s, specs: /* @__PURE__ */ new Map() };
}
export {
  $ as compileLayers,
  z as compileLegacy
};
