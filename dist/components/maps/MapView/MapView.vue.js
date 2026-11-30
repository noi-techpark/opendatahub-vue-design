import { defineComponent as Qo, useModel as lo, computed as n, useSlots as Jo, ref as S, useId as Be, shallowRef as D, watch as w, toRaw as ut, onBeforeUnmount as Yo, openBlock as p, createElementBlock as m, withKeys as el, createElementVNode as I, unref as E, toDisplayString as h, createCommentVNode as x, Fragment as ue, renderList as Ae, createBlock as Pe, Teleport as ao, createVNode as te, withCtx as ie, createTextVNode as oe, renderSlot as H, createSlots as tl, normalizeStyle as ol, normalizeClass as it, mergeProps as no, mergeModels as so, nextTick as le } from "vue";
import { X as ll, ArrowLeft as al } from "@lucide/vue";
import { focusRing as ro } from "../../../utils/classes.js";
import { useMediaQuery as nl } from "../../../utils/useMediaQuery.js";
import { resolveClustering as sl, radiusWarning as rl, tileRadius as ul } from "../../../utils/maps/clustering.js";
import { distance2 as de, matchFeatures as il, inBbox as _e, layerKey as Re, recordOfScene as dl, unionBbox as uo } from "../../../utils/maps/features.js";
import { bboxOfPositions as io, bboxToPolygon as co, inPolygon as cl, convexHull as vl, round as fl, clusterCell as pl } from "../../../utils/maps/geo.js";
import { markerScale as dt } from "../../../utils/maps/layers.js";
import { pinHeight as ml, pinWidth as yl } from "../../../utils/maps/pinImage.js";
import { resolveGroups as hl, membersOfGroup as gl } from "../../../utils/maps/grouping.js";
import { pinColorOf as vo, closeKinds as bl } from "../../../utils/maps/kinds.js";
import { compileLayers as kl, compileLegacy as wl } from "../../../utils/maps/layerModel.js";
import { parseShape as xl } from "../../../utils/maps/shape.js";
import { createScene as Il } from "../../../utils/maps/scene.js";
import { useElementWidth as zl, configuredMapStyle as Sl, useMapInstance as _l } from "../../../utils/maps/useMapInstance.js";
import { zoomNotice as Ml, layersPhrase as Cl } from "../../../utils/maps/zoomNotice.js";
import Ve from "../../actions/Button/Button.vue.js";
import Ll from "./MapClusterList.vue.js";
import Ol from "./MapDefaultDetail.vue.js";
import Tl from "./MapPlaces.vue.js";
const $l = ["aria-label"], Zl = {
  key: 0,
  role: "status",
  class: "absolute inset-0 flex items-center justify-center text-body text-ink-muted"
}, El = {
  key: 1,
  role: "alert",
  class: "absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 text-center text-body text-ink-muted"
}, Fl = ["id"], Nl = {
  role: "status",
  class: "sr-only"
}, Bl = ["id", "aria-label", "aria-describedby", "aria-activedescendant", "tabindex"], Al = ["id", "aria-selected"], Pl = {
  "aria-hidden": "true",
  class: "whitespace-nowrap rounded-inner border border-line bg-surface px-1.5 text-caption text-ink"
}, Rl = {
  "aria-hidden": "true",
  class: "whitespace-nowrap rounded-inner border border-line bg-surface px-1.5 text-caption text-ink"
}, Vl = {
  key: 5,
  class: "pointer-events-none absolute bottom-8 left-3 top-3 z-20 flex w-[calc(100%-4.5rem)] flex-col items-start gap-2"
}, Kl = { class: "pointer-events-auto flex max-w-full flex-wrap items-start gap-2" }, jl = {
  role: "status",
  class: "pointer-events-none absolute left-1/2 top-3 z-10 flex max-w-[calc(100%-8rem)] -translate-x-1/2 flex-col items-center gap-1 text-body-sm"
}, Ul = {
  key: 0,
  class: "rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, Dl = {
  key: 1,
  class: "pointer-events-auto flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, Hl = {
  key: 2,
  class: "pointer-events-auto rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, ql = {
  key: 3,
  class: "rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, Wl = {
  key: 6,
  class: "absolute bottom-8 right-3 z-10 max-w-[calc(100%-1.5rem)] rounded-control border border-line bg-surface px-2.5 py-1.5 text-body-sm text-ink"
}, Gl = { class: "flex flex-col gap-1" }, Xl = ["aria-label"], Ql = ["aria-label", "title"], Jl = { class: "pr-8" }, Yl = {
  key: 0,
  role: "status",
  class: "mt-2 text-body-sm text-ink-muted"
}, ea = {
  key: 1,
  class: "mt-3 flex flex-wrap gap-2"
}, ta = { class: "mb-3 pr-8 text-ui font-bold" }, oa = { class: "-mx-1 max-h-64 divide-y divide-line overflow-auto" }, la = ["onClick"], aa = { class: "mb-3 pr-8 text-ui font-bold" }, na = { class: "text-caption text-ink-muted" }, sa = { class: "mb-3 text-body-sm" }, ra = 500, fo = 100, ct = 25, po = 150, Ca = /* @__PURE__ */ Qo({
  __name: "MapView",
  props: /* @__PURE__ */ so({
    layers: { default: void 0 },
    points: { default: () => [] },
    features: { default: () => [] },
    tiles: { default: void 0 },
    styleUrl: { default: void 0 },
    center: { default: void 0 },
    zoom: { default: void 0 },
    bounds: { default: void 0 },
    fit: { type: Boolean, default: !1 },
    minZoom: { default: void 0 },
    maxZoom: { default: void 0 },
    fitToData: { type: Boolean, default: !0 },
    clusterAbove: { default: 20 },
    clusterRadius: { default: void 0 },
    clustering: { default: void 0 },
    marker: { default: void 0 },
    featureStyle: { type: Function, default: void 0 },
    grouping: { type: Function, default: void 0 },
    groupOptions: { default: void 0 },
    shape: { default: void 0 },
    attribution: { default: void 0 },
    detailFields: { default: void 0 },
    kinds: { default: void 0 },
    centerOnSelect: { type: Boolean, default: !0 },
    selectable: { type: Boolean, default: !0 },
    showList: { type: Boolean, default: !0 },
    listLimit: { default: 50 },
    labels: { default: () => ({}) },
    locale: { default: void 0 },
    controlLabels: { default: void 0 }
  }, {
    selected: {},
    selectedModifiers: {},
    visible: {},
    visibleModifiers: {}
  }),
  emits: /* @__PURE__ */ so(["ready", "boundschange", "hover", "select", "clear", "selectcluster", "selectgroup", "state", "error"], ["update:selected", "update:visible"]),
  setup(Q, { expose: mo, emit: yo }) {
    const s = Q, C = yo, i = lo(Q, "selected"), Me = lo(Q, "visible"), c = n(() => ({
      map: "Map",
      list: "Features in view",
      cluster: "{count} places",
      close: "Close details",
      loading: "Loading map",
      loadError: "The map could not be loaded.",
      keyboard: "Places on the map. Use the arrow keys to move between them, Enter to choose (Shift+Enter opens the places of a cluster), Escape to clear.",
      search: "Search places",
      inView: "{shown} of {total} places in view",
      matches: "{shown} of {total} places match",
      noneInView: "No places in view. Zoom out.",
      noMatches: "No place matches.",
      zoomIn: "Zoom in",
      back: "Back to the list",
      showMore: "Show more",
      clusterPartial: "This list shows only some of the places. Zoom in to see them all.",
      chosen: "{label} selected",
      inClusters: "and {count} more in clusters: zoom in",
      nothingOn: "Nothing is switched on.",
      noneInArea: "No places in this area.",
      noLongerReported: "No longer reported",
      groupHere: "{count} places here",
      zoomed: "Zoomed to {count} places",
      zoomToLayers: "Zoom in to see {layers}",
      moreLayers: "{count} more",
      perLayer: "Places per layer",
      showPlaces: "Show {count} places",
      ...s.labels
    })), L = (e, t) => e.replace(/\{(\w+)\}/g, (o, l) => {
      const a = t[l];
      return a === void 0 ? o : typeof a == "number" ? new Intl.NumberFormat(s.locale).format(a) : a;
    }), vt = Jo(), ft = S(), ce = S(), q = S(), Ke = S(), Ce = S(), pt = Be(), mt = Be(), yt = Be(), ho = Be(), ht = zl(ft), gt = n(() => ht.value > 0 && ht.value < 560), go = nl("(prefers-reduced-motion: reduce)"), F = (e) => go.value ? 0 : e, z = n(() => s.layers !== void 0), bo = n(() => Array.isArray(s.tiles) ? s.tiles : s.tiles ? [s.tiles] : []), Le = D(/* @__PURE__ */ new Map()), Oe = S();
    w(() => s.layers, () => Le.value = /* @__PURE__ */ new Map()), w(() => s.shape, () => Oe.value = void 0);
    const b = n(
      () => z.value ? kl(ut(s.layers), Me.value, s.kinds, Le.value) : wl(ut(s.points), ut(s.features), bo.value, s.kinds)
    ), N = n(() => b.value.features), B = n(() => b.value.tiles), ve = n(() => b.value.kinds), y = n(() => new Map([...N.value, ...b.value.live.flatMap((e) => e.features)].map((e) => [e.id, e])));
    n(() => new Set(b.value.live.map((e) => e.layerId)));
    const Te = (e) => e === void 0 ? void 0 : b.value.specs.get(e), je = (e) => b.value.specs.get(e)?.title ?? b.value.layers.find((t) => t.id === e)?.title ?? e, fe = (e) => dl(e, b.value.layers.find((t) => t.id === e.layerId)?.kind), Ue = n(() => N.value.filter((e) => !e.isShape).length > s.clusterAbove), bt = n(() => ({ ...s.clustering, radius: s.clustering?.radius ?? s.clusterRadius })), A = n(() => sl(bt.value, s.marker, b.value.layers.filter((e) => e.source === "features").length)), kt = (e) => ul(bt.value, s.marker, e.keys?.length ?? 0), wt = n(() => s.featureStyle ? (e) => s.featureStyle(fe(e)) : void 0), xt = n(() => s.center ?? (!z.value && !s.bounds ? [11.35, 46.5] : void 0)), It = n(() => s.styleUrl ?? Sl()), { map: _, status: zt, onStyleLoad: ko, setStyle: wo } = _l(ce, () => ({
      style: It.value,
      center: xt.value,
      zoom: s.zoom ?? (xt.value ? 8 : void 0),
      minZoom: s.minZoom ?? (z.value ? 2 : void 0),
      maxZoom: s.maxZoom ?? (z.value ? 18 : void 0),
      locale: s.controlLabels,
      attribution: s.attribution
    })), St = n(() => Oe.value ? Oe.value.wkt : s.shape), _t = n(() => St.value ? xl(St.value) : void 0), De = n(() => _t.value?.shape);
    w(
      _t,
      (e) => {
        e?.error && C("error", { code: "shape-invalid", message: e.error });
      },
      { immediate: !0 }
    );
    const k = D(), K = D(), R = S(), ae = S(), J = D(), Y = n(() => {
      const e = i.value;
      if (e === void 0) return;
      const t = y.value.get(e) ?? (J.value?.id === e ? J.value : void 0);
      return t ? t.source : R.value === e ? K.value : void 0;
    }), Mt = n(() => i.value !== void 0 && !y.value.has(i.value) && J.value?.id === i.value), W = n(() => {
      const e = i.value;
      if (e === void 0) return;
      const t = y.value.get(e) ?? (J.value?.id === e ? J.value : void 0);
      if (t) return fe(t);
      const o = R.value === e ? K.value : void 0;
      if (!o) return;
      const l = "geometry" in o;
      return {
        layerId: ae.value ?? "",
        id: k.value?.id ?? o.id,
        title: o.label,
        kind: o.kind,
        properties: o.properties ?? {},
        geometry: l ? o.geometry : { type: "Point", coordinates: [o.lng, o.lat] }
      };
    });
    function xo(e) {
      const t = e.id === void 0 ? void 0 : y.value.get(e.id);
      if (t) return fe(t);
      const o = e.feature;
      if (o)
        return {
          layerId: e.layerId ?? "",
          id: e.id ?? o.id,
          title: o.label,
          kind: o.kind,
          properties: o.properties ?? {},
          geometry: "geometry" in o ? o.geometry : { type: "Point", coordinates: [o.lng, o.lat] }
        };
    }
    const Ct = n(() => Te(W.value?.layerId));
    let g;
    const M = D([]), j = S(), G = D(), $e = S(), pe = S(!1), v = S(), O = S(), V = S(!1), me = S(""), He = S(""), U = D();
    let ye, Ze = !1, Lt = "", Ot = !1, he = 0, ee = "api", T, qe, ne;
    const Io = () => ({
      features: N.value,
      parts: b.value.parts,
      live: b.value.live,
      clustering: Ue.value,
      clusterSettings: A.value,
      tileRadius: kt,
      layers: b.value.layers,
      kinds: ve.value,
      tiles: B.value,
      activeKind: Y.value?.kind,
      activeId: i.value,
      activeTileId: k.value?.tiles ? k.value.id : i.value,
      interactive: s.selectable,
      area: De.value,
      featureStyle: wt.value,
      groups: Zt.value,
      expandZoom: s.groupOptions?.expandZoom,
      promoteOnSelect: s.groupOptions?.promoteOnSelect
    }), $ = (e) => e.id === void 0 ? void 0 : e.tiles && z.value && e.layerId ? Re(e.layerId, e.id) : e.id, We = (e) => {
      const t = L(c.value.cluster, { count: e.count }), o = e.layerCounts ? Object.entries(e.layerCounts).sort((l, a) => a[1] - l[1]).map(([l, a]) => `${je(l)} ${a}`) : [];
      return o.length > 1 ? `${t} (${o.join(", ")})` : t;
    }, ge = n(() => {
      let e = M.value;
      const t = j.value?.center;
      return e.length > po && t && (e = [...e].sort((o, l) => de([o.lng, o.lat], t) - de([l.lng, l.lat], t)).slice(0, po)), [...e].sort((o, l) => o.lng - l.lng || l.lat - o.lat);
    }), Tt = (e) => e.type === "cluster" ? We(e) : e.type === "group" ? L(c.value.groupHere, { count: e.count }) : e.label, X = n(() => {
      const e = ge.value;
      return e.find((t) => t.key === $e.value) ?? e.find((t) => $(t) !== void 0 && $(t) === i.value) ?? e[0];
    }), $t = (e) => `${yt}-${ge.value.indexOf(e)}`, be = n(() => !s.grouping && !N.value.some((e) => e.parentId) ? [] : hl(N.value.map(fe), s.grouping)), Ge = n(() => {
      const e = /* @__PURE__ */ new Map();
      for (const t of y.value.values()) e.set(t.recordId, [...e.get(t.recordId) ?? [], t]);
      return e;
    });
    function Ee(e) {
      const t = gl(e), o = (Ge.value.get(e.parent ?? t[0] ?? "") ?? [])[0]?.layerId, l = [];
      for (const a of t) {
        const r = Ge.value.get(a) ?? [], d = r.find((u) => u.layerId === o) ?? r[0];
        d && !l.includes(d) && l.push(d);
      }
      return l;
    }
    const Zt = n(
      () => be.value.map((e) => {
        const t = Ee(e), o = e.parent ? t.find((l) => l.recordId === e.parent) : void 0;
        return { id: e.id, keys: t.filter((l) => !l.isShape).map((l) => l.id), parent: o?.id };
      })
    );
    function zo(e = !1) {
      if (g) {
        if (M.value = g.inView(), ye) {
          const [t, o] = ye;
          ye = void 0;
          const l = [...M.value].sort((a, r) => de([a.lng, a.lat], [t, o]) - de([r.lng, r.lat], [t, o]))[0];
          l && ($e.value = l.key);
        }
        So(e);
      }
    }
    let Fe = !1;
    function ke(e = !1) {
      Fe ||= e, !he && (he = requestAnimationFrame(() => {
        he = 0;
        const t = Fe;
        Fe = !1, zo(t);
      }));
    }
    function So(e) {
      if (T === void 0) return;
      if (i.value !== T) {
        T = void 0;
        return;
      }
      const t = T, o = M.value.find((l) => l.type !== "cluster" && $(l) === t);
      o ? (T = void 0, k.value = o, K.value = o.feature, R.value = t, ae.value = o.layerId, g?.markSelected(o.tiles ? o.id : t, o), g?.look(), Rt()) : e && (T = void 0, C("error", { code: "selection-not-found", message: t }), i.value = void 0);
    }
    const _o = () => {
      const e = [], t = uo(N.value);
      t && e.push(t);
      for (const o of B.value) o.bounds && e.push(o.bounds);
      return e.length ? [Math.min(...e.map((o) => o[0])), Math.min(...e.map((o) => o[1])), Math.max(...e.map((o) => o[2])), Math.max(...e.map((o) => o[3]))] : void 0;
    };
    function Et(e) {
      const t = Math.min(...B.value.map((o) => o.minzoom ?? 0));
      B.value.length && Number.isFinite(t) && e.getZoom() < t && e.setZoom(t);
    }
    function Ft(e) {
      const t = _.value;
      if (!t) return;
      if (z.value) {
        if (!s.fit || Ot) return;
        const a = _o();
        if (!a) return;
        Ot = !0, t.fitBounds([[a[0], a[1]], [a[2], a[3]]], { padding: 40, maxZoom: 15, duration: e ? F(400) : 0 }), Et(t);
        return;
      }
      const o = uo(N.value), l = N.value.map((a) => a.id).join("|");
      !s.fitToData || !o || l === Lt || (Lt = l, t.fitBounds([[o[0], o[1]], [o[2], o[3]]], { padding: { top: 90, right: 50, bottom: 30, left: 50 }, maxZoom: 14, duration: e ? F(400) : 0 }));
    }
    function Nt(e) {
      if (!s.bounds) return;
      const [t, o, l, a] = s.bounds;
      e.fitBounds([[t, o], [l, a]], { padding: 40, maxZoom: 15, duration: 0 }), Et(e);
    }
    function Xe(e) {
      const t = e.getBounds(), o = [t.getWest(), t.getSouth(), t.getEast(), t.getNorth()], l = e.getCenter();
      return j.value = { bounds: o, center: [l.lng, l.lat], zoom: e.getZoom() }, o;
    }
    function Qe() {
      ne && clearTimeout(ne), ne = setTimeout(() => {
        ne = void 0;
        const e = j.value;
        e && C("state", { center: e.center, zoom: e.zoom, bounds: e.bounds, selected: i.value, layers: z.value ? Me.value ?? b.value.layers.map((t) => t.id) : [] });
      }, 200);
    }
    function Mo(e) {
      const { marker: t } = A.value, o = dt(t);
      return e.live || t.shape === "dot" ? [(e.live ? 16 : 16 * t.size) / 2 + 4, -9] : [34.5 * o + 2, -68 * o * 0.65];
    }
    function Bt(e, t) {
      const o = _.value;
      !e || !o || (t ? e.setOffset(Mo(t)).setLngLat([t.lng, t.lat]).addTo(o) : e.remove());
    }
    ko((e, t) => {
      if (!g) {
        g = Il(
          e,
          Io,
          {
            pick: (d, u) => {
              $e.value = d.key, qt(d, "pointer", u.shift);
            },
            hover: (d) => {
              G.value = d, C("hover", { feature: d ? xo(d) : void 0, layer: Te(d?.layerId) });
            },
            warn: (d, u) => C("error", { code: "data-ignored", layerId: d, message: u })
          },
          ce.value
        );
        const o = () => Object.assign(document.createElement("div"), { style: "pointer-events:none" }), [l, a] = [o(), o()], r = (d) => new t.Marker({ element: d, anchor: "top-left", offset: [36.5, -44] });
        U.value = { hover: r(l), selected: r(a), hoverElement: l, selectedElement: a }, e.on("movestart", () => {
          G.value && (G.value = void 0, C("hover", { feature: void 0, layer: void 0 }));
        }), e.on("idle", () => ke(!0)), e.on("moveend", () => {
          ke(), C("boundschange", Xe(e)), Qe();
        }), Xe(e), C("ready", e);
      }
      g.install(), g.look(), g.markSelected(k.value?.tiles ? k.value.id : i.value, k.value), s.bounds && Nt(e), Ft(!1), ke();
    }), w(() => s.bounds, () => _.value && Nt(_.value)), w([b, Ue, A, wt, De, Zt], () => {
      g?.sync(), Ft(!0), ke();
    }), w(It, (e) => wo(e)), w(
      [y, i],
      () => {
        const e = i.value === void 0 ? void 0 : y.value.get(i.value);
        e ? J.value = e : i.value === void 0 && (J.value = void 0);
      },
      { immediate: !0 }
    ), w(
      () => rl(A.value),
      (e) => {
        e && typeof process < "u" && process.env.NODE_ENV !== "production" && console.warn(e);
      },
      { immediate: !0 }
    );
    const Je = n(() => {
      const e = G.value ?? (pe.value ? X.value : void 0);
      return e?.type === "point" && $(e) !== i.value ? e : void 0;
    }), Ye = n(() => M.value.find((e) => e.type === "point" && $(e) === i.value));
    w(Je, (e) => Bt(U.value?.hover, e)), w(Ye, (e) => Bt(U.value?.selected, e));
    const Ne = D([]);
    function Co(e) {
      const { marker: t } = A.value;
      return e?.live || t.shape === "dot" ? { dot: e?.live ? 16 : 16 * t.size } : { extra: e?.extra ?? 0, scale: dt(t) };
    }
    function At() {
      const e = pe.value ? X.value : void 0, t = [];
      e && (e.type === "point" || e.type === "cluster" || e.type === "group") && t.push([e.lng, e.lat]);
      for (const o of Ne.value) {
        const l = y.value.get(o), a = l ? void 0 : M.value.find((r) => r.type === "point" && $(r) === o);
        l && !l.isShape ? t.push(l.position) : a && t.push([a.lng, a.lat]);
      }
      g?.ring(t, Co(e)), g?.markFocused(e);
    }
    w([X, pe, Ne], At), w(M, () => Ne.value.length && At()), w([G, i], () => g?.groupLink(G.value?.type === "point" && G.value.id ? G.value.id : i.value));
    const Pt = /* @__PURE__ */ new Set();
    w(
      [b, () => s.kinds],
      () => {
        if (typeof process > "u" || process.env.NODE_ENV === "production") return;
        const e = /* @__PURE__ */ new Set();
        for (const { source: o } of N.value) o.kind && e.add(o.kind);
        for (const o of B.value) o.kind && e.add(o.kind);
        const t = Object.fromEntries([...e].map((o) => [o, vo(o, ve.value, ce.value)]));
        for (const [o, l] of bl(t)) {
          const a = [o, l].sort().join("|");
          Pt.has(a) || (Pt.add(a), console.warn(`MapView: the kinds "${o}" and "${l}" have colours within 30 degrees of hue (${t[o]}, ${t[l]}). Name colours that differ more in the \`kinds\` prop, for example the map-kind-1 to map-kind-8 tokens.`));
        }
      },
      { immediate: !0 }
    );
    const et = n(() => (z.value ? [...new Set(b.value.layers.map((t) => t.kind))] : Object.keys(ve.value)).flatMap((t) => {
      const o = ve.value[t];
      return o?.label ? [{ kind: t, label: o.label, color: vo(t, ve.value, ce.value) }] : [];
    })), Lo = n(() => !!vt.legend || (z.value ? et.value.length > 1 : et.value.length > 0));
    function we(e) {
      He.value = "", le(() => He.value = e);
    }
    function Rt() {
      const e = W.value;
      e && (qe = e, C("select", { feature: e, layer: Te(e.layerId), source: ee }), ee = "api");
    }
    const Vt = n(() => new Set(B.value.flatMap((e) => [e.layerId, ...(e.keys ?? []).map((t) => t.id)]))), Kt = (e) => [...b.value.specs.keys()].filter((t) => e.startsWith(`${t}:`)).sort((t, o) => o.length - t.length)[0];
    let P;
    const tt = (e) => Vt.value.has(Kt(e) ?? "") || !z.value && B.value.length > 0, jt = (e) => {
      const t = z.value && !tt(e) ? Kt(e) : void 0;
      return t !== void 0 && [...y.value.values()].some((o) => o.layerId === t);
    };
    function Ut(e) {
      P = void 0, C("error", { code: "selection-not-found", message: e }), i.value = void 0;
    }
    function Dt(e) {
      T = e, P = void 0, Fe = !1, ke();
    }
    function Ht(e, t) {
      const o = y.value.get(e);
      if (Rt(), t) return;
      we(L(c.value.chosen, { label: o?.label ?? K.value?.label ?? e }));
      const l = _.value;
      if (!l || !s.centerOnSelect) return;
      if (!o) {
        k.value && R.value === e && l.easeTo({ center: [k.value.lng, k.value.lat], duration: F(500) });
        return;
      }
      if (o.isShape) {
        const [r, d, u, f] = o.bbox, Z = Xe(l);
        _e([r, d], Z) && _e([u, f], Z) ? l.easeTo({ center: o.position, duration: F(500) }) : l.fitBounds([[r, d], [u, f]], { padding: 60, maxZoom: 16, duration: F(500) });
        return;
      }
      const a = !M.value.some((r) => $(r) === e && r.type === "point");
      l.easeTo({
        center: o.position,
        zoom: a && Ue.value ? Math.max(l.getZoom(), A.value.clientMaxZoom + 1) : l.getZoom(),
        duration: F(500)
      });
    }
    w(i, (e, t) => {
      if (T !== e && (T = void 0), e === void 0 ? (K.value = void 0, k.value = void 0, R.value = void 0, P = void 0, t !== void 0 && C("clear", { previous: qe }), qe = void 0) : Ze || (v.value = void 0, O.value = void 0), Ze = !1, g?.look(), g?.markSelected(k.value?.tiles ? k.value.id : e, k.value), Qe(), e === void 0 || e === t) return;
      const o = !g && t === void 0;
      if (!y.value.has(e) && R.value !== e) {
        tt(e) ? Dt(e) : jt(e) ? Ut(e) : P = e;
        return;
      }
      Ht(e, o);
    }, { immediate: !0 }), w(y, () => {
      if (P === void 0 || i.value !== P) return;
      const e = P;
      y.value.has(e) ? (P = void 0, Ht(e, !1)) : jt(e) && Ut(e);
    }), w(Vt, () => {
      const e = P ?? T;
      e === void 0 || i.value !== e || (tt(e) ? P !== void 0 && Dt(e) : T !== void 0 && (P = T, T = void 0));
    }), w(Me, () => Qe());
    function qt(e, t, o = !1) {
      if (e.type === "group") {
        const a = be.value.find((r) => r.id === e.groupId);
        a && at(a, t === "keyboard");
        return;
      }
      if (e.type === "cluster") {
        o ? lt(e, t === "keyboard") : Oo(e, t === "keyboard");
        return;
      }
      const l = $(e);
      if (l !== void 0) {
        if (i.value === l) {
          i.value = void 0;
          return;
        }
        ee = t, k.value = e, K.value = y.value.has(l) ? void 0 : e.feature, R.value = l, ae.value = e.layerId, i.value = l, le(() => q.value?.focus());
      }
    }
    const Wt = (e) => e.tiles ? A.value.tileMaxZoom : A.value.clientMaxZoom + 1;
    async function Oo(e, t) {
      const o = _.value;
      if (!o || !g) return;
      const l = Math.min(await g.clusterZoom(e), Wt(e));
      if (l <= o.getZoom() + 0.01) return lt(e, t);
      ye = [e.lng, e.lat], v.value = void 0, o.easeTo({ center: [e.lng, e.lat], zoom: l, duration: F(600) }), we(L(c.value.zoomed, { count: e.count })), Gt(e);
    }
    const xe = D();
    let ot;
    function Gt(e) {
      ot && clearTimeout(ot), xe.value = e, e && (ot = setTimeout(() => xe.value = void 0, 8e3));
    }
    function To(e, t) {
      const o = vl(t), l = e.zoom ?? _.value?.getZoom() ?? j.value?.zoom ?? 0, a = e.tiles ? B.value.find((u) => u.id === e.sourceId) : void 0, r = a ? kt(a) : A.value.radius;
      if (o) return { count: e.count, bbox: io(o).map((u) => fl(u)), shape: { type: "Polygon", coordinates: [o] }, center: [e.lng, e.lat] };
      const d = pl([e.lng, e.lat], l, r);
      return { count: e.count, bbox: d, shape: co(d), center: [e.lng, e.lat] };
    }
    function Xt(e) {
      const { item: t } = e;
      return {
        ...To(t, e.positions.length >= (t.leaves ?? t.count) ? e.positions : []),
        layer: Te(t.layerId),
        layerCounts: t.layerCounts,
        members: e.members.map((o) => {
          const l = y.value.get(o.id);
          return { id: l?.recordId ?? o.id, title: o.label, layerId: l?.layerId ?? t.layerId };
        }),
        zoom: t.zoom ?? _.value?.getZoom() ?? 0
      };
    }
    async function lt(e, t) {
      i.value = void 0, O.value = void 0, V.value = !1, Gt(void 0);
      const o = { item: e, members: e.members ?? [], shown: ct, positions: [], more: e.clusterId !== void 0, loading: !1 };
      v.value = o, we(We(e)), e.clusterId !== void 0 && await Qt(ra), v.value?.item.key === e.key && C("selectcluster", Xt(v.value)), t && await le(() => q.value?.focus());
    }
    async function Qt(e = fo) {
      const t = v.value, o = g;
      if (!t || !o || t.item.clusterId === void 0 || t.loading) return;
      const { item: l } = t;
      t.loading = !0;
      const a = await o.clusterLeaves(l.sourceId, l.clusterId, e, t.members.length);
      if (v.value?.item.key === l.key) {
        t.members.push(...a.map((r) => ({ id: r.id, label: r.id.startsWith("group:") ? Zo(r.id.slice(6)) : y.value.get(r.id)?.label ?? r.id })));
        for (const r of a) {
          const d = r.position ?? y.value.get(r.id)?.position;
          d && t.positions.push(d);
        }
        t.more = t.members.length < (l.leaves ?? l.count) && a.length > 0, t.loading = !1;
      }
    }
    async function $o() {
      const e = v.value;
      e && (e.shown + ct > e.members.length && e.more && await Qt(fo), e.shown = Math.min(e.shown + ct, e.members.length));
    }
    function Zo(e) {
      const t = be.value.find((o) => o.id === e);
      return L(c.value.groupHere, { count: t ? Ee(t).length : 0 });
    }
    function Eo(e) {
      const t = v.value;
      if (!t) return;
      if (e.id.startsWith("group:")) {
        const a = be.value.find((r) => r.id === e.id.slice(6));
        a && at(a, !0);
        return;
      }
      Ze = !0;
      const o = y.value.get(e.id), l = o ? e.id : t.item.tiles && z.value && t.item.layerId ? Re(t.item.layerId, e.id) : e.id;
      if (i.value === l) {
        i.value = void 0;
        return;
      }
      ee = "list", k.value = void 0, R.value = l, ae.value = t.item.layerId, K.value = o ? void 0 : { id: e.id, label: e.label, lng: t.item.lng, lat: t.item.lat, kind: Fo(t.item), initial: void 0 }, i.value = l;
    }
    const Fo = (e) => B.value.find((t) => t.id === e.sourceId)?.kind;
    async function No() {
      const e = v.value, t = _.value;
      if (!e || !t || !g) return;
      const { item: o } = e;
      ye = [o.lng, o.lat];
      const l = await g.clusterZoom(o);
      t.easeTo({ center: [o.lng, o.lat], zoom: Math.min(l, Wt(o)), duration: F(500) }), v.value = void 0;
    }
    function Jt() {
      i.value = void 0, le(() => q.value?.focus());
    }
    function at(e, t = !0) {
      i.value = void 0, v.value = void 0, V.value = !1;
      const l = Ee(e).map(fe), a = e.parent ? l.find((Z) => Z.id === e.parent) : void 0, r = l.flatMap((Z) => Z.geometry.type === "Point" ? [Z.geometry.coordinates] : []), d = r[0] ?? [0, 0], u = io(r) ?? [d[0], d[1], d[0], d[1]], f = { count: l.length, bbox: u, shape: co(u), center: [(u[0] + u[2]) / 2, (u[1] + u[3]) / 2] };
      O.value = { group: e, members: l, parent: a, context: f }, we(L(c.value.groupHere, { count: l.length })), C("selectgroup", { group: e, members: l, parent: a, ...f }), t && le(() => q.value?.focus());
    }
    function Yt(e) {
      const t = y.value.get(e) ?? Ge.value.get(e)?.[0];
      t && (Ze = !0, ee = "list", k.value = void 0, i.value = t.id);
    }
    function Bo(e) {
      const t = ge.value;
      if (!t.length) return;
      const o = Math.max(0, t.findIndex((r) => r.key === X.value?.key)), l = {
        ArrowRight: t[o + 1],
        ArrowDown: t[o + 1],
        ArrowLeft: t[o - 1],
        ArrowUp: t[o - 1],
        Home: t[0],
        End: t[t.length - 1]
      };
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault(), X.value && s.selectable && qt(X.value, "keyboard", e.shiftKey);
        return;
      }
      if (!(e.key in l)) return;
      e.preventDefault();
      const a = l[e.key];
      a && ($e.value = a.key);
    }
    const nt = n(() => [...N.value, ...b.value.live.flatMap((e) => e.features)]), Ie = n(() => Math.max(1, s.listLimit)), ze = n(() => !z.value), Se = n(() => {
      if (!V.value) return { rows: [], total: 0, inClusters: 0 };
      const e = me.value.trim(), t = [];
      let o = 0;
      const l = nt.value;
      if (l.length) {
        let d;
        if (e && ze.value) {
          const u = il(l, e, Ie.value);
          d = u.items, o += u.total;
        } else {
          const u = j.value, f = u ? l.filter((Z) => _e(Z.position, u.bounds)) : l;
          o += f.length, d = u ? f.sort((Z, oo) => de(Z.position, u.center) - de(oo.position, u.center)).slice(0, Ie.value) : f.slice(0, Ie.value);
        }
        for (const u of d) t.push({ key: `f:${u.id}`, label: u.label, id: u.id, feature: u.source });
      }
      let a = 0;
      if (B.value.length) {
        const d = e.toLowerCase(), u = M.value.filter((f) => f.tiles && f.type !== "cluster" && (!e || !ze.value || f.label.toLowerCase().includes(d)));
        a = M.value.filter((f) => f.tiles && f.type === "cluster").reduce((f, Z) => f + Z.count, 0), o += u.length;
        for (const f of u.slice(0, Ie.value)) t.push({ key: f.key, label: f.label, id: $(f), item: f, feature: f.feature });
      }
      const r = j.value;
      for (const d of be.value) {
        const u = Ee(d);
        u.some((f) => !r || _e(f.position, r.bounds)) && t.push({ key: `g:${d.id}`, label: L(c.value.groupHere, { count: u.length }), group: d });
      }
      return { rows: t.slice(0, Ie.value), total: o, inClusters: a };
    }), Ao = n(() => L(me.value.trim() && ze.value ? c.value.matches : c.value.inView, { shown: Se.value.rows.length, total: Se.value.total })), Po = n(() => Se.value.inClusters ? L(c.value.inClusters, { count: Se.value.inClusters }) : void 0), Ro = n(() => {
      const e = j.value;
      return (e ? nt.value.filter((o) => _e(o.position, e.bounds)).length : nt.value.length) + M.value.filter((o) => o.tiles && o.type !== "cluster").length;
    });
    function Vo(e) {
      if (e.group) {
        at(e.group, !0);
        return;
      }
      e.id !== void 0 && (ee = "list", k.value = e.item, K.value = y.value.has(e.id) ? void 0 : e.feature, R.value = e.id, ae.value = e.item?.layerId, i.value = e.id, V.value = !1, le(() => (q.value ?? Ce.value?.querySelector("button"))?.focus()));
    }
    const Ko = n(() => !!Y.value && (!!vt.detail || z.value)), se = n(() => Ko.value ? "detail" : O.value ? "group" : v.value ? "cluster" : void 0), st = n(() => se.value === "detail" ? Y.value?.label : se.value === "group" ? L(c.value.groupHere, { count: O.value.members.length }) : v.value ? We(v.value.item) : void 0), jo = n(() => {
      const e = v.value;
      return e && !e.more && e.members.length < (e.item.leaves ?? e.item.count) ? c.value.clusterPartial : void 0;
    }), eo = n(() => Object.entries(v.value?.item.layerCounts ?? {}).sort((e, t) => t[1] - e[1]).map(([e, t]) => ({ id: e, title: je(e), count: t })));
    function re() {
      const e = !!q.value && q.value.contains(document.activeElement);
      i.value = void 0, v.value = void 0, O.value = void 0, e && le(() => (Ke.value?.tabIndex === 0 ? Ke.value : Ce.value?.querySelector("button"))?.focus());
    }
    function Uo() {
      V.value ? (V.value = !1, Ce.value?.querySelector("button")?.focus()) : (i.value !== void 0 || v.value || O.value) && re();
    }
    const rt = n(() => {
      const e = j.value?.zoom, t = e === void 0 ? void 0 : Ml(B.value, e, je);
      if (!t) return;
      const o = Cl(t.titles, s.locale, (l) => L(c.value.moreLayers, { count: l }));
      return { text: L(c.value.zoomToLayers, { layers: o }), minzoom: t.minzoom };
    });
    function Do(e) {
      _.value?.easeTo({ zoom: e, duration: F(600) });
    }
    const Ho = n(() => z.value && b.value.layers.length === 0), to = n(() => {
      const e = De.value;
      if (!e || !j.value) return !1;
      const t = e.type === "Polygon" ? [e.coordinates] : e.coordinates, o = (l) => t.some((a) => cl(l, { coordinates: a }));
      return !N.value.some((l) => o(l.position)) && !M.value.some((l) => o([l.lng, l.lat]));
    });
    w(to, (e) => e && we(c.value.noneInArea));
    function qo() {
      const e = _.value;
      if (!e) return [];
      const t = dt(A.value.marker);
      return M.value.map((o) => {
        const { x: l, y: a } = e.project([o.lng, o.lat]), r = A.value.marker.shape === "dot", d = (r ? 16 : yl) * t, u = (r ? 16 : ml + (o.extra ?? 0)) * t, f = o.id === void 0 ? void 0 : y.value.get(o.id);
        return {
          key: $(o),
          layerId: o.layerId,
          id: f?.recordId ?? o.id,
          title: Tt(o),
          type: o.type,
          count: o.count,
          position: [o.lng, o.lat],
          screen: { x: l, y: a },
          box: { x: l - d / 2, y: r ? a - u / 2 : a + 8 * t - u, width: d, height: u }
        };
      });
    }
    function Wo(e, t) {
      const o = z.value ? Re(e, t) : t, l = M.value.find((a) => a.type !== "cluster" && $(a) === o);
      return !y.value.has(o) && !l ? !1 : (l && !y.value.has(o) && (k.value = l, K.value = l.feature, R.value = o, ae.value = l.layerId), ee = "api", i.value = o, !0);
    }
    function Go(e) {
      _.value?.fitBounds([[e[0], e[1]], [e[2], e[3]]], { padding: 40, maxZoom: 15, duration: F(1e3) });
    }
    function Xo(e) {
      _.value?.easeTo({ center: e.center, ...e.zoom !== void 0 ? { zoom: e.zoom } : {}, duration: F(1e3) });
    }
    return mo({
      /** The MapLibre `Map`, once created, for tools that draw on it. */
      map: _,
      featuresInView: qo,
      select: Wo,
      clearSelection: () => {
        i.value = void 0;
      },
      fitTo: Go,
      flyTo: Xo,
      /** Rings the given selection keys on the map, from a search or a list row; an empty list removes them. */
      highlight: (e) => {
        Ne.value = e;
      },
      setLayerVisibility: (e) => {
        Me.value = e;
      },
      /** Replaces the features of a `features` or `live` layer, as a page that does not rebuild its `layers` array would; the layer's own array applies again when the page passes `layers` again. */
      setFeatures: (e, t) => {
        Le.value = new Map(Le.value).set(e, t);
      },
      /** Shows an area given as WKT, or removes it with undefined; the `shape` prop applies again when it changes. */
      setArea: (e) => {
        Oe.value = { wkt: e };
      }
    }), Yo(() => {
      he && cancelAnimationFrame(he), ne && clearTimeout(ne), g?.destroy(), U.value?.hover.remove(), U.value?.selected.remove();
    }), (e, t) => (p(), m("div", {
      ref_key: "root",
      ref: ft,
      role: "region",
      "aria-label": c.value.map,
      class: "map-core relative isolate h-full min-h-80 w-full overflow-hidden rounded-control border border-line bg-surface-muted",
      onKeydown: el(Uo, ["esc"])
    }, [
      I("div", {
        ref_key: "canvas",
        ref: ce,
        style: { position: "absolute", inset: "0" }
      }, null, 512),
      E(zt) === "loading" ? (p(), m("p", Zl, h(c.value.loading), 1)) : E(zt) === "error" ? (p(), m("p", El, h(c.value.loadError), 1)) : x("", !0),
      I("p", {
        id: E(mt),
        class: "sr-only"
      }, h(c.value.keyboard), 9, Fl),
      I("p", Nl, h(He.value), 1),
      Q.selectable ? (p(), m("div", {
        key: 2,
        id: E(yt),
        ref_key: "proxy",
        ref: Ke,
        role: "listbox",
        "aria-label": c.value.list,
        "aria-describedby": E(mt),
        "aria-activedescendant": X.value ? $t(X.value) : void 0,
        tabindex: ge.value.length ? 0 : -1,
        class: "sr-only",
        onKeydown: Bo,
        onFocus: t[0] || (t[0] = (o) => pe.value = !0),
        onBlur: t[1] || (t[1] = (o) => pe.value = !1)
      }, [
        (p(!0), m(ue, null, Ae(ge.value, (o) => (p(), m("div", {
          id: $t(o),
          key: o.key,
          role: "option",
          "aria-selected": $(o) !== void 0 && $(o) === i.value
        }, h(Tt(o)), 9, Al))), 128))
      ], 40, Bl)) : x("", !0),
      U.value && Je.value ? (p(), Pe(ao, {
        key: 3,
        to: U.value.hoverElement
      }, [
        I("span", Pl, h(Je.value.label), 1)
      ], 8, ["to"])) : x("", !0),
      U.value && Ye.value ? (p(), Pe(ao, {
        key: 4,
        to: U.value.selectedElement
      }, [
        I("span", Rl, h(Ye.value.label), 1)
      ], 8, ["to"])) : x("", !0),
      Q.showList || e.$slots.toolbar ? (p(), m("div", Vl, [
        I("div", Kl, [
          Q.showList ? (p(), m("span", {
            key: 0,
            ref_key: "listToggle",
            ref: Ce,
            class: "inline-flex"
          }, [
            te(Ve, {
              size: "sm",
              "aria-expanded": V.value,
              "aria-controls": E(pt),
              onClick: t[2] || (t[2] = (o) => V.value = !V.value)
            }, {
              default: ie(() => [
                oe(h(c.value.list) + " (" + h(Ro.value) + ") ", 1)
              ]),
              _: 1
            }, 8, ["aria-expanded", "aria-controls"])
          ], 512)) : x("", !0),
          H(e.$slots, "toolbar")
        ]),
        V.value ? (p(), Pe(Tl, {
          key: 0,
          id: E(pt),
          query: me.value,
          "onUpdate:query": t[3] || (t[3] = (o) => me.value = o),
          rows: Se.value.rows,
          summary: Ao.value,
          "search-label": c.value.search,
          searchable: ze.value,
          note: Po.value,
          empty: me.value.trim() && ze.value ? c.value.noMatches : c.value.noneInView,
          selected: i.value,
          onChoose: t[4] || (t[4] = (o) => Vo(o))
        }, tl({ _: 2 }, [
          e.$slots.header ? {
            name: "header",
            fn: ie(() => [
              H(e.$slots, "header")
            ]),
            key: "0"
          } : void 0
        ]), 1032, ["id", "query", "rows", "summary", "search-label", "searchable", "note", "empty", "selected"])) : x("", !0)
      ])) : x("", !0),
      I("div", jl, [
        H(e.$slots, "status"),
        Ho.value ? (p(), m("div", Ul, [
          H(e.$slots, "empty", {}, () => [
            oe(h(c.value.nothingOn), 1)
          ])
        ])) : x("", !0),
        rt.value ? (p(), m("div", Dl, [
          oe(h(rt.value.text) + " ", 1),
          te(Ve, {
            size: "xs",
            onClick: t[5] || (t[5] = (o) => Do(rt.value.minzoom))
          }, {
            default: ie(() => [
              oe(h(c.value.zoomIn), 1)
            ]),
            _: 1
          })
        ])) : x("", !0),
        xe.value ? (p(), m("div", Hl, [
          te(Ve, {
            size: "xs",
            onClick: t[6] || (t[6] = (o) => lt(xe.value, !0))
          }, {
            default: ie(() => [
              oe(h(L(c.value.showPlaces, { count: xe.value.count })), 1)
            ]),
            _: 1
          })
        ])) : x("", !0),
        to.value ? (p(), m("div", ql, h(c.value.noneInArea), 1)) : x("", !0)
      ]),
      Lo.value && !(gt.value && se.value) ? (p(), m("div", Wl, [
        H(e.$slots, "legend", {}, () => [
          I("ul", Gl, [
            (p(!0), m(ue, null, Ae(et.value, (o) => (p(), m("li", {
              key: o.kind,
              class: "flex items-center gap-2"
            }, [
              I("span", {
                class: "size-3 shrink-0 rounded-full border border-ink",
                style: ol({ background: o.color }),
                "aria-hidden": "true"
              }, null, 4),
              oe(h(o.label), 1)
            ]))), 128))
          ])
        ])
      ])) : x("", !0),
      se.value ? (p(), m("aside", {
        key: 7,
        ref_key: "panel",
        ref: q,
        role: "dialog",
        "aria-modal": "false",
        tabindex: "-1",
        "aria-label": st.value,
        class: it([
          "absolute z-20 overflow-auto border border-line bg-surface p-4 outline-none",
          gt.value ? "inset-x-0 bottom-7 max-h-[70%] rounded-t-control border-x-0" : "bottom-3 left-3 max-h-[calc(100%-1.5rem)] w-80 max-w-[calc(100%-1.5rem)] rounded-control"
        ])
      }, [
        I("button", {
          type: "button",
          "aria-label": c.value.close,
          title: c.value.close,
          class: it(["absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-control text-ink hover:bg-surface-muted", E(ro)]),
          onClick: re
        }, [
          te(E(ll), {
            class: "size-4",
            "aria-hidden": "true"
          })
        ], 10, Ql),
        se.value === "detail" && Y.value && W.value ? (p(), m(ue, { key: 0 }, [
          v.value ? (p(), Pe(Ve, {
            key: 0,
            size: "xs",
            variant: "ghost",
            class: "mb-2 -ml-1.5",
            onClick: Jt
          }, {
            leading: ie(() => [
              te(E(al), { "aria-hidden": "true" })
            ]),
            default: ie(() => [
              oe(" " + h(c.value.back), 1)
            ]),
            _: 1
          })) : x("", !0),
          I("div", Jl, [
            H(e.$slots, "detail", {
              point: Y.value,
              feature: Y.value,
              record: W.value,
              layer: Ct.value,
              close: re,
              back: v.value ? Jt : void 0,
              gone: Mt.value
            }, () => [
              te(Ol, {
                "heading-id": E(ho),
                title: W.value.title,
                kind: W.value.kind,
                properties: W.value.properties,
                fields: Q.detailFields
              }, null, 8, ["heading-id", "title", "kind", "properties", "fields"])
            ]),
            Mt.value ? (p(), m("p", Yl, h(c.value.noLongerReported), 1)) : x("", !0),
            e.$slots.actions ? (p(), m("div", ea, [
              H(e.$slots, "actions", {
                feature: Y.value,
                record: W.value,
                layer: Ct.value,
                close: re
              })
            ])) : x("", !0)
          ])
        ], 64)) : se.value === "group" && O.value ? H(e.$slots, "group", no({
          group: O.value.group,
          members: O.value.members,
          parent: O.value.parent
        }, O.value.context, {
          close: re,
          select: Yt
        }), () => [
          I("h3", ta, h(st.value), 1),
          I("ul", oa, [
            (p(!0), m(ue, null, Ae(O.value.members, (o) => (p(), m("li", {
              key: o.layerId + o.id
            }, [
              I("button", {
                type: "button",
                class: it(["block w-full rounded-inner px-2 py-2 text-left text-body text-ink hover:bg-surface-muted pointer-coarse:min-h-touch", E(ro)]),
                onClick: (l) => Yt(o.layerId ? E(Re)(o.layerId, o.id) : o.id)
              }, h(o.title), 11, la)
            ]))), 128))
          ])
        ], void 0, 1) : v.value ? H(e.$slots, "cluster", no(Xt(v.value), { close: re }), () => [
          I("h3", aa, h(st.value), 1),
          eo.value.length > 1 ? (p(), m(ue, { key: 0 }, [
            I("p", na, h(c.value.perLayer), 1),
            I("ul", sa, [
              (p(!0), m(ue, null, Ae(eo.value, (o) => (p(), m("li", {
                key: o.id
              }, h(o.title) + ": " + h(o.count), 1))), 128))
            ])
          ], 64)) : x("", !0),
          te(Ll, {
            members: v.value.members.slice(0, v.value.shown),
            "zoom-label": c.value.zoomIn,
            "more-label": c.value.showMore,
            partial: jo.value,
            more: v.value.shown < v.value.members.length || v.value.more,
            loading: v.value.loading,
            selected: i.value,
            onChoose: Eo,
            onZoom: No,
            onMore: $o
          }, null, 8, ["members", "zoom-label", "more-label", "partial", "more", "loading", "selected"])
        ], void 0, 2) : x("", !0)
      ], 10, Xl)) : x("", !0)
    ], 40, $l));
  }
});
export {
  Ca as default
};
