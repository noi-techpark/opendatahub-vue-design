import { toRaw as P } from "vue";
import { allLayers as h, defaultCalloutMinZoom as I } from "./contract.js";
import { sceneFeatures as b, layerSceneFeatures as v } from "./features.js";
import { symbolGlyph as w } from "./symbols.js";
const k = /* @__PURE__ */ new WeakMap();
function C(e, t, a, n) {
  const o = P(a), s = k.get(o) ?? /* @__PURE__ */ new Map();
  k.set(o, s);
  const l = `${e}\0${t}\0${n ?? ""}`, d = s.get(l);
  if (d) return d;
  const i = v(e, t, a, n);
  return s.set(l, i), i;
}
const g = (e) => (e.trim()[0] ?? "").toUpperCase(), u = (e) => e.marker?.symbol ? w(e.marker.symbol) : void 0;
function L(e, t) {
  const a = { ...t };
  for (const n of e) {
    const o = n.kind ?? n.id;
    a[o] = {
      color: n.color ?? t?.[o]?.color,
      label: t?.[o]?.label ?? n.title,
      initial: n.initial ?? t?.[o]?.initial ?? g(n.title)
    };
  }
  return a;
}
function M(e, t, a, n) {
  const o = e.kind ?? e.id;
  return {
    id: `mapview-tiles-${e.id}`,
    layerId: e.id,
    url: t.url,
    layers: t.layers,
    minzoom: t.minzoom,
    maxzoom: t.maxzoom,
    bounds: t.bounds,
    kind: o,
    ...u(e) ? { initial: u(e) } : {},
    idProperty: t.idProperty ?? "id",
    ...t.recordIdProperty ? { recordIdProperty: t.recordIdProperty } : {},
    labelProperty: t.titleProperty,
    titleLangProperty: t.titleLangProperty,
    clustering: t.serverClustering ? {} : !1,
    sendClustering: !!t.serverClustering,
    tileProps: t.tileProperties,
    filter: t.filter,
    keys: a.map((s) => ({ id: s.id, kind: s.kind ?? s.id, hidden: n.has(s.id), initial: u(s) }))
  };
}
function Z(e, t, a, n) {
  const o = h(e), s = (i) => !t || t.includes(i.id), l = { features: [], parts: [], live: [], tiles: [], kinds: L(o, a), layers: [], specs: new Map(o.map((i) => [i.id, i])) }, d = (i, r) => {
    const c = i.kind ?? i.id;
    return { id: i.id, kind: c, title: i.title, initial: u(i) ?? l.kinds[c]?.initial ?? g(i.title), source: r };
  };
  for (const i of o) {
    const r = i.source;
    if (!r || !s(i)) continue;
    const c = h(i.children ?? []);
    if (r.type === "tiles") {
      const y = new Set(c.filter((f) => !s(f)).map((f) => f.id));
      if (c.length && c.every((f) => y.has(f.id))) continue;
      l.tiles.push(M(i, r, c, y)), c.length || l.layers.push(d(i, "tiles"));
      for (const f of c) y.has(f.id) || l.layers.push(d(f, "tiles"));
      continue;
    }
    const m = i.kind ?? i.id, p = C(i.id, m, n?.get(i.id) ?? r.features, u(i));
    l.layers.push(d(i, r.type)), r.type === "live" ? l.live.push({ layerId: i.id, kind: m, features: p, initial: u(i), ...r.marker === "callout" ? { callout: { minZoom: r.calloutMinZoom ?? I } } : {} }) : (l.features.push(...p), l.parts.push(p));
  }
  return l;
}
function x(e, t, a, n) {
  const o = b([...e, ...t]), s = [], l = /* @__PURE__ */ new Set();
  for (const i of o) {
    if (i.isShape && !i.source.kind || l.has(i.layerId)) continue;
    l.add(i.layerId);
    const r = i.layerId;
    s.push({ id: r, kind: r, title: n?.[r]?.label ?? r, initial: n?.[r]?.initial ?? i.source.initial ?? "", source: "features" });
  }
  const d = a.map((i, r) => ({ ...i, id: `mapview-tiles-${r}`, layerId: i.kind ?? `tiles-${r}`, idProperty: i.idProperty ?? "id", sendClustering: !0 }));
  for (const i of d)
    l.has(i.layerId) || (l.add(i.layerId), s.push({ id: i.layerId, kind: i.kind ?? "", title: n?.[i.kind ?? ""]?.label ?? i.layerId, initial: i.initial ?? n?.[i.kind ?? ""]?.initial ?? "", source: "tiles" }));
  return { features: o, parts: [o], live: [], tiles: d, kinds: n ?? {}, layers: s, specs: /* @__PURE__ */ new Map() };
}
export {
  Z as compileLayers,
  x as compileLegacy
};
