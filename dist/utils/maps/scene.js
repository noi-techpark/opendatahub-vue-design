import { drawRing as no, parseBandsImageId as so, drawBands as ro, extraOf as io } from "./bandImage.js";
import { abbreviate as co } from "./bands.js";
import { defaultTileProperties as le } from "./contract.js";
import { collectionsOf as ot } from "./features.js";
import { flattenPositions as ao, bboxOfPositions as lo, centerOfBbox as uo } from "./geo.js";
import { ringLayout as fo } from "./groupLayout.js";
import { shapeColorOf as yo, pinColorOf as po } from "./kinds.js";
import { withLayerFilter as go } from "./layerFilters.js";
import { markerScale as ho, focusSource as nt, focusLayer as X, ringImageName as vo, anchorSpecs as ko, ringLayer as Io, groupSource as ue, groupLinkSource as Oe, areaSource as $e, areaLayerSpecs as mo, areaLayers as So, shapeLayers as st, weightProperty as Z, pinLayer as rt, activePinLayer as Fe, layerIds as L, groupDiscSpec as xo, anchors as w, groupLinkSpec as it, groupPinLayer as bo, groupLinkLayer as ct, groupDiscLayer as wo, liveLayerSpecs as Po, liveAnchorOf as Lo, activeWhere as Oo, activeFilter as at, shapeSelection as $o, ignoresPlacement as Fo, iconImage as Co, pinFilter as Mo, polygonFilter as dt, lineFilter as No, shapeColor as Eo } from "./layers.js";
import { pinTheme as lt, parsePinImageId as jo, drawPin as Do, parseDotImageId as Ko, drawDot as Ro, parseArrowImageId as Ao, drawArrow as zo, parseDotRingImageId as Bo, drawDotRing as Jo, parseCalloutImageId as ut, drawCalloutDot as To, drawCallout as Zo, calloutStretch as Ho } from "./pinImage.js";
import { withClustering as _o, isClusterFeature as ft, keysOf as yt, recordIdOf as pt, recordOf as gt, trimmedText as ht, isOversized as Wo, countsOf as Uo, membersOf as qo, countOf as Vo, labelOf as vt } from "./tiles.js";
const Y = "mapview-points", H = "mapview-shapes", fe = "mapview-live", ye = 10, Go = (c, I) => go(c.sendClustering ? _o(c.url, c.clustering ?? {}, I.tileRadius(c)) : c.url, c.filter), Xo = 300, pe = 43, Q = 49, kt = 400, It = (c) => c?.id !== void 0 && c.tileId !== void 0, Yo = 5e4, mt = (c) => typeof c == "string" && c ? c : typeof c == "number" ? String(c) : void 0, Ce = /* @__PURE__ */ Symbol("not set");
function St(c) {
  let I = 5381;
  for (let M = 0; M < c.length; M++) I = (I << 5) + I + c.charCodeAt(M) | 0;
  return (I >>> 0).toString(36);
}
function un(c, I, M, ee) {
  let O = !1, N = /* @__PURE__ */ new Map(), $ = [], K = [], te = [];
  const F = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map(), Me = /* @__PURE__ */ new Set();
  let j = [];
  const _ = /* @__PURE__ */ new Map();
  let S;
  const oe = /* @__PURE__ */ new Map();
  let W = /* @__PURE__ */ new Map(), ne = "", ge = [], se = Ce, he, ve = "", Ne = !1;
  const U = { selected: [], focused: [] };
  let k;
  const P = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map();
  let m = lt(ee), B = 0;
  const q = () => ({ ink: m.ink, neutral: m.neutral, dimmed: m.dimmed, focus: m.focus }), E = () => Math.max(2, Math.ceil(typeof window > "u" ? 2 : window.devicePixelRatio || 2));
  function xt(e) {
    const t = jo(e);
    if (t) return Do(t, m, E());
    const o = Ko(e);
    if (o) return Ro(o, m, E());
    const n = Ao(e);
    if (n) return zo(n.color, m, E());
    const r = Bo(e);
    if (r) return Jo(r.diameter, m, E());
    const s = ut(e);
    if (s) return (s.dot ? To : Zo)(s.state, s.color, m, E());
    if (e.startsWith("ring|")) return no(Number(e.slice(5)) || 0, m, E());
    const i = so(e, F);
    if (!i) return;
    const d = F.get(e.split("|")[1]);
    return ro(i.entries, m, E(), d.maxBands, d.bandHeight, i.total);
  }
  const Ee = (e) => {
    const [t, , , , o] = e.split("|");
    return t === "bands" || t === "bandsjson" ? !0 : (t === "pin" || t === "cpin" || t === "dot") && o !== void 0 && o !== "" && o !== "1";
  };
  function bt() {
    const e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    for (const n of ge)
      n.type !== "cluster" && n.type !== "group" || (e.add(co(n.count)), o.add(String(n.count)), n.layerCounts && t.add(JSON.stringify(n.layerCounts)));
    return { counts: e, bands: t, totals: o };
  }
  function wt(e, t) {
    const o = e.split("|");
    if (o[0] === "bands") {
      const n = F.get(o[1]), r = (o[2] ?? "").split(",").map(Number);
      if (!n) return !1;
      const s = {};
      return n.layers.forEach((i, d) => r[d] > 0 && (s[i.id] = r[d])), [...t.bands].some((i) => JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(i)).sort())) === JSON.stringify(Object.fromEntries(Object.entries(s).sort())));
    }
    return o[0] === "bandsjson" ? t.totals.has(o[2] ?? "") : t.counts.has(o[4] ?? "");
  }
  function Pt(e, t) {
    const o = ut(e);
    c.addImage(e, t, { pixelRatio: E(), ...o && !o.dot ? Ho(E()) : {} }), j.push(e);
    const n = j.filter(Ee);
    if (n.length <= kt) return;
    const r = bt();
    let s = n.length - kt;
    j = j.filter((i) => s <= 0 || i === e || !Ee(i) || wt(i, r) ? !0 : (c.hasImage(i) && c.removeImage(i), s--, !1));
  }
  function Lt(e) {
    j = j.filter((t) => e(t) ? (c.hasImage(t) && c.removeImage(t), !1) : !0);
  }
  c.setMissingStyleImageResolver(async (e) => {
    if (c.hasImage(e)) return;
    try {
      await document.fonts?.load(`700 18px ${m.font}`);
    } catch {
    }
    const t = xt(e);
    t && !c.hasImage(e) && Pt(e, t);
  });
  const ie = (e) => {
    const t = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), n = (r, s, i) => r.get(s) ?? (r.set(s, i()), r.get(s));
    return {
      pin: (r) => n(t, r, () => po(r, e, ee)),
      shape: (r) => n(o, r, () => yo(r, e, ee)),
      initial: (r) => e?.[r]?.initial
    };
  };
  function je(e) {
    const t = new Set(e.features.map((r) => r.layerId)), o = e.layers.filter((r) => r.source === "features" && t.has(r.id)), n = new Set(o.map((r) => r.id));
    for (const r of t) n.has(r) || o.push({ id: r, kind: r, title: r, initial: "", source: "features" });
    return o;
  }
  const Ot = (e, t) => e.clusterSettings.strategy === "merged" && t.length >= 2 && e.clusterSettings.marker.shape === "pin";
  function J(e) {
    const t = new Set(e.features.filter((o) => !o.isShape).map((o) => o.id));
    return (e.groups ?? []).flatMap((o) => {
      const n = o.keys.filter((r) => t.has(r));
      return n.length >= 2 ? [{ ...o, keys: n }] : [];
    });
  }
  function $t(e, t) {
    const { clusterSettings: o } = e, n = { palette: q(), activeKind: e.activeKind, idProperty: "id", marker: o.marker, hideOverlap: o.strategy === "per-layer-hide", claimsPlace: e.live.some((i) => !!i.callout) }, r = [{ kind: "shapes", context: { ...n, source: H } }], s = je(e);
    if (K = [], te = [], Ot(e, s)) {
      const i = {
        layers: s.map((l) => ({ id: l.id, letter: l.initial, color: t.pin(l.kind) })),
        maxBands: o.maxBands,
        bandHeight: o.bandHeight
      }, d = `s${St(JSON.stringify(i))}`;
      te = s, F.set(d, i), K.push({ source: Y, layerIds: void 0 }), r.push({ kind: "points", context: { ...n, source: Y, bands: { setKey: d, layers: s.length } } });
    } else if (o.strategy !== "merged" && s.length >= 2)
      s.forEach((i, d) => {
        const l = `${Y}-${d}`;
        K.push({ source: l, layerIds: [i.id] }), r.push({ kind: "points", context: { ...n, source: l, fallback: { color: t.pin(i.kind), initial: i.initial } } });
      });
    else {
      const i = s.length === 1 && s[0].kind ? s[0] : void 0;
      K.push({ source: Y, layerIds: void 0 }), r.push({ kind: "points", context: { ...n, source: Y, fallback: i ? { color: t.pin(i.kind), initial: i.initial } : void 0 } });
    }
    return J(e).length && r.push({ kind: "groups", context: { ...n, source: ue, scaled: !0 } }), e.live.forEach((i, d) => r.push({ kind: "live", context: { ...n, source: `${fe}-${d}` } })), e.tiles.forEach((i) => {
      for (const d of i.layers) {
        const l = !!i.keys?.length, a = {
          color: i.kind && !l ? t.pin(i.kind) : "",
          shape: i.kind && !l ? t.shape(i.kind) : "",
          initial: i.initial ?? (i.kind && !l ? t.initial(i.kind) : void 0) ?? "",
          kind: l ? void 0 : i.kind,
          keys: l ? i.keys.map((y) => ({ key: y.id, color: t.pin(y.kind), shape: t.shape(y.kind), initial: y.initial ?? t.initial(y.kind) ?? "" })) : void 0
        };
        let f;
        if (l) {
          const y = {
            layers: i.keys.filter((u) => !u.hidden).map((u) => ({ id: u.id, letter: u.initial ?? t.initial(u.kind) ?? "", color: t.pin(u.kind) })),
            maxBands: o.maxBands,
            bandHeight: o.bandHeight
          };
          f = `t${St(i.id + JSON.stringify(y))}`, F.set(f, y);
        }
        r.push({
          kind: "tiles",
          tile: i,
          context: {
            ...n,
            source: i.id,
            sourceLayer: d,
            idProperty: i.idProperty,
            look: a,
            tileProps: { ...le, ...i.tileProps },
            tileBandsKey: f,
            visibleKeys: l ? i.keys.filter((y) => !y.hidden).map((y) => y.id) : void 0
          }
        });
      }
    }), r;
  }
  function De(e) {
    const t = z.get(e);
    if (t) {
      for (const o of t.layers) c.getLayer(o) && c.removeLayer(o);
      for (const o of t.sources)
        c.getSource(o) && c.removeSource(o), _.delete(o);
      z.delete(e);
    }
  }
  const Ke = (e, t) => t === "live" ? [`${e.source}|arrow`, `${e.source}|dot`, `${e.source}|cluster`] : Object.values(L(e)), C = (e, t) => c.addLayer(e, t), Ft = (e, t) => t.size ? e.features.filter((o) => !t.has(o.id)) : e.features, ke = (e) => c.getZoom() >= (e.expandZoom ?? 15), Ie = (e) => J(e).length > 0 && ke(e);
  function Ct(e, t) {
    const o = J(e), n = new Set(o.flatMap((s) => s.keys)), r = ot(Ft(e, n), t, { withLayer: te.length > 0 || K.some((s) => s.layerIds), style: e.featureStyle });
    if (o.length && !ke(e))
      for (const s of o) {
        const i = N.get(s.parent ?? s.keys[0]) ?? N.get(s.keys[0]);
        if (!i) continue;
        const d = i.source.kind;
        r.points.features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: i.position },
          properties: { id: `group:${s.id}`, group: s.id, [Z]: s.keys.length, layer: i.layerId, ...d ? { color: t.pin(d), kind: d } : {}, initial: i.source.initial ?? (d ? t.initial(d) : void 0) ?? "" }
        });
      }
    return r;
  }
  const Mt = (e, t) => t ? { type: "FeatureCollection", features: e.features.filter((o) => t.includes(String(o.properties?.layer))) } : e, Nt = (e, t, o) => ot(o.features, t, { style: e.featureStyle }).points;
  function Et(e) {
    const t = c.getSource($e);
    se !== e.area && (se = e.area, t?.setData(e.area ? { type: "Feature", geometry: e.area, properties: {} } : { type: "FeatureCollection", features: [] }));
  }
  const Re = (e) => new Map([...e.features, ...e.live.flatMap((t) => t.features)].map((t) => [t.id, t])), me = (e, t) => e.look ? t.activeTileId ?? t.activeId : t.activeId, T = (e, t) => `${e ?? ""}\0${t}`, R = (e) => `${e.sourceLayer ?? ""}\0${e.id}`;
  function jt(e) {
    let t = P.get(e);
    return t || P.set(e, t = { byTile: /* @__PURE__ */ new Map(), parts: /* @__PURE__ */ new Map() }), t;
  }
  function Se(e, t, o, n) {
    const r = `${t ?? ""}\0${o}`;
    if (P.get(e)?.byTile.has(r)) return;
    (P.get(e)?.byTile.size ?? 0) >= Yo && P.delete(e);
    const s = jt(e);
    s.byTile.set(r, n);
    const i = s.parts.get(n);
    i ? i.push({ source: e, sourceLayer: t, id: o }) : s.parts.set(n, [{ source: e, sourceLayer: t, id: o }]);
  }
  function Dt(e, t) {
    const o = [], n = { ...le, ...e.tileProps };
    for (const r of e.layers)
      for (const s of c.querySourceFeatures(e.id, { sourceLayer: r })) {
        const i = s.properties ?? {}, d = mt(i[e.idProperty]);
        if (d === void 0 || P.get(e.id)?.byTile.has(`${r}\0${d}`) || s.geometry?.type.includes("Point") && ft(i, n)) continue;
        const l = yt(i, n), a = l.length === 1 ? l[0] : l.length ? void 0 : e.layerId, f = T(a, pt(gt(i), e.recordIdProperty) ?? ht(d) ?? "");
        Se(e.id, r, d, f), f === t && o.push({ source: e.id, sourceLayer: r, id: d });
      }
    return o;
  }
  function Ae(e) {
    const t = { source: e.sourceId, sourceLayer: e.sourceLayer, id: e.tileId }, o = (P.get(e.sourceId)?.parts.get(T(e.layerId, e.id)) ?? []).filter((n) => R(n) !== R(t));
    return [t, ...o];
  }
  function Kt(e, t) {
    const o = ["all", ["==", ["to-string", ["get", e.recordIdProperty]], t.id]];
    if (!e.keys?.length) return o;
    const n = ["to-string", ["coalesce", ["get", e.tileProps?.key ?? le.key], ""]];
    return t.layerId === void 0 ? o.push(["in", ",", n]) : t.layerId === e.layerId ? o.push(["==", n, ""]) : o.push(["==", n, t.layerId]), o;
  }
  function ce(e, t, o, n) {
    const r = JSON.stringify(o);
    re.get(`${e}|${t}`) !== r && (re.set(`${e}|${t}`, r), n());
  }
  function xe(e) {
    const { context: t } = e, o = k?.source === e.tile.id ? k : void 0, n = L(t);
    if (c.getLayer(n.active)) {
      const s = o?.where !== void 0 ? Oo(o.where) : at(t, (o?.parts ?? []).filter((i) => i.sourceLayer === t.sourceLayer).map((i) => i.id));
      ce(n.active, "filter", s, () => c.setFilter(n.active, s));
    }
    if (t.selectedWhere = o?.where, !c.getLayer(n.fill)) return;
    const r = $o(t);
    ce(n.fill, "fill-opacity", r.fillOpacity, () => c.setPaintProperty(n.fill, "fill-opacity", r.fillOpacity)), ce(n.outline, "line-width", r.outlineWidth, () => c.setPaintProperty(n.outline, "line-width", r.outlineWidth)), ce(n.line, "line-width", r.lineWidth, () => c.setPaintProperty(n.line, "line-width", r.lineWidth));
  }
  const be = () => $.filter((e) => e.kind === "tiles" && e.tile?.recordIdProperty).forEach(xe);
  function Rt(e, t) {
    const { clusterSettings: o } = e, n = [], r = (a) => $.filter((f) => f.kind === a), s = JSON.stringify(e.kinds), i = JSON.stringify(o.marker);
    n.push({
      name: "area",
      key: "1",
      add: () => {
        c.addSource($e, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        for (const a of mo(q())) C(a, w.shapes);
        return { key: "1", sources: [$e], layers: [...So] };
      }
    }), n.push({
      name: "shapes",
      key: "1",
      add: () => {
        const a = r("shapes")[0];
        c.addSource(H, { type: "geojson", data: { type: "FeatureCollection", features: [] }, promoteId: "id" });
        for (const f of st(a.context)) C(f, w.callouts);
        return { key: "1", sources: [H], layers: Ke(a.context, "shapes").filter((f) => !f.endsWith("pins") && !f.endsWith("pins-active")) };
      }
    });
    const d = JSON.stringify([
      e.clustering,
      o.strategy,
      o.radius,
      o.maxBands,
      o.bandHeight,
      i,
      o.clientMaxZoom,
      je(e).map((a) => [a.id, a.kind, a.initial]),
      s,
      r("points").map((a) => a.context.bands?.setKey ?? "")
    ]);
    n.push({
      name: "client",
      key: d,
      add: () => {
        const a = {
          ...Object.fromEntries(te.map((u, h) => [`n${h}`, ["+", ["case", ["==", ["get", "layer"], u.id], ["coalesce", ["get", Z], 1], 0]]])),
          [Z]: ["+", ["coalesce", ["get", Z], 1]]
        }, f = [], y = [];
        for (const u of K)
          c.addSource(u.source, {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
            promoteId: "id",
            cluster: e.clustering,
            clusterRadius: o.radius,
            clusterMaxZoom: o.clientMaxZoom,
            clusterProperties: a
          }), f.push(u.source);
        for (const u of r("points"))
          C(rt(u.context), w.actives), C(Fe(u.context, me(u.context, e)), w.live), y.push(L(u.context).pins, L(u.context).active);
        return { key: d, sources: f, layers: y };
      }
    });
    const l = JSON.stringify([J(e).length > 0, i]);
    J(e).length && n.push({
      name: "groups",
      key: l,
      add: () => {
        const a = r("groups")[0];
        return c.addSource(ue, { type: "geojson", data: { type: "FeatureCollection", features: [] }, promoteId: "id" }), c.addSource(Oe, { type: "geojson", data: { type: "FeatureCollection", features: [] } }), c.addLayer(xo(), w.pins), c.addLayer(it(q()), w.pins), C(bo(a.context), w.actives), C(Fe(a.context, e.activeId), w.live), c.removeLayer(ct), c.addLayer(it(q()), w.actives), { key: l, sources: [ue, Oe], layers: [wo, ct, L(a.context).pins, L(a.context).active] };
      }
    }), e.live.forEach((a, f) => {
      const y = a.features.length > Xo, u = JSON.stringify([a.layerId, a.kind, a.initial, e.kinds?.[a.kind], y, i, o.radius, o.clientMaxZoom, ...a.callout ? [a.callout] : []]), h = `${fe}-${f}`;
      n.push({
        name: `live:${a.layerId}`,
        key: u,
        add: () => {
          c.addSource(h, { type: "geojson", data: { type: "FeatureCollection", features: [] }, promoteId: "id", cluster: y, clusterRadius: o.radius, clusterMaxZoom: o.clientMaxZoom });
          const v = Po({ id: h, source: h, color: t.pin(a.kind), initial: a.initial ?? t.initial(a.kind) ?? "", palette: q(), clustered: y, callout: a.callout });
          for (const g of v) C(g, Lo(g.id));
          return oe.delete(a.layerId), { key: u, sources: [h], layers: v.map((g) => g.id) };
        }
      });
    });
    for (const a of e.tiles) {
      const f = a.keys?.length ? [o.maxBands, o.bandHeight] : [], y = JSON.stringify([{ ...a, filter: void 0, keys: a.keys?.map(({ id: h, kind: v, initial: g }) => ({ id: h, kind: v, initial: g })) }, e.tileRadius(a), i, f, s]), u = Go(a, e);
      n.push({
        name: `tile:${a.id}`,
        key: y,
        tile: { source: a.id, url: u },
        add: () => {
          _.set(a.id, u), c.addSource(a.id, {
            type: "vector",
            tiles: [u],
            // An explicit `undefined` replaces MapLibre's defaults (0 and 22), and the map then never finishes working out which tiles it needs.
            ...a.minzoom === void 0 ? {} : { minzoom: a.minzoom },
            ...a.maxzoom === void 0 ? {} : { maxzoom: a.maxzoom },
            promoteId: a.idProperty
          });
          const h = [];
          for (const v of $.filter((g) => g.tile?.id === a.id)) {
            for (const x of st(v.context)) C(x, w.callouts);
            if (C(rt(v.context), w.actives), C(Fe(v.context, a.recordIdProperty ? void 0 : me(v.context, e)), w.live), h.push(...Ke(v.context, "tiles")), !a.recordIdProperty) continue;
            const g = L(v.context);
            for (const x of [`${g.active}|filter`, `${g.fill}|fill-opacity`, `${g.outline}|line-width`, `${g.line}|line-width`]) re.delete(x);
            xe(v);
          }
          return P.delete(a.id), k?.source === a.id && (k.dirty = k.where === void 0, O && D("selected", U.selected)), { key: y, sources: [a.id], layers: h };
        }
      });
    }
    return n;
  }
  function ze(e, t) {
    $ = $t(e, t);
    const o = Rt(e, t), n = new Set(o.map((s) => s.name));
    for (const s of [...z.keys()]) n.has(s) || De(s);
    for (const s of o) {
      if (z.get(s.name)?.key === s.key) {
        if (!s.tile || _.get(s.tile.source) === s.tile.url) continue;
        if (c.isSourceLoaded(s.tile.source)) {
          c.getSource(s.tile.source)?.setTiles([s.tile.url]), _.set(s.tile.source, s.tile.url), P.delete(s.tile.source);
          continue;
        }
      }
      De(s.name), z.set(s.name, s.add()), (s.name === "client" || s.name === "shapes") && (S = void 0), s.name === "area" && (se = Ce), s.name === "groups" && (ne = "");
    }
    const r = new Set([...F.keys()].filter((s) => $.some(({ context: i }) => i.bands?.setKey === s || i.tileBandsKey === s)));
    for (const s of [...F.keys()])
      r.has(s) || (F.delete(s), Lt((i) => i.split("|")[1] === s));
  }
  function we(e, t) {
    const o = JSON.stringify(e.kinds), n = JSON.stringify((e.groups ?? []).map((s) => [s.id, s.keys]));
    if (!(S !== void 0 && S.kinds === o && S.style === e.featureStyle && S.groups === n && S.expanded === Ie(e) && !!e.parts && S.parts?.length === e.parts.length && e.parts.every((s, i) => s === S.parts[i]))) {
      const s = Ct(e, t);
      for (const i of K) c.getSource(i.source)?.setData(Mt(s.points, i.layerIds));
      c.getSource(H)?.setData(s.shapes), S = { parts: e.parts, kinds: o, style: e.featureStyle, groups: n, expanded: Ie(e) };
    }
    e.live.forEach((s, i) => {
      const d = oe.get(s.layerId);
      d && d.features === s.features && d.style === e.featureStyle && d.kinds === o || (c.getSource(`${fe}-${i}`)?.setData(Nt(e, t, s)), oe.set(s.layerId, { features: s.features, style: e.featureStyle, kinds: o }));
    }), Et(e), Pe();
  }
  function At() {
    z.clear(), _.clear(), re.clear(), P.clear(), oe.clear(), j = [], S = void 0, se = Ce, ne = "", m = lt(ee);
    const e = I(), t = ie(e.kinds);
    N = Re(e), c.addSource(nt, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    for (const o of ko()) c.addLayer(o);
    c.addLayer(Io()), ve = "", O = !0, ze(e, t), we(e, t);
    for (const o of ["selected", "focused"]) {
      const n = U[o];
      U[o] = [], D(o, n);
    }
  }
  function zt() {
    if (!O) return;
    const e = I();
    N = Re(e);
    const t = ie(e.kinds);
    ze(e, t), Bt(e), we(e, t), Be();
  }
  function Bt(e) {
    const t = e.live.some((o) => !!o.callout);
    if (t !== Ne) {
      Ne = t;
      for (const { context: o, kind: n } of $) {
        if (n === "live" || n === "shapes") continue;
        const r = L(o);
        for (const s of [r.pins, r.active]) c.getLayer(s) && c.setLayoutProperty(s, "icon-ignore-placement", Fo(o));
      }
    }
  }
  function Be() {
    if (!O) return;
    const e = I();
    for (const t of $) {
      const { context: o, kind: n } = t;
      if (n === "live") continue;
      o.activeKind = e.activeKind;
      const r = L(o);
      if (n !== "shapes" && c.getLayer(r.pins) && (c.setLayoutProperty(r.pins, "icon-image", Co(o, "normal")), t.tile?.recordIdProperty ? xe(t) : c.setFilter(r.active, at(o, me(o, e))), n === "tiles" && c.setFilter(r.pins, Mo(o))), n === "tiles" && c.getLayer(r.fill) && (c.setFilter(r.fill, dt(o)), c.setFilter(r.outline, dt(o)), c.setFilter(r.line, No(o))), n !== "points" && n !== "groups" && c.getLayer(r.fill)) {
        const s = Eo(o);
        for (const i of [r.fill, r.outline, r.line]) c.setPaintProperty(i, i === r.fill ? "fill-color" : "line-color", s);
      }
    }
    Pe();
  }
  function Pe() {
    if (!O) return;
    const e = I();
    if (S && S.expanded !== Ie(e)) {
      S = void 0, we(e, ie(e.kinds));
      return;
    }
    const t = c.getSource(ue);
    if (!t) {
      W = /* @__PURE__ */ new Map();
      return;
    }
    const o = ke(e), n = JSON.stringify([o, o ? c.getZoom() : 0, e.activeId, e.promoteOnSelect, (e.groups ?? []).map((i) => [i.id, i.keys])]);
    if (n === ne) return;
    ne = n;
    const r = ie(e.kinds), s = [];
    W = /* @__PURE__ */ new Map();
    for (const i of o ? J(e) : []) {
      const d = i.keys.map((p) => N.get(p)).filter(Boolean), a = (e.promoteOnSelect !== !1 ? d.find((p) => p.id === e.activeId) : void 0) ?? d.find((p) => p.id === i.parent) ?? d[0], f = (p) => ({ id: p.id, kind: p.source.kind, color: p.source.kind ? r.pin(p.source.kind) : "", initial: p.source.initial ?? (p.source.kind ? r.initial(p.source.kind) : void 0) ?? "" }), y = f(a), u = c.project(a.position), h = d.filter((p) => p !== a), v = fo(h.length), g = (p, A) => {
        const b = c.unproject([p, A]);
        return [Number(b.lng.toFixed(7)), Number(b.lat.toFixed(7))];
      }, x = g(u.x, u.y - pe);
      s.push({ type: "Feature", geometry: { type: "Point", coordinates: x }, properties: { id: `disc:${i.id}`, radius: v.extent + 40, color: y.color || m.neutral } }), s.push({ type: "Feature", geometry: { type: "Point", coordinates: a.position }, properties: { ...y, scale: 1 } }), W.set(a.id, { head: x, centreHead: x, radius: Q / 2 }), h.forEach((p, A) => {
        const b = v.satellites[A], de = g(u.x + b.dx, u.y + b.dy - pe + pe * b.scale);
        W.set(p.id, { head: g(u.x + b.dx, u.y + b.dy - pe), centreHead: x, radius: Q * b.scale / 2 }), s.push({ type: "Feature", geometry: { type: "Point", coordinates: de }, properties: { ...f(p), scale: b.scale } });
      });
    }
    t.setData({ type: "FeatureCollection", features: s }), Je();
  }
  function Jt(e) {
    he = e, Je();
  }
  function Je() {
    const e = c.getSource(Oe);
    if (!e) return;
    const t = he === void 0 ? void 0 : W.get(he), o = [];
    if (t) {
      const n = c.project(t.centreHead), r = c.project(t.head), s = Math.hypot(r.x - n.x, r.y - n.y), i = 3;
      if (s > Q / 2 + t.radius + 2 * i) {
        const [d, l] = [(r.x - n.x) / s, (r.y - n.y) / s], a = c.unproject([n.x + d * (Q / 2 + i), n.y + l * (Q / 2 + i)]), f = c.unproject([r.x - d * (t.radius + i), r.y - l * (t.radius + i)]);
        o.push({ type: "Feature", geometry: { type: "LineString", coordinates: [[a.lng, a.lat], [f.lng, f.lat]] }, properties: {} });
      }
    }
    e.setData({ type: "FeatureCollection", features: o });
  }
  function D(e, t) {
    for (const o of O ? U[e] : [])
      try {
        c.setFeatureState(o, { [e]: !1 });
      } catch {
      }
    U[e] = t;
    for (const o of O ? t : [])
      try {
        c.setFeatureState(o, { [e]: !0 });
      } catch {
      }
  }
  const Te = (e) => e === "line" || e === "polygon";
  function Tt(e, t) {
    const o = e === void 0 ? void 0 : N.get(e);
    if (!o?.isShape && e !== void 0 && t?.id === e && It(t)) return Zt(t);
    if (k && (k = void 0, be()), o?.isShape) return D("selected", [{ source: H, id: o.id }]);
    D("selected", e !== void 0 && t?.id === e && Te(t.type) ? [{ source: t.sourceId, sourceLayer: t.sourceLayer, id: e }] : []);
  }
  function Zt(e) {
    const t = Le(e.sourceId)?.tile, o = T(e.layerId, e.id), n = e.byAttribute && t ? Kt(t, e) : void 0, r = k?.source === e.sourceId && k.key === o ? k : void 0, s = /* @__PURE__ */ new Set(), i = n !== void 0 ? [] : [...Ae(e), ...r?.parts ?? []].filter((d) => !s.has(R(d)) && !!s.add(R(d)));
    k = { source: e.sourceId, key: o, parts: i, where: n, dirty: n === void 0 }, D("selected", i), be();
  }
  function Ht(e) {
    if (It(e)) return D("focused", Ae(e));
    D("focused", e?.id !== void 0 && Te(e.type) ? [{ source: e.sourceId, sourceLayer: e.sourceLayer, id: e.id }] : []);
  }
  const Ze = (e) => {
    k && k.where === void 0 && e.sourceId === k.source && (k.dirty = !0);
  };
  function He() {
    const e = k;
    if (!e?.dirty || !O) return;
    e.dirty = !1;
    const t = Le(e.source)?.tile;
    if (!t) return;
    const o = Dt(t, e.key), n = new Set(e.parts.map(R)), r = [...P.get(t.id)?.parts.get(e.key) ?? [], ...o].filter((s) => !n.has(R(s)) && !!n.add(R(s)));
    r.length && (e.parts = [...e.parts, ...r], D("selected", e.parts), be());
  }
  function _t(e, t = {}) {
    const o = e ? typeof e[0] == "number" ? [e] : e : [], n = JSON.stringify([o, t]);
    if (n === ve) return;
    ve = n;
    const r = c.getSource(nt);
    c.getLayer(X) && (c.setLayoutProperty(X, "icon-image", vo(t.extra ?? 0, t.dot)), c.setLayoutProperty(X, "icon-anchor", t.dot ? "center" : "bottom"), c.setLayoutProperty(X, "icon-offset", t.dot ? [0, 0] : [0, 8]), c.setLayoutProperty(X, "icon-size", t.scale ?? 1)), r?.setData({
      type: "FeatureCollection",
      features: o.map((s) => ({ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: s } }))
    });
  }
  const Le = (e) => $.find(({ context: t }) => t.source === e);
  function Wt(e, t) {
    const o = t ? F.get(t) : void 0;
    if (!o) return;
    const n = {};
    return o.layers.forEach((r, s) => {
      const i = Number(e[`n${s}`]);
      i > 0 && (n[r.id] = i);
    }), n;
  }
  function _e(e, t) {
    const o = t ? F.get(t) : void 0;
    return !e || !o ? 0 : io(o.layers.map((n) => ({ letter: n.letter, color: n.color, count: e[n.id] ?? 0 })), o.maxBands, o.bandHeight);
  }
  function Ut(e, t, o) {
    const n = e.properties ?? {}, r = o.tileProps ?? le;
    Wo(n.data) && !Me.has(t.layerId) && (Me.add(t.layerId), M.warn?.(t.layerId, "A feature carries a data attribute past the size limit; it was ignored."));
    const s = gt(n), i = mt(n[t.idProperty]) ?? "", d = t.recordIdProperty ? pt(s, t.recordIdProperty) : void 0, l = t.recordIdProperty ? d ?? ht(i) ?? "" : i, a = e.geometry, f = ao(a.coordinates), y = lo(f);
    if (!y) return;
    const [u, h] = a.type === "Point" ? f[0] : uo(y), v = yt(n, r), g = v.length === 1 ? v[0] : v.length ? void 0 : t.layerId, x = { sourceId: t.id, sourceLayer: e.sourceLayer, lng: u, lat: h, tiles: !0, layerId: g }, p = !!t.recordIdProperty, A = p ? n[t.recordIdProperty] : void 0, b = d !== void 0 && (typeof A == "number" ? String(A) : A) === d, de = p ? { id: l, tileId: i, ...b ? { byAttribute: !0 } : {} } : { id: l }, Ye = p && l ? `r:${t.id}:${T(g, l)}` : void 0;
    if (a.type === "Point" || a.type === "MultiPoint") {
      if (ft(n, r)) {
        const tt = Uo(n, r);
        return {
          ...x,
          key: `c:${t.id}:${u.toFixed(5)},${h.toFixed(5)}`,
          type: "cluster",
          label: "",
          count: Vo(n, r),
          zoom: c.getZoom(),
          members: qo(n, t.labelProperty, t.idProperty, r, t.recordIdProperty),
          layerCounts: tt,
          extra: _e(tt, o.tileBandsKey)
        };
      }
      const et = vt(s, t.labelProperty, t.idProperty) || l, oo = { id: l, lng: u, lat: h, label: et, kind: t.kind, initial: t.initial, properties: s };
      return p && i && Se(t.id, e.sourceLayer, i, T(g, l)), { ...x, key: Ye ?? `p:${t.id}:${l}:${u.toFixed(5)},${h.toFixed(5)}`, type: "point", ...de, label: et, count: 1, feature: oo };
    }
    const Qe = vt(s, t.labelProperty, t.idProperty) || l, to = { id: l, label: Qe, kind: t.kind, geometry: a, properties: s };
    return p && i && Se(t.id, e.sourceLayer, i, T(g, l)), { ...x, key: Ye ?? `s:${t.id}:${l}`, type: a.type.includes("Line") ? "line" : "polygon", ...de, label: Qe, count: 1, feature: to };
  }
  function qt(e) {
    const t = Le(e.source);
    if (!t) return;
    if (t.kind === "tiles") return Ut(e, t.tile, t.context);
    const o = e.properties ?? {};
    if (t.kind === "points" || t.kind === "live" || t.kind === "groups") {
      const [i, d] = e.geometry.coordinates;
      if (o.group !== void 0 && o.cluster !== !0)
        return { key: `g:${o.group}`, type: "group", sourceId: e.source, tiles: !1, label: "", lng: i, lat: d, count: Number(o[Z]), groupId: String(o.group) };
      if (o.cluster === !0) {
        const a = Wt(o, t.context.bands?.setKey), f = a ? Object.keys(a) : [];
        return {
          key: `c:${e.source}:${o.cluster_id}`,
          type: "cluster",
          sourceId: e.source,
          tiles: !1,
          live: t.kind === "live",
          label: "",
          lng: i,
          lat: d,
          count: Number(o[Z] ?? o.point_count),
          leaves: Number(o.point_count),
          clusterId: Number(o.cluster_id),
          zoom: c.getZoom(),
          layerCounts: a,
          layerId: f.length === 1 ? f[0] : void 0,
          extra: _e(a, t.context.bands?.setKey)
        };
      }
      const l = N.get(String(o.id));
      return l && { key: `p:${l.id}`, type: "point", sourceId: e.source, tiles: !1, live: t.kind === "live", layerId: l.layerId, id: l.id, label: l.label, lng: i, lat: d, count: 1, feature: l.source };
    }
    const n = N.get(String(o.id));
    if (!n) return;
    const [r, s] = n.position;
    return { key: `s:${n.id}`, type: e.geometry.type.includes("Line") ? "line" : "polygon", sourceId: H, tiles: !1, layerId: n.layerId, id: n.id, label: n.label, lng: r, lat: s, count: 1, feature: n.source };
  }
  const We = () => $.flatMap(({ context: e, kind: t }) => t === "live" ? [`${e.source}|dot`, `${e.source}|callout`, `${e.source}|cluster`] : t === "shapes" ? [] : [L(e).pins]), Ue = () => $.filter(({ kind: e }) => e === "shapes" || e === "tiles").flatMap(({ context: e }) => {
    const t = L(e);
    return [t.fill, t.outline, t.line];
  });
  function V(e, t) {
    const o = e.filter((n) => c.getLayer(n));
    return o.length ? t ? c.queryRenderedFeatures(t, { layers: o }) : c.queryRenderedFeatures({ layers: o }) : [];
  }
  function G(e, t) {
    for (const o of e) {
      const n = qt(o);
      n && !t.has(n.key) && t.set(n.key, n);
    }
  }
  function Vt() {
    if (!O) return [];
    const e = /* @__PURE__ */ new Map();
    G(V(We()), e), G(V(Ue()), e);
    const t = c.getCanvas(), o = t.clientWidth, n = t.clientHeight;
    return ge = [...e.values()].filter((r) => {
      const { x: s, y: i } = c.project([r.lng, r.lat]);
      return s >= 0 && i >= 0 && s <= o && i <= n;
    }), ge;
  }
  function ae(e, t, o = 5) {
    if (!O) return [];
    const n = /* @__PURE__ */ new Map();
    return G(V(We(), [[e, t], [e, t]]), n), n.size ? [...n.values()] : (G(V(Gt(), [[e - ye, t - ye], [e + ye, t + ye]]), n), n.size ? Xt([...n.values()], e, t) : (G(V(Ue(), [[e - o, t - o], [e + o, t + o]]), n), [...n.values()]));
  }
  const Gt = () => I().live.flatMap((e, t) => e.callout ? [`${fe}-${t}|dot`] : []), Xt = (e, t, o) => {
    const n = (r) => {
      const s = c.project([r.lng, r.lat]);
      return (s.x - t) ** 2 + (s.y - o) ** 2;
    };
    return e.map((r) => [n(r), r]).sort((r, s) => r[0] - s[0]).map(([, r]) => r);
  }, qe = (e) => {
    if (!I().interactive || e.originalEvent.target !== c.getCanvas()) return;
    const t = ae(e.point.x, e.point.y)[0];
    t && M.pick(t, { shift: !!e.originalEvent.shiftKey });
  }, Ve = (e) => {
    B || !I().interactive || (B = requestAnimationFrame(() => {
      B = 0;
      const t = ae(e.point.x, e.point.y)[0];
      c.getCanvas().style.cursor = t ? "pointer" : "", M.hover(t?.type === "point" ? t : void 0);
    }));
  }, Ge = () => Pe(), Xe = (e) => {
    const t = e.originalEvent;
    if (!t || !I().interactive) return;
    const o = c.getCanvas();
    if (t.target !== o) return;
    const n = o.getBoundingClientRect(), r = ae(t.clientX - n.left - (o.clientLeft ?? 0), t.clientY - n.top - (o.clientTop ?? 0))[0];
    r && M.pick(r, { shift: !0 });
  };
  c.on("click", qe), c.on("mousemove", Ve), c.on("mouseout", () => M.hover(void 0)), c.on("zoomend", Ge), c.on("idle", He), c.on("sourcedata", Ze), c.on("boxzoomcancel", Xe);
  async function Yt(e, t, o, n) {
    return (await c.getSource(e)?.getClusterLeaves(t, o, n) ?? []).map((i) => ({
      id: String(i.properties?.id),
      position: i.geometry?.type === "Point" ? i.geometry.coordinates : void 0
    }));
  }
  async function Qt(e) {
    const t = c.getSource(e.sourceId);
    return e.clusterId !== void 0 && !e.tiles && t ? t.getClusterExpansionZoom(e.clusterId) : c.getZoom() + 2;
  }
  function eo() {
    B && cancelAnimationFrame(B), B = 0, c.off("click", qe), c.off("mousemove", Ve), c.off("zoomend", Ge), c.off("idle", He), c.off("sourcedata", Ze), c.off("boxzoomcancel", Xe);
  }
  return { install: At, sync: zt, look: Be, markSelected: Tt, markFocused: Ht, ring: _t, groupLink: Jt, inView: Vt, itemsAt: ae, clusterLeaves: Yt, clusterZoom: Qt, destroy: eo, lookup: (e) => N.get(e), markerScale: ho, imageCount: () => j.length };
}
export {
  Xo as LIVE_CLUSTER_ABOVE,
  Yo as RECORD_INDEX_CAP,
  un as createScene
};
