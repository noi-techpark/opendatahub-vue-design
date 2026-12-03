import { defineComponent as Qo, useModel as lo, computed as s, useSlots as Jo, ref as S, useId as Be, shallowRef as D, watch as w, toRaw as it, onBeforeUnmount as Yo, openBlock as p, createElementBlock as m, withKeys as el, createElementVNode as x, unref as E, toDisplayString as h, createCommentVNode as I, Fragment as re, renderList as Ae, createBlock as Pe, Teleport as ao, createVNode as te, withCtx as ue, createTextVNode as ie, renderSlot as H, createSlots as tl, normalizeClass as Re, normalizeStyle as ol, mergeProps as no, mergeModels as so, nextTick as oe } from "vue";
import { X as ll, ArrowLeft as al } from "@lucide/vue";
import { focusRing as ro } from "../../../utils/classes.js";
import { useMediaQuery as nl } from "../../../utils/useMediaQuery.js";
import { resolveClustering as sl, radiusWarning as rl, tileRadius as ul } from "../../../utils/maps/clustering.js";
import { distance2 as de, matchFeatures as il, inBbox as Me, layerKey as Ve, recordOfScene as dl, unionBbox as uo } from "../../../utils/maps/features.js";
import { bboxOfPositions as io, bboxToPolygon as co, inPolygon as cl, convexHull as vl, round as fl, clusterCell as pl } from "../../../utils/maps/geo.js";
import { markerScale as dt } from "../../../utils/maps/layers.js";
import { pinHeight as ml, pinWidth as yl } from "../../../utils/maps/pinImage.js";
import { resolveGroups as hl, membersOfGroup as gl } from "../../../utils/maps/grouping.js";
import { pinColorOf as vo, closeKinds as bl } from "../../../utils/maps/kinds.js";
import { compileLayers as kl, compileLegacy as wl } from "../../../utils/maps/layerModel.js";
import { parseShape as xl } from "../../../utils/maps/shape.js";
import { createScene as Il } from "../../../utils/maps/scene.js";
import { useElementWidth as zl, configuredMapStyle as Sl, useMapInstance as Ml } from "../../../utils/maps/useMapInstance.js";
import { zoomNotice as Ll, layersPhrase as _l } from "../../../utils/maps/zoomNotice.js";
import Ke from "../../actions/Button/Button.vue.js";
import Cl from "./MapClusterList.vue.js";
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
  key: 0,
  class: "rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, Ul = {
  key: 1,
  class: "pointer-events-auto flex max-w-full items-center gap-2 rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, Dl = { class: "min-w-0" }, Hl = {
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
}, ta = { class: "mb-3 pr-8 text-ui font-bold" }, oa = { class: "-mx-1 max-h-64 divide-y divide-line overflow-auto" }, la = ["onClick"], aa = { class: "mb-3 pr-8 text-ui font-bold" }, na = { class: "text-caption text-ink-muted" }, sa = { class: "mb-3 text-body-sm" }, ra = 500, fo = 100, ct = 25, po = 150, _a = /* @__PURE__ */ Qo({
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
    showLegend: { type: Boolean, default: !0 },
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
  setup(q, { expose: mo, emit: yo }) {
    const n = q, _ = yo, i = lo(q, "selected"), Le = lo(q, "visible"), c = s(() => ({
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
      ...n.labels
    })), C = (e, t) => e.replace(/\{(\w+)\}/g, (o, l) => {
      const a = t[l];
      return a === void 0 ? o : typeof a == "number" ? new Intl.NumberFormat(n.locale).format(a) : a;
    }), vt = Jo(), ft = S(), ce = S(), W = S(), je = S(), _e = S(), pt = Be(), mt = Be(), yt = Be(), ho = Be(), ht = zl(ft), gt = s(() => ht.value > 0 && ht.value < 560), go = nl("(prefers-reduced-motion: reduce)"), F = (e) => go.value ? 0 : e, z = s(() => n.layers !== void 0), bo = s(() => Array.isArray(n.tiles) ? n.tiles : n.tiles ? [n.tiles] : []), Ce = D(/* @__PURE__ */ new Map()), Oe = S();
    w(() => n.layers, () => Ce.value = /* @__PURE__ */ new Map()), w(() => n.shape, () => Oe.value = void 0);
    const b = s(
      () => z.value ? kl(it(n.layers), Le.value, n.kinds, Ce.value) : wl(it(n.points), it(n.features), bo.value, n.kinds)
    ), N = s(() => b.value.features), B = s(() => b.value.tiles), ve = s(() => b.value.kinds), y = s(() => new Map([...N.value, ...b.value.live.flatMap((e) => e.features)].map((e) => [e.id, e])));
    s(() => new Set(b.value.live.map((e) => e.layerId)));
    const Te = (e) => e === void 0 ? void 0 : b.value.specs.get(e), Ue = (e) => b.value.specs.get(e)?.title ?? b.value.layers.find((t) => t.id === e)?.title ?? e, fe = (e) => dl(e, b.value.layers.find((t) => t.id === e.layerId)?.kind), De = s(() => N.value.filter((e) => !e.isShape).length > n.clusterAbove), bt = s(() => ({ ...n.clustering, radius: n.clustering?.radius ?? n.clusterRadius })), A = s(() => sl(bt.value, n.marker, b.value.layers.filter((e) => e.source === "features").length)), kt = (e) => ul(bt.value, n.marker, e.keys?.length ?? 0), wt = s(() => n.featureStyle ? (e) => n.featureStyle(fe(e)) : void 0), xt = s(() => n.center ?? (!z.value && !n.bounds ? [11.35, 46.5] : void 0)), It = s(() => n.styleUrl ?? Sl()), { map: M, status: zt, onStyleLoad: ko, setStyle: wo } = Ml(ce, () => ({
      style: It.value,
      center: xt.value,
      zoom: n.zoom ?? (xt.value ? 8 : void 0),
      minZoom: n.minZoom ?? (z.value ? 2 : void 0),
      maxZoom: n.maxZoom ?? (z.value ? 18 : void 0),
      locale: n.controlLabels,
      attribution: n.attribution
    })), St = s(() => Oe.value ? Oe.value.wkt : n.shape), Mt = s(() => St.value ? xl(St.value) : void 0), He = s(() => Mt.value?.shape);
    w(
      Mt,
      (e) => {
        e?.error && _("error", { code: "shape-invalid", message: e.error });
      },
      { immediate: !0 }
    );
    const k = D(), K = D(), R = S(), le = S(), J = D(), Y = s(() => {
      const e = i.value;
      if (e === void 0) return;
      const t = y.value.get(e) ?? (J.value?.id === e ? J.value : void 0);
      return t ? t.source : R.value === e ? K.value : void 0;
    }), Lt = s(() => i.value !== void 0 && !y.value.has(i.value) && J.value?.id === i.value), G = s(() => {
      const e = i.value;
      if (e === void 0) return;
      const t = y.value.get(e) ?? (J.value?.id === e ? J.value : void 0);
      if (t) return fe(t);
      const o = R.value === e ? K.value : void 0;
      if (!o) return;
      const l = "geometry" in o;
      return {
        layerId: le.value ?? "",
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
    const _t = s(() => Te(G.value?.layerId));
    let g;
    const L = D([]), j = S(), X = D(), $e = S(), pe = S(!1), v = S(), O = S(), V = S(!1), me = S(""), qe = S(""), U = D();
    let ye, Ze = !1, Ct = "", Ot = !1, he = 0, ee = "api", T, We, ae;
    const Io = () => ({
      features: N.value,
      parts: b.value.parts,
      live: b.value.live,
      clustering: De.value,
      clusterSettings: A.value,
      tileRadius: kt,
      layers: b.value.layers,
      kinds: ve.value,
      tiles: B.value,
      activeKind: Y.value?.kind,
      activeId: i.value,
      activeTileId: k.value?.tiles ? k.value.id : i.value,
      interactive: n.selectable,
      area: He.value,
      featureStyle: wt.value,
      groups: Zt.value,
      expandZoom: n.groupOptions?.expandZoom,
      promoteOnSelect: n.groupOptions?.promoteOnSelect
    }), $ = (e) => e.id === void 0 ? void 0 : e.tiles && z.value && e.layerId ? Ve(e.layerId, e.id) : e.id, Ge = (e) => {
      const t = C(c.value.cluster, { count: e.count }), o = e.layerCounts ? Object.entries(e.layerCounts).sort((l, a) => a[1] - l[1]).map(([l, a]) => `${Ue(l)} ${a}`) : [];
      return o.length > 1 ? `${t} (${o.join(", ")})` : t;
    }, ge = s(() => {
      let e = L.value;
      const t = j.value?.center;
      return e.length > po && t && (e = [...e].sort((o, l) => de([o.lng, o.lat], t) - de([l.lng, l.lat], t)).slice(0, po)), [...e].sort((o, l) => o.lng - l.lng || l.lat - o.lat);
    }), Tt = (e) => e.type === "cluster" ? Ge(e) : e.type === "group" ? C(c.value.groupHere, { count: e.count }) : e.label, Q = s(() => {
      const e = ge.value;
      return e.find((t) => t.key === $e.value) ?? e.find((t) => $(t) !== void 0 && $(t) === i.value) ?? e[0];
    }), $t = (e) => `${yt}-${ge.value.indexOf(e)}`, be = s(() => !n.grouping && !N.value.some((e) => e.parentId) ? [] : hl(N.value.map(fe), n.grouping)), Xe = s(() => {
      const e = /* @__PURE__ */ new Map();
      for (const t of y.value.values()) e.set(t.recordId, [...e.get(t.recordId) ?? [], t]);
      return e;
    });
    function Ee(e) {
      const t = gl(e), o = (Xe.value.get(e.parent ?? t[0] ?? "") ?? [])[0]?.layerId, l = [];
      for (const a of t) {
        const r = Xe.value.get(a) ?? [], d = r.find((u) => u.layerId === o) ?? r[0];
        d && !l.includes(d) && l.push(d);
      }
      return l;
    }
    const Zt = s(
      () => be.value.map((e) => {
        const t = Ee(e), o = e.parent ? t.find((l) => l.recordId === e.parent) : void 0;
        return { id: e.id, keys: t.filter((l) => !l.isShape).map((l) => l.id), parent: o?.id };
      })
    );
    function zo(e = !1) {
      if (g) {
        if (L.value = g.inView(), ye) {
          const [t, o] = ye;
          ye = void 0;
          const l = [...L.value].sort((a, r) => de([a.lng, a.lat], [t, o]) - de([r.lng, r.lat], [t, o]))[0];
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
      const t = T, o = L.value.find((l) => l.type !== "cluster" && $(l) === t);
      o ? (T = void 0, k.value = o, K.value = o.feature, R.value = t, le.value = o.layerId, g?.markSelected(o.tiles ? o.id : t, o), g?.look(), Rt()) : e && (T = void 0, _("error", { code: "selection-not-found", message: t }), i.value = void 0);
    }
    const Mo = () => {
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
      const t = M.value;
      if (!t) return;
      if (z.value) {
        if (!n.fit || Ot) return;
        const a = Mo();
        if (!a) return;
        Ot = !0, t.fitBounds([[a[0], a[1]], [a[2], a[3]]], { padding: 40, maxZoom: 15, duration: e ? F(400) : 0 }), Et(t);
        return;
      }
      const o = uo(N.value), l = N.value.map((a) => a.id).join("|");
      !n.fitToData || !o || l === Ct || (Ct = l, t.fitBounds([[o[0], o[1]], [o[2], o[3]]], { padding: { top: 90, right: 50, bottom: 30, left: 50 }, maxZoom: 14, duration: e ? F(400) : 0 }));
    }
    function Nt(e) {
      if (!n.bounds) return;
      const [t, o, l, a] = n.bounds;
      e.fitBounds([[t, o], [l, a]], { padding: 40, maxZoom: 15, duration: 0 }), Et(e);
    }
    function Qe(e) {
      const t = e.getBounds(), o = [t.getWest(), t.getSouth(), t.getEast(), t.getNorth()], l = e.getCenter();
      return j.value = { bounds: o, center: [l.lng, l.lat], zoom: e.getZoom() }, o;
    }
    function Je() {
      ae && clearTimeout(ae), ae = setTimeout(() => {
        ae = void 0;
        const e = j.value;
        e && _("state", { center: e.center, zoom: e.zoom, bounds: e.bounds, selected: i.value, layers: z.value ? Le.value ?? b.value.layers.map((t) => t.id) : [] });
      }, 200);
    }
    function Lo(e) {
      const { marker: t } = A.value, o = dt(t);
      return e.live || t.shape === "dot" ? [(e.live ? 16 : 16 * t.size) / 2 + 4, -9] : [34.5 * o + 2, -68 * o * 0.65];
    }
    function Bt(e, t) {
      const o = M.value;
      !e || !o || (t ? e.setOffset(Lo(t)).setLngLat([t.lng, t.lat]).addTo(o) : e.remove());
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
              X.value = d, _("hover", { feature: d ? xo(d) : void 0, layer: Te(d?.layerId) });
            },
            warn: (d, u) => _("error", { code: "data-ignored", layerId: d, message: u })
          },
          ce.value
        );
        const o = () => Object.assign(document.createElement("div"), { style: "pointer-events:none" }), [l, a] = [o(), o()], r = (d) => new t.Marker({ element: d, anchor: "top-left", offset: [36.5, -44] });
        U.value = { hover: r(l), selected: r(a), hoverElement: l, selectedElement: a }, e.on("movestart", () => {
          X.value && (X.value = void 0, _("hover", { feature: void 0, layer: void 0 }));
        }), e.on("idle", () => ke(!0)), e.on("moveend", () => {
          ke(), _("boundschange", Qe(e)), Je();
        }), Qe(e), _("ready", e);
      }
      g.install(), g.look(), g.markSelected(k.value?.tiles ? k.value.id : i.value, k.value), n.bounds && Nt(e), Ft(!1), ke();
    }), w(() => n.bounds, () => M.value && Nt(M.value)), w([b, De, A, wt, He, Zt], () => {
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
    const Ye = s(() => {
      const e = X.value ?? (pe.value ? Q.value : void 0);
      return e?.type === "point" && $(e) !== i.value ? e : void 0;
    }), et = s(() => L.value.find((e) => e.type === "point" && $(e) === i.value));
    w(Ye, (e) => Bt(U.value?.hover, e)), w(et, (e) => Bt(U.value?.selected, e));
    const Ne = D([]);
    function _o(e) {
      const { marker: t } = A.value;
      return e?.live || t.shape === "dot" ? { dot: e?.live ? 16 : 16 * t.size } : { extra: e?.extra ?? 0, scale: dt(t) };
    }
    function At() {
      const e = pe.value ? Q.value : void 0, t = [];
      e && (e.type === "point" || e.type === "cluster" || e.type === "group") && t.push([e.lng, e.lat]);
      for (const o of Ne.value) {
        const l = y.value.get(o), a = l ? void 0 : L.value.find((r) => r.type === "point" && $(r) === o);
        l && !l.isShape ? t.push(l.position) : a && t.push([a.lng, a.lat]);
      }
      g?.ring(t, _o(e)), g?.markFocused(e);
    }
    w([Q, pe, Ne], At), w(L, () => Ne.value.length && At()), w([X, i], () => g?.groupLink(X.value?.type === "point" && X.value.id ? X.value.id : i.value));
    const Pt = /* @__PURE__ */ new Set();
    w(
      [b, () => n.kinds],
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
    const tt = s(() => (z.value ? [...new Set(b.value.layers.map((t) => t.kind))] : Object.keys(ve.value)).flatMap((t) => {
      const o = ve.value[t];
      return o?.label ? [{ kind: t, label: o.label, color: vo(t, ve.value, ce.value) }] : [];
    })), Co = s(() => n.showLegend && (!!vt.legend || (z.value ? tt.value.length > 1 : tt.value.length > 0)));
    function we(e) {
      qe.value = "", oe(() => qe.value = e);
    }
    function Rt() {
      const e = G.value;
      e && (We = e, _("select", { feature: e, layer: Te(e.layerId), source: ee }), ee = "api");
    }
    const Vt = s(() => new Set(B.value.flatMap((e) => [e.layerId, ...(e.keys ?? []).map((t) => t.id)]))), Kt = (e) => [...b.value.specs.keys()].filter((t) => e.startsWith(`${t}:`)).sort((t, o) => o.length - t.length)[0];
    let P;
    const ot = (e) => Vt.value.has(Kt(e) ?? "") || !z.value && B.value.length > 0, jt = (e) => {
      const t = z.value && !ot(e) ? Kt(e) : void 0;
      return t !== void 0 && [...y.value.values()].some((o) => o.layerId === t);
    };
    function Ut(e) {
      P = void 0, _("error", { code: "selection-not-found", message: e }), i.value = void 0;
    }
    function Dt(e) {
      T = e, P = void 0, Fe = !1, ke();
    }
    function Ht(e, t) {
      const o = y.value.get(e);
      if (Rt(), t) return;
      we(C(c.value.chosen, { label: o?.label ?? K.value?.label ?? e }));
      const l = M.value;
      if (!l || !n.centerOnSelect) return;
      if (!o) {
        k.value && R.value === e && l.easeTo({ center: [k.value.lng, k.value.lat], duration: F(500) });
        return;
      }
      if (o.isShape) {
        const [r, d, u, f] = o.bbox, Z = Qe(l);
        Me([r, d], Z) && Me([u, f], Z) ? l.easeTo({ center: o.position, duration: F(500) }) : l.fitBounds([[r, d], [u, f]], { padding: 60, maxZoom: 16, duration: F(500) });
        return;
      }
      const a = !L.value.some((r) => $(r) === e && r.type === "point");
      l.easeTo({
        center: o.position,
        zoom: a && De.value ? Math.max(l.getZoom(), A.value.clientMaxZoom + 1) : l.getZoom(),
        duration: F(500)
      });
    }
    w(i, (e, t) => {
      if (T !== e && (T = void 0), e === void 0 ? (K.value = void 0, k.value = void 0, R.value = void 0, P = void 0, t !== void 0 && _("clear", { previous: We }), We = void 0) : Ze || (v.value = void 0, O.value = void 0), Ze = !1, g?.look(), g?.markSelected(k.value?.tiles ? k.value.id : e, k.value), Je(), e === void 0 || e === t) return;
      const o = !g && t === void 0;
      if (!y.value.has(e) && R.value !== e) {
        ot(e) ? Dt(e) : jt(e) ? Ut(e) : P = e;
        return;
      }
      Ht(e, o);
    }, { immediate: !0 }), w(y, () => {
      if (P === void 0 || i.value !== P) return;
      const e = P;
      y.value.has(e) ? (P = void 0, Ht(e, !1)) : jt(e) && Ut(e);
    }), w(Vt, () => {
      const e = P ?? T;
      e === void 0 || i.value !== e || (ot(e) ? P !== void 0 && Dt(e) : T !== void 0 && (P = T, T = void 0));
    }), w(Le, () => Je());
    function qt(e, t, o = !1) {
      if (e.type === "group") {
        const a = be.value.find((r) => r.id === e.groupId);
        a && nt(a, t === "keyboard");
        return;
      }
      if (e.type === "cluster") {
        o ? at(e, t === "keyboard") : Oo(e, t === "keyboard");
        return;
      }
      const l = $(e);
      if (l !== void 0) {
        if (i.value === l) {
          i.value = void 0;
          return;
        }
        ee = t, k.value = e, K.value = y.value.has(l) ? void 0 : e.feature, R.value = l, le.value = e.layerId, i.value = l, oe(() => W.value?.focus());
      }
    }
    const Wt = (e) => e.tiles ? A.value.tileMaxZoom : A.value.clientMaxZoom + 1;
    async function Oo(e, t) {
      const o = M.value;
      if (!o || !g) return;
      const l = Math.min(await g.clusterZoom(e), Wt(e));
      if (l <= o.getZoom() + 0.01) return at(e, t);
      ye = [e.lng, e.lat], v.value = void 0, o.easeTo({ center: [e.lng, e.lat], zoom: l, duration: F(600) }), we(C(c.value.zoomed, { count: e.count })), Gt(e);
    }
    const xe = D();
    let lt;
    function Gt(e) {
      lt && clearTimeout(lt), xe.value = e, e && (lt = setTimeout(() => xe.value = void 0, 8e3));
    }
    function To(e, t) {
      const o = vl(t), l = e.zoom ?? M.value?.getZoom() ?? j.value?.zoom ?? 0, a = e.tiles ? B.value.find((u) => u.id === e.sourceId) : void 0, r = a ? kt(a) : A.value.radius;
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
        zoom: t.zoom ?? M.value?.getZoom() ?? 0
      };
    }
    async function at(e, t) {
      i.value = void 0, O.value = void 0, V.value = !1, Gt(void 0);
      const o = { item: e, members: e.members ?? [], shown: ct, positions: [], more: e.clusterId !== void 0, loading: !1 };
      v.value = o, we(Ge(e)), e.clusterId !== void 0 && await Qt(ra), v.value?.item.key === e.key && _("selectcluster", Xt(v.value)), t && await oe(() => W.value?.focus());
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
      return C(c.value.groupHere, { count: t ? Ee(t).length : 0 });
    }
    function Eo(e) {
      const t = v.value;
      if (!t) return;
      if (e.id.startsWith("group:")) {
        const a = be.value.find((r) => r.id === e.id.slice(6));
        a && nt(a, !0);
        return;
      }
      Ze = !0;
      const o = y.value.get(e.id), l = o ? e.id : t.item.tiles && z.value && t.item.layerId ? Ve(t.item.layerId, e.id) : e.id;
      if (i.value === l) {
        i.value = void 0;
        return;
      }
      ee = "list", k.value = void 0, R.value = l, le.value = t.item.layerId, K.value = o ? void 0 : { id: e.id, label: e.label, lng: t.item.lng, lat: t.item.lat, kind: Fo(t.item), initial: void 0 }, i.value = l;
    }
    const Fo = (e) => B.value.find((t) => t.id === e.sourceId)?.kind;
    async function No() {
      const e = v.value, t = M.value;
      if (!e || !t || !g) return;
      const { item: o } = e;
      ye = [o.lng, o.lat];
      const l = await g.clusterZoom(o);
      t.easeTo({ center: [o.lng, o.lat], zoom: Math.min(l, Wt(o)), duration: F(500) }), v.value = void 0;
    }
    function Jt() {
      i.value = void 0, oe(() => W.value?.focus());
    }
    function nt(e, t = !0) {
      i.value = void 0, v.value = void 0, V.value = !1;
      const l = Ee(e).map(fe), a = e.parent ? l.find((Z) => Z.id === e.parent) : void 0, r = l.flatMap((Z) => Z.geometry.type === "Point" ? [Z.geometry.coordinates] : []), d = r[0] ?? [0, 0], u = io(r) ?? [d[0], d[1], d[0], d[1]], f = { count: l.length, bbox: u, shape: co(u), center: [(u[0] + u[2]) / 2, (u[1] + u[3]) / 2] };
      O.value = { group: e, members: l, parent: a, context: f }, we(C(c.value.groupHere, { count: l.length })), _("selectgroup", { group: e, members: l, parent: a, ...f }), t && oe(() => W.value?.focus());
    }
    function Yt(e) {
      const t = y.value.get(e) ?? Xe.value.get(e)?.[0];
      t && (Ze = !0, ee = "list", k.value = void 0, i.value = t.id);
    }
    function Bo(e) {
      const t = ge.value;
      if (!t.length) return;
      const o = Math.max(0, t.findIndex((r) => r.key === Q.value?.key)), l = {
        ArrowRight: t[o + 1],
        ArrowDown: t[o + 1],
        ArrowLeft: t[o - 1],
        ArrowUp: t[o - 1],
        Home: t[0],
        End: t[t.length - 1]
      };
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault(), Q.value && n.selectable && qt(Q.value, "keyboard", e.shiftKey);
        return;
      }
      if (!(e.key in l)) return;
      e.preventDefault();
      const a = l[e.key];
      a && ($e.value = a.key);
    }
    const st = s(() => [...N.value, ...b.value.live.flatMap((e) => e.features)]), Ie = s(() => Math.max(1, n.listLimit)), ze = s(() => !z.value), Se = s(() => {
      if (!V.value) return { rows: [], total: 0, inClusters: 0 };
      const e = me.value.trim(), t = [];
      let o = 0;
      const l = st.value;
      if (l.length) {
        let d;
        if (e && ze.value) {
          const u = il(l, e, Ie.value);
          d = u.items, o += u.total;
        } else {
          const u = j.value, f = u ? l.filter((Z) => Me(Z.position, u.bounds)) : l;
          o += f.length, d = u ? f.sort((Z, oo) => de(Z.position, u.center) - de(oo.position, u.center)).slice(0, Ie.value) : f.slice(0, Ie.value);
        }
        for (const u of d) t.push({ key: `f:${u.id}`, label: u.label, id: u.id, feature: u.source });
      }
      let a = 0;
      if (B.value.length) {
        const d = e.toLowerCase(), u = L.value.filter((f) => f.tiles && f.type !== "cluster" && (!e || !ze.value || f.label.toLowerCase().includes(d)));
        a = L.value.filter((f) => f.tiles && f.type === "cluster").reduce((f, Z) => f + Z.count, 0), o += u.length;
        for (const f of u.slice(0, Ie.value)) t.push({ key: f.key, label: f.label, id: $(f), item: f, feature: f.feature });
      }
      const r = j.value;
      for (const d of be.value) {
        const u = Ee(d);
        u.some((f) => !r || Me(f.position, r.bounds)) && t.push({ key: `g:${d.id}`, label: C(c.value.groupHere, { count: u.length }), group: d });
      }
      return { rows: t.slice(0, Ie.value), total: o, inClusters: a };
    }), Ao = s(() => C(me.value.trim() && ze.value ? c.value.matches : c.value.inView, { shown: Se.value.rows.length, total: Se.value.total })), Po = s(() => Se.value.inClusters ? C(c.value.inClusters, { count: Se.value.inClusters }) : void 0), Ro = s(() => {
      const e = j.value;
      return (e ? st.value.filter((o) => Me(o.position, e.bounds)).length : st.value.length) + L.value.filter((o) => o.tiles && o.type !== "cluster").length;
    });
    function Vo(e) {
      if (e.group) {
        nt(e.group, !0);
        return;
      }
      e.id !== void 0 && (ee = "list", k.value = e.item, K.value = y.value.has(e.id) ? void 0 : e.feature, R.value = e.id, le.value = e.item?.layerId, i.value = e.id, V.value = !1, oe(() => (W.value ?? _e.value?.querySelector("button"))?.focus()));
    }
    const Ko = s(() => !!Y.value && (!!vt.detail || z.value)), ne = s(() => Ko.value ? "detail" : O.value ? "group" : v.value ? "cluster" : void 0), rt = s(() => ne.value === "detail" ? Y.value?.label : ne.value === "group" ? C(c.value.groupHere, { count: O.value.members.length }) : v.value ? Ge(v.value.item) : void 0), jo = s(() => {
      const e = v.value;
      return e && !e.more && e.members.length < (e.item.leaves ?? e.item.count) ? c.value.clusterPartial : void 0;
    }), eo = s(() => Object.entries(v.value?.item.layerCounts ?? {}).sort((e, t) => t[1] - e[1]).map(([e, t]) => ({ id: e, title: Ue(e), count: t })));
    function se() {
      const e = !!W.value && W.value.contains(document.activeElement);
      i.value = void 0, v.value = void 0, O.value = void 0, e && oe(() => (je.value?.tabIndex === 0 ? je.value : _e.value?.querySelector("button"))?.focus());
    }
    function Uo() {
      V.value ? (V.value = !1, _e.value?.querySelector("button")?.focus()) : (i.value !== void 0 || v.value || O.value) && se();
    }
    const ut = s(() => {
      const e = j.value?.zoom, t = e === void 0 ? void 0 : Ll(B.value, e, Ue);
      if (!t) return;
      const o = _l(t.titles, n.locale, (l) => C(c.value.moreLayers, { count: l }));
      return { text: C(c.value.zoomToLayers, { layers: o }), minzoom: t.minzoom };
    });
    function Do(e) {
      M.value?.easeTo({ zoom: e, duration: F(600) });
    }
    const Ho = s(() => z.value && b.value.layers.length === 0), to = s(() => {
      const e = He.value;
      if (!e || !j.value) return !1;
      const t = e.type === "Polygon" ? [e.coordinates] : e.coordinates, o = (l) => t.some((a) => cl(l, { coordinates: a }));
      return !N.value.some((l) => o(l.position)) && !L.value.some((l) => o([l.lng, l.lat]));
    });
    w(to, (e) => e && we(c.value.noneInArea));
    function qo() {
      const e = M.value;
      if (!e) return [];
      const t = dt(A.value.marker);
      return L.value.map((o) => {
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
      const o = z.value ? Ve(e, t) : t, l = L.value.find((a) => a.type !== "cluster" && $(a) === o);
      return !y.value.has(o) && !l ? !1 : (l && !y.value.has(o) && (k.value = l, K.value = l.feature, R.value = o, le.value = l.layerId), ee = "api", i.value = o, !0);
    }
    function Go(e) {
      M.value?.fitBounds([[e[0], e[1]], [e[2], e[3]]], { padding: 40, maxZoom: 15, duration: F(1e3) });
    }
    function Xo(e) {
      M.value?.easeTo({ center: e.center, ...e.zoom !== void 0 ? { zoom: e.zoom } : {}, duration: F(1e3) });
    }
    return mo({
      /** The MapLibre `Map`, once created, for tools that draw on it. */
      map: M,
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
        Le.value = e;
      },
      /** Replaces the features of a `features` or `live` layer, as a page that does not rebuild its `layers` array would; the layer's own array applies again when the page passes `layers` again. */
      setFeatures: (e, t) => {
        Ce.value = new Map(Ce.value).set(e, t);
      },
      /** Shows an area given as WKT, or removes it with undefined; the `shape` prop applies again when it changes. */
      setArea: (e) => {
        Oe.value = { wkt: e };
      }
    }), Yo(() => {
      he && cancelAnimationFrame(he), ae && clearTimeout(ae), g?.destroy(), U.value?.hover.remove(), U.value?.selected.remove();
    }), (e, t) => (p(), m("div", {
      ref_key: "root",
      ref: ft,
      role: "region",
      "aria-label": c.value.map,
      class: "map-core relative isolate h-full min-h-80 w-full overflow-hidden rounded-control border border-line bg-surface-muted",
      onKeydown: el(Uo, ["esc"])
    }, [
      x("div", {
        ref_key: "canvas",
        ref: ce,
        style: { position: "absolute", inset: "0" }
      }, null, 512),
      E(zt) === "loading" ? (p(), m("p", Zl, h(c.value.loading), 1)) : E(zt) === "error" ? (p(), m("p", El, h(c.value.loadError), 1)) : I("", !0),
      x("p", {
        id: E(mt),
        class: "sr-only"
      }, h(c.value.keyboard), 9, Fl),
      x("p", Nl, h(qe.value), 1),
      q.selectable ? (p(), m("div", {
        key: 2,
        id: E(yt),
        ref_key: "proxy",
        ref: je,
        role: "listbox",
        "aria-label": c.value.list,
        "aria-describedby": E(mt),
        "aria-activedescendant": Q.value ? $t(Q.value) : void 0,
        tabindex: ge.value.length ? 0 : -1,
        class: "sr-only",
        onKeydown: Bo,
        onFocus: t[0] || (t[0] = (o) => pe.value = !0),
        onBlur: t[1] || (t[1] = (o) => pe.value = !1)
      }, [
        (p(!0), m(re, null, Ae(ge.value, (o) => (p(), m("div", {
          id: $t(o),
          key: o.key,
          role: "option",
          "aria-selected": $(o) !== void 0 && $(o) === i.value
        }, h(Tt(o)), 9, Al))), 128))
      ], 40, Bl)) : I("", !0),
      U.value && Ye.value ? (p(), Pe(ao, {
        key: 3,
        to: U.value.hoverElement
      }, [
        x("span", Pl, h(Ye.value.label), 1)
      ], 8, ["to"])) : I("", !0),
      U.value && et.value ? (p(), Pe(ao, {
        key: 4,
        to: U.value.selectedElement
      }, [
        x("span", Rl, h(et.value.label), 1)
      ], 8, ["to"])) : I("", !0),
      q.showList || e.$slots.toolbar ? (p(), m("div", Vl, [
        x("div", Kl, [
          q.showList ? (p(), m("span", {
            key: 0,
            ref_key: "listToggle",
            ref: _e,
            class: "inline-flex"
          }, [
            te(Ke, {
              size: "sm",
              "aria-expanded": V.value,
              "aria-controls": E(pt),
              onClick: t[2] || (t[2] = (o) => V.value = !V.value)
            }, {
              default: ue(() => [
                ie(h(c.value.list) + " (" + h(Ro.value) + ") ", 1)
              ]),
              _: 1
            }, 8, ["aria-expanded", "aria-controls"])
          ], 512)) : I("", !0),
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
            fn: ue(() => [
              H(e.$slots, "header")
            ]),
            key: "0"
          } : void 0
        ]), 1032, ["id", "query", "rows", "summary", "search-label", "searchable", "note", "empty", "selected"])) : I("", !0)
      ])) : I("", !0),
      x("div", {
        role: "status",
        class: Re([
          "pointer-events-none absolute left-3 z-10 flex max-w-[calc(100%-4.5rem)] flex-col items-start gap-1 text-body-sm sm:left-1/2 sm:top-3 sm:max-w-[calc(100%-8rem)] sm:-translate-x-1/2 sm:items-center",
          // Below the toolbar row on a phone, where the two would meet; at the top when there is no toolbar.
          q.showList || e.$slots.toolbar ? "top-14" : "top-3"
        ])
      }, [
        H(e.$slots, "status"),
        Ho.value ? (p(), m("div", jl, [
          H(e.$slots, "empty", {}, () => [
            ie(h(c.value.nothingOn), 1)
          ])
        ])) : I("", !0),
        ut.value ? (p(), m("div", Ul, [
          x("span", Dl, h(ut.value.text), 1),
          te(Ke, {
            class: "shrink-0",
            size: "xs",
            onClick: t[5] || (t[5] = (o) => Do(ut.value.minzoom))
          }, {
            default: ue(() => [
              ie(h(c.value.zoomIn), 1)
            ]),
            _: 1
          })
        ])) : I("", !0),
        xe.value ? (p(), m("div", Hl, [
          te(Ke, {
            size: "xs",
            onClick: t[6] || (t[6] = (o) => at(xe.value, !0))
          }, {
            default: ue(() => [
              ie(h(C(c.value.showPlaces, { count: xe.value.count })), 1)
            ]),
            _: 1
          })
        ])) : I("", !0),
        to.value ? (p(), m("div", ql, h(c.value.noneInArea), 1)) : I("", !0)
      ], 2),
      Co.value && !(gt.value && ne.value) ? (p(), m("div", Wl, [
        H(e.$slots, "legend", {}, () => [
          x("ul", Gl, [
            (p(!0), m(re, null, Ae(tt.value, (o) => (p(), m("li", {
              key: o.kind,
              class: "flex items-center gap-2"
            }, [
              x("span", {
                class: "size-3 shrink-0 rounded-full border border-ink",
                style: ol({ background: o.color }),
                "aria-hidden": "true"
              }, null, 4),
              ie(h(o.label), 1)
            ]))), 128))
          ])
        ])
      ])) : I("", !0),
      ne.value ? (p(), m("aside", {
        key: 7,
        ref_key: "panel",
        ref: W,
        role: "dialog",
        "aria-modal": "false",
        tabindex: "-1",
        "aria-label": rt.value,
        class: Re([
          "absolute z-20 overflow-auto border border-line bg-surface p-4 outline-none",
          gt.value ? "inset-x-0 bottom-7 max-h-[70%] rounded-t-control border-x-0" : "bottom-3 left-3 max-h-[calc(100%-1.5rem)] w-80 max-w-[calc(100%-1.5rem)] rounded-control"
        ])
      }, [
        x("button", {
          type: "button",
          "aria-label": c.value.close,
          title: c.value.close,
          class: Re(["absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-control text-ink hover:bg-surface-muted", E(ro)]),
          onClick: se
        }, [
          te(E(ll), {
            class: "size-4",
            "aria-hidden": "true"
          })
        ], 10, Ql),
        ne.value === "detail" && Y.value && G.value ? (p(), m(re, { key: 0 }, [
          v.value ? (p(), Pe(Ke, {
            key: 0,
            size: "xs",
            variant: "ghost",
            class: "mb-2 -ml-1.5",
            onClick: Jt
          }, {
            leading: ue(() => [
              te(E(al), { "aria-hidden": "true" })
            ]),
            default: ue(() => [
              ie(" " + h(c.value.back), 1)
            ]),
            _: 1
          })) : I("", !0),
          x("div", Jl, [
            H(e.$slots, "detail", {
              point: Y.value,
              feature: Y.value,
              record: G.value,
              layer: _t.value,
              close: se,
              back: v.value ? Jt : void 0,
              gone: Lt.value
            }, () => [
              te(Ol, {
                "heading-id": E(ho),
                title: G.value.title,
                kind: G.value.kind,
                properties: G.value.properties,
                fields: q.detailFields
              }, null, 8, ["heading-id", "title", "kind", "properties", "fields"])
            ]),
            Lt.value ? (p(), m("p", Yl, h(c.value.noLongerReported), 1)) : I("", !0),
            e.$slots.actions ? (p(), m("div", ea, [
              H(e.$slots, "actions", {
                feature: Y.value,
                record: G.value,
                layer: _t.value,
                close: se
              })
            ])) : I("", !0)
          ])
        ], 64)) : ne.value === "group" && O.value ? H(e.$slots, "group", no({
          group: O.value.group,
          members: O.value.members,
          parent: O.value.parent
        }, O.value.context, {
          close: se,
          select: Yt
        }), () => [
          x("h3", ta, h(rt.value), 1),
          x("ul", oa, [
            (p(!0), m(re, null, Ae(O.value.members, (o) => (p(), m("li", {
              key: o.layerId + o.id
            }, [
              x("button", {
                type: "button",
                class: Re(["block w-full rounded-inner px-2 py-2 text-left text-body text-ink hover:bg-surface-muted pointer-coarse:min-h-touch", E(ro)]),
                onClick: (l) => Yt(o.layerId ? E(Ve)(o.layerId, o.id) : o.id)
              }, h(o.title), 11, la)
            ]))), 128))
          ])
        ], void 0, 1) : v.value ? H(e.$slots, "cluster", no(Xt(v.value), { close: se }), () => [
          x("h3", aa, h(rt.value), 1),
          eo.value.length > 1 ? (p(), m(re, { key: 0 }, [
            x("p", na, h(c.value.perLayer), 1),
            x("ul", sa, [
              (p(!0), m(re, null, Ae(eo.value, (o) => (p(), m("li", {
                key: o.id
              }, h(o.title) + ": " + h(o.count), 1))), 128))
            ])
          ], 64)) : I("", !0),
          te(Cl, {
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
        ], void 0, 2) : I("", !0)
      ], 10, Xl)) : I("", !0)
    ], 40, $l));
  }
});
export {
  _a as default
};
