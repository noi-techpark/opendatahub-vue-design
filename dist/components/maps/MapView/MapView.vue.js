import { defineComponent as Qo, useModel as oo, computed as n, useSlots as Jo, ref as S, useId as Ae, shallowRef as D, watch as w, toRaw as rt, onBeforeUnmount as Yo, openBlock as f, createElementBlock as m, withKeys as el, createElementVNode as x, unref as Z, toDisplayString as h, createCommentVNode as I, Fragment as te, renderList as _e, createBlock as Re, Teleport as lo, createVNode as oe, withCtx as ie, createTextVNode as le, renderSlot as H, createSlots as tl, normalizeStyle as ol, normalizeClass as ut, mergeProps as ao, mergeModels as no, nextTick as ae } from "vue";
import { X as ll, ArrowLeft as al } from "@lucide/vue";
import { focusRing as so } from "../../../utils/classes.js";
import { useMediaQuery as nl } from "../../../utils/useMediaQuery.js";
import { resolveClustering as sl, radiusWarning as rl, tileRadius as ul } from "../../../utils/maps/clustering.js";
import { distance2 as de, matchFeatures as il, inBbox as Me, layerKey as Pe, recordOfScene as dl, unionBbox as ro } from "../../../utils/maps/features.js";
import { bboxOfPositions as uo, bboxToPolygon as io, inPolygon as cl, convexHull as vl, round as fl, clusterCell as pl } from "../../../utils/maps/geo.js";
import { markerScale as it } from "../../../utils/maps/layers.js";
import { pinHeight as ml, pinWidth as yl } from "../../../utils/maps/pinImage.js";
import { resolveGroups as hl, membersOfGroup as gl } from "../../../utils/maps/grouping.js";
import { pinColorOf as co, closeKinds as bl } from "../../../utils/maps/kinds.js";
import { compileLayers as kl, compileLegacy as wl } from "../../../utils/maps/layerModel.js";
import { parseShape as xl } from "../../../utils/maps/shape.js";
import { createScene as Il } from "../../../utils/maps/scene.js";
import { useElementWidth as zl, configuredMapStyle as Sl, useMapInstance as _l } from "../../../utils/maps/useMapInstance.js";
import Ve from "../../actions/Button/Button.vue.js";
import Ml from "./MapClusterList.vue.js";
import Cl from "./MapDefaultDetail.vue.js";
import Ol from "./MapPlaces.vue.js";
const Ll = ["aria-label"], Tl = {
  key: 0,
  role: "status",
  class: "absolute inset-0 flex items-center justify-center text-body text-ink-muted"
}, $l = {
  key: 1,
  role: "alert",
  class: "absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 text-center text-body text-ink-muted"
}, Zl = ["id"], El = {
  role: "status",
  class: "sr-only"
}, Fl = ["id", "aria-label", "aria-describedby", "aria-activedescendant", "tabindex"], Bl = ["id", "aria-selected"], Nl = {
  "aria-hidden": "true",
  class: "whitespace-nowrap rounded-inner border border-line bg-surface px-1.5 text-caption text-ink"
}, Al = {
  "aria-hidden": "true",
  class: "whitespace-nowrap rounded-inner border border-line bg-surface px-1.5 text-caption text-ink"
}, Rl = {
  key: 5,
  class: "pointer-events-none absolute bottom-8 left-3 top-3 z-20 flex w-[calc(100%-4.5rem)] flex-col items-start gap-2"
}, Pl = { class: "pointer-events-auto flex max-w-full flex-wrap items-start gap-2" }, Vl = {
  role: "status",
  class: "pointer-events-none absolute left-1/2 top-3 z-10 flex max-w-[calc(100%-8rem)] -translate-x-1/2 flex-col items-center gap-1 text-body-sm"
}, Kl = {
  key: 0,
  class: "rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, jl = {
  key: 1,
  class: "pointer-events-auto rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, Ul = {
  key: 2,
  class: "rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
}, Dl = {
  key: 6,
  class: "absolute bottom-8 right-3 z-10 max-w-[calc(100%-1.5rem)] rounded-control border border-line bg-surface px-2.5 py-1.5 text-body-sm text-ink"
}, Hl = { class: "flex flex-col gap-1" }, ql = ["aria-label"], Wl = ["aria-label", "title"], Gl = { class: "pr-8" }, Xl = {
  key: 0,
  role: "status",
  class: "mt-2 text-body-sm text-ink-muted"
}, Ql = {
  key: 1,
  class: "mt-3 flex flex-wrap gap-2"
}, Jl = { class: "mb-3 pr-8 text-ui font-bold" }, Yl = { class: "-mx-1 max-h-64 divide-y divide-line overflow-auto" }, ea = ["onClick"], ta = { class: "mb-3 pr-8 text-ui font-bold" }, oa = { class: "text-caption text-ink-muted" }, la = { class: "mb-3 text-body-sm" }, aa = 500, vo = 100, dt = 25, fo = 150, za = /* @__PURE__ */ Qo({
  __name: "MapView",
  props: /* @__PURE__ */ no({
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
    controlLabels: { default: void 0 }
  }, {
    selected: {},
    selectedModifiers: {},
    visible: {},
    visibleModifiers: {}
  }),
  emits: /* @__PURE__ */ no(["ready", "boundschange", "hover", "select", "clear", "selectcluster", "selectgroup", "state", "error"], ["update:selected", "update:visible"]),
  setup(Q, { expose: po, emit: mo }) {
    const s = Q, C = mo, i = oo(Q, "selected"), Ce = oo(Q, "visible"), c = n(() => ({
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
      zoomTo: "Zoom in to see {layer}",
      perLayer: "Places per layer",
      showPlaces: "Show {count} places",
      ...s.labels
    })), E = (e, t) => e.replace(/\{(\w+)\}/g, (o, l) => {
      const a = t[l];
      return a === void 0 ? o : typeof a == "number" ? new Intl.NumberFormat().format(a) : a;
    }), ct = Jo(), vt = S(), ce = S(), q = S(), Ke = S(), Oe = S(), ft = Ae(), pt = Ae(), mt = Ae(), yo = Ae(), yt = zl(vt), ht = n(() => yt.value > 0 && yt.value < 560), ho = nl("(prefers-reduced-motion: reduce)"), F = (e) => ho.value ? 0 : e, z = n(() => s.layers !== void 0), go = n(() => Array.isArray(s.tiles) ? s.tiles : s.tiles ? [s.tiles] : []), Le = D(/* @__PURE__ */ new Map()), Te = S();
    w(() => s.layers, () => Le.value = /* @__PURE__ */ new Map()), w(() => s.shape, () => Te.value = void 0);
    const b = n(
      () => z.value ? kl(rt(s.layers), Ce.value, s.kinds, Le.value) : wl(rt(s.points), rt(s.features), go.value, s.kinds)
    ), B = n(() => b.value.features), N = n(() => b.value.tiles), ve = n(() => b.value.kinds), y = n(() => new Map([...B.value, ...b.value.live.flatMap((e) => e.features)].map((e) => [e.id, e])));
    n(() => new Set(b.value.live.map((e) => e.layerId)));
    const $e = (e) => e === void 0 ? void 0 : b.value.specs.get(e), je = (e) => b.value.specs.get(e)?.title ?? b.value.layers.find((t) => t.id === e)?.title ?? e, fe = (e) => dl(e, b.value.layers.find((t) => t.id === e.layerId)?.kind), Ue = n(() => B.value.filter((e) => !e.isShape).length > s.clusterAbove), gt = n(() => ({ ...s.clustering, radius: s.clustering?.radius ?? s.clusterRadius })), A = n(() => sl(gt.value, s.marker, b.value.layers.filter((e) => e.source === "features").length)), bt = (e) => ul(gt.value, s.marker, e.keys?.length ?? 0), kt = n(() => s.featureStyle ? (e) => s.featureStyle(fe(e)) : void 0), wt = n(() => s.center ?? (!z.value && !s.bounds ? [11.35, 46.5] : void 0)), xt = n(() => s.styleUrl ?? Sl()), { map: _, status: It, onStyleLoad: bo, setStyle: ko } = _l(ce, () => ({
      style: xt.value,
      center: wt.value,
      zoom: s.zoom ?? (wt.value ? 8 : void 0),
      minZoom: s.minZoom ?? (z.value ? 2 : void 0),
      maxZoom: s.maxZoom ?? (z.value ? 18 : void 0),
      locale: s.controlLabels,
      attribution: s.attribution
    })), zt = n(() => Te.value ? Te.value.wkt : s.shape), St = n(() => zt.value ? xl(zt.value) : void 0), De = n(() => St.value?.shape);
    w(
      St,
      (e) => {
        e?.error && C("error", { code: "shape-invalid", message: e.error });
      },
      { immediate: !0 }
    );
    const k = D(), K = D(), P = S(), ne = S(), J = D(), Y = n(() => {
      const e = i.value;
      if (e === void 0) return;
      const t = y.value.get(e) ?? (J.value?.id === e ? J.value : void 0);
      return t ? t.source : P.value === e ? K.value : void 0;
    }), _t = n(() => i.value !== void 0 && !y.value.has(i.value) && J.value?.id === i.value), W = n(() => {
      const e = i.value;
      if (e === void 0) return;
      const t = y.value.get(e) ?? (J.value?.id === e ? J.value : void 0);
      if (t) return fe(t);
      const o = P.value === e ? K.value : void 0;
      if (!o) return;
      const l = "geometry" in o;
      return {
        layerId: ne.value ?? "",
        id: k.value?.id ?? o.id,
        title: o.label,
        kind: o.kind,
        properties: o.properties ?? {},
        geometry: l ? o.geometry : { type: "Point", coordinates: [o.lng, o.lat] }
      };
    });
    function wo(e) {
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
    const Mt = n(() => $e(W.value?.layerId));
    let g;
    const M = D([]), j = S(), G = D(), Ze = S(), pe = S(!1), v = S(), O = S(), V = S(!1), me = S(""), He = S(""), U = D();
    let ye, Ee = !1, Ct = "", Ot = !1, he = 0, ee = "api", L, qe, se;
    const xo = () => ({
      features: B.value,
      parts: b.value.parts,
      live: b.value.live,
      clustering: Ue.value,
      clusterSettings: A.value,
      tileRadius: bt,
      layers: b.value.layers,
      kinds: ve.value,
      tiles: N.value,
      activeKind: Y.value?.kind,
      activeId: i.value,
      activeTileId: k.value?.tiles ? k.value.id : i.value,
      interactive: s.selectable,
      area: De.value,
      featureStyle: kt.value,
      groups: $t.value,
      expandZoom: s.groupOptions?.expandZoom,
      promoteOnSelect: s.groupOptions?.promoteOnSelect
    }), T = (e) => e.id === void 0 ? void 0 : e.tiles && z.value && e.layerId ? Pe(e.layerId, e.id) : e.id, We = (e) => {
      const t = E(c.value.cluster, { count: e.count }), o = e.layerCounts ? Object.entries(e.layerCounts).sort((l, a) => a[1] - l[1]).map(([l, a]) => `${je(l)} ${a}`) : [];
      return o.length > 1 ? `${t} (${o.join(", ")})` : t;
    }, ge = n(() => {
      let e = M.value;
      const t = j.value?.center;
      return e.length > fo && t && (e = [...e].sort((o, l) => de([o.lng, o.lat], t) - de([l.lng, l.lat], t)).slice(0, fo)), [...e].sort((o, l) => o.lng - l.lng || l.lat - o.lat);
    }), Lt = (e) => e.type === "cluster" ? We(e) : e.type === "group" ? E(c.value.groupHere, { count: e.count }) : e.label, X = n(() => {
      const e = ge.value;
      return e.find((t) => t.key === Ze.value) ?? e.find((t) => T(t) !== void 0 && T(t) === i.value) ?? e[0];
    }), Tt = (e) => `${mt}-${ge.value.indexOf(e)}`, be = n(() => !s.grouping && !B.value.some((e) => e.parentId) ? [] : hl(B.value.map(fe), s.grouping)), Ge = n(() => {
      const e = /* @__PURE__ */ new Map();
      for (const t of y.value.values()) e.set(t.recordId, [...e.get(t.recordId) ?? [], t]);
      return e;
    });
    function Fe(e) {
      const t = gl(e), o = (Ge.value.get(e.parent ?? t[0] ?? "") ?? [])[0]?.layerId, l = [];
      for (const a of t) {
        const r = Ge.value.get(a) ?? [], d = r.find((u) => u.layerId === o) ?? r[0];
        d && !l.includes(d) && l.push(d);
      }
      return l;
    }
    const $t = n(
      () => be.value.map((e) => {
        const t = Fe(e), o = e.parent ? t.find((l) => l.recordId === e.parent) : void 0;
        return { id: e.id, keys: t.filter((l) => !l.isShape).map((l) => l.id), parent: o?.id };
      })
    );
    function Io(e = !1) {
      if (g) {
        if (M.value = g.inView(), ye) {
          const [t, o] = ye;
          ye = void 0;
          const l = [...M.value].sort((a, r) => de([a.lng, a.lat], [t, o]) - de([r.lng, r.lat], [t, o]))[0];
          l && (Ze.value = l.key);
        }
        zo(e);
      }
    }
    let Be = !1;
    function ke(e = !1) {
      Be ||= e, !he && (he = requestAnimationFrame(() => {
        he = 0;
        const t = Be;
        Be = !1, Io(t);
      }));
    }
    function zo(e) {
      if (L === void 0) return;
      if (i.value !== L) {
        L = void 0;
        return;
      }
      const t = L, o = M.value.find((l) => l.type !== "cluster" && T(l) === t);
      o ? (L = void 0, k.value = o, K.value = o.feature, P.value = t, ne.value = o.layerId, g?.markSelected(o.tiles ? o.id : t, o), g?.look(), Rt()) : e && (L = void 0, C("error", { code: "selection-not-found", message: t }), i.value = void 0);
    }
    const So = () => {
      const e = [], t = ro(B.value);
      t && e.push(t);
      for (const o of N.value) o.bounds && e.push(o.bounds);
      return e.length ? [Math.min(...e.map((o) => o[0])), Math.min(...e.map((o) => o[1])), Math.max(...e.map((o) => o[2])), Math.max(...e.map((o) => o[3]))] : void 0;
    };
    function Zt(e) {
      const t = Math.min(...N.value.map((o) => o.minzoom ?? 0));
      N.value.length && Number.isFinite(t) && e.getZoom() < t && e.setZoom(t);
    }
    function Et(e) {
      const t = _.value;
      if (!t) return;
      if (z.value) {
        if (!s.fit || Ot) return;
        const a = So();
        if (!a) return;
        Ot = !0, t.fitBounds([[a[0], a[1]], [a[2], a[3]]], { padding: 40, maxZoom: 15, duration: e ? F(400) : 0 }), Zt(t);
        return;
      }
      const o = ro(B.value), l = B.value.map((a) => a.id).join("|");
      !s.fitToData || !o || l === Ct || (Ct = l, t.fitBounds([[o[0], o[1]], [o[2], o[3]]], { padding: { top: 90, right: 50, bottom: 30, left: 50 }, maxZoom: 14, duration: e ? F(400) : 0 }));
    }
    function Ft(e) {
      if (!s.bounds) return;
      const [t, o, l, a] = s.bounds;
      e.fitBounds([[t, o], [l, a]], { padding: 40, maxZoom: 15, duration: 0 }), Zt(e);
    }
    function Xe(e) {
      const t = e.getBounds(), o = [t.getWest(), t.getSouth(), t.getEast(), t.getNorth()], l = e.getCenter();
      return j.value = { bounds: o, center: [l.lng, l.lat], zoom: e.getZoom() }, o;
    }
    function Qe() {
      se && clearTimeout(se), se = setTimeout(() => {
        se = void 0;
        const e = j.value;
        e && C("state", { center: e.center, zoom: e.zoom, bounds: e.bounds, selected: i.value, layers: z.value ? Ce.value ?? b.value.layers.map((t) => t.id) : [] });
      }, 200);
    }
    function _o(e) {
      const { marker: t } = A.value, o = it(t);
      return e.live || t.shape === "dot" ? [(e.live ? 16 : 16 * t.size) / 2 + 4, -9] : [34.5 * o + 2, -68 * o * 0.65];
    }
    function Bt(e, t) {
      const o = _.value;
      !e || !o || (t ? e.setOffset(_o(t)).setLngLat([t.lng, t.lat]).addTo(o) : e.remove());
    }
    bo((e, t) => {
      if (!g) {
        g = Il(
          e,
          xo,
          {
            pick: (d, u) => {
              Ze.value = d.key, Ht(d, "pointer", u.shift);
            },
            hover: (d) => {
              G.value = d, C("hover", { feature: d ? wo(d) : void 0, layer: $e(d?.layerId) });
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
      g.install(), g.look(), g.markSelected(k.value?.tiles ? k.value.id : i.value, k.value), s.bounds && Ft(e), Et(!1), ke();
    }), w(() => s.bounds, () => _.value && Ft(_.value)), w([b, Ue, A, kt, De, $t], () => {
      g?.sync(), Et(!0), ke();
    }), w(xt, (e) => ko(e)), w(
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
      return e?.type === "point" && T(e) !== i.value ? e : void 0;
    }), Ye = n(() => M.value.find((e) => e.type === "point" && T(e) === i.value));
    w(Je, (e) => Bt(U.value?.hover, e)), w(Ye, (e) => Bt(U.value?.selected, e));
    const Ne = D([]);
    function Mo(e) {
      const { marker: t } = A.value;
      return e?.live || t.shape === "dot" ? { dot: e?.live ? 16 : 16 * t.size } : { extra: e?.extra ?? 0, scale: it(t) };
    }
    function Nt() {
      const e = pe.value ? X.value : void 0, t = [];
      e && (e.type === "point" || e.type === "cluster" || e.type === "group") && t.push([e.lng, e.lat]);
      for (const o of Ne.value) {
        const l = y.value.get(o), a = l ? void 0 : M.value.find((r) => r.type === "point" && T(r) === o);
        l && !l.isShape ? t.push(l.position) : a && t.push([a.lng, a.lat]);
      }
      g?.ring(t, Mo(e)), g?.markFocused(e);
    }
    w([X, pe, Ne], Nt), w(M, () => Ne.value.length && Nt()), w([G, i], () => g?.groupLink(G.value?.type === "point" && G.value.id ? G.value.id : i.value));
    const At = /* @__PURE__ */ new Set();
    w(
      [b, () => s.kinds],
      () => {
        if (typeof process > "u" || process.env.NODE_ENV === "production") return;
        const e = /* @__PURE__ */ new Set();
        for (const { source: o } of B.value) o.kind && e.add(o.kind);
        for (const o of N.value) o.kind && e.add(o.kind);
        const t = Object.fromEntries([...e].map((o) => [o, co(o, ve.value, ce.value)]));
        for (const [o, l] of bl(t)) {
          const a = [o, l].sort().join("|");
          At.has(a) || (At.add(a), console.warn(`MapView: the kinds "${o}" and "${l}" have colours within 30 degrees of hue (${t[o]}, ${t[l]}). Name colours that differ more in the \`kinds\` prop, for example the map-kind-1 to map-kind-8 tokens.`));
        }
      },
      { immediate: !0 }
    );
    const et = n(() => (z.value ? [...new Set(b.value.layers.map((t) => t.kind))] : Object.keys(ve.value)).flatMap((t) => {
      const o = ve.value[t];
      return o?.label ? [{ kind: t, label: o.label, color: co(t, ve.value, ce.value) }] : [];
    })), Co = n(() => !!ct.legend || (z.value ? et.value.length > 1 : et.value.length > 0));
    function we(e) {
      He.value = "", ae(() => He.value = e);
    }
    function Rt() {
      const e = W.value;
      e && (qe = e, C("select", { feature: e, layer: $e(e.layerId), source: ee }), ee = "api");
    }
    const Pt = n(() => new Set(N.value.flatMap((e) => [e.layerId, ...(e.keys ?? []).map((t) => t.id)]))), Vt = (e) => [...b.value.specs.keys()].filter((t) => e.startsWith(`${t}:`)).sort((t, o) => o.length - t.length)[0];
    let R;
    const tt = (e) => Pt.value.has(Vt(e) ?? "") || !z.value && N.value.length > 0, Kt = (e) => {
      const t = z.value && !tt(e) ? Vt(e) : void 0;
      return t !== void 0 && [...y.value.values()].some((o) => o.layerId === t);
    };
    function jt(e) {
      R = void 0, C("error", { code: "selection-not-found", message: e }), i.value = void 0;
    }
    function Ut(e) {
      L = e, R = void 0, Be = !1, ke();
    }
    function Dt(e, t) {
      const o = y.value.get(e);
      if (Rt(), t) return;
      we(E(c.value.chosen, { label: o?.label ?? K.value?.label ?? e }));
      const l = _.value;
      if (!l || !s.centerOnSelect) return;
      if (!o) {
        k.value && P.value === e && l.easeTo({ center: [k.value.lng, k.value.lat], duration: F(500) });
        return;
      }
      if (o.isShape) {
        const [r, d, u, p] = o.bbox, $ = Xe(l);
        Me([r, d], $) && Me([u, p], $) ? l.easeTo({ center: o.position, duration: F(500) }) : l.fitBounds([[r, d], [u, p]], { padding: 60, maxZoom: 16, duration: F(500) });
        return;
      }
      const a = !M.value.some((r) => T(r) === e && r.type === "point");
      l.easeTo({
        center: o.position,
        zoom: a && Ue.value ? Math.max(l.getZoom(), A.value.clientMaxZoom + 1) : l.getZoom(),
        duration: F(500)
      });
    }
    w(i, (e, t) => {
      if (L !== e && (L = void 0), e === void 0 ? (K.value = void 0, k.value = void 0, P.value = void 0, R = void 0, t !== void 0 && C("clear", { previous: qe }), qe = void 0) : Ee || (v.value = void 0, O.value = void 0), Ee = !1, g?.look(), g?.markSelected(k.value?.tiles ? k.value.id : e, k.value), Qe(), e === void 0 || e === t) return;
      const o = !g && t === void 0;
      if (!y.value.has(e) && P.value !== e) {
        tt(e) ? Ut(e) : Kt(e) ? jt(e) : R = e;
        return;
      }
      Dt(e, o);
    }, { immediate: !0 }), w(y, () => {
      if (R === void 0 || i.value !== R) return;
      const e = R;
      y.value.has(e) ? (R = void 0, Dt(e, !1)) : Kt(e) && jt(e);
    }), w(Pt, () => {
      const e = R ?? L;
      e === void 0 || i.value !== e || (tt(e) ? R !== void 0 && Ut(e) : L !== void 0 && (R = L, L = void 0));
    }), w(Ce, () => Qe());
    function Ht(e, t, o = !1) {
      if (e.type === "group") {
        const a = be.value.find((r) => r.id === e.groupId);
        a && at(a, t === "keyboard");
        return;
      }
      if (e.type === "cluster") {
        o ? lt(e, t === "keyboard") : Oo(e, t === "keyboard");
        return;
      }
      const l = T(e);
      if (l !== void 0) {
        if (i.value === l) {
          i.value = void 0;
          return;
        }
        ee = t, k.value = e, K.value = y.value.has(l) ? void 0 : e.feature, P.value = l, ne.value = e.layerId, i.value = l, ae(() => q.value?.focus());
      }
    }
    const qt = (e) => e.tiles ? A.value.tileMaxZoom : A.value.clientMaxZoom + 1;
    async function Oo(e, t) {
      const o = _.value;
      if (!o || !g) return;
      const l = Math.min(await g.clusterZoom(e), qt(e));
      if (l <= o.getZoom() + 0.01) return lt(e, t);
      ye = [e.lng, e.lat], v.value = void 0, o.easeTo({ center: [e.lng, e.lat], zoom: l, duration: F(600) }), we(E(c.value.zoomed, { count: e.count })), Wt(e);
    }
    const xe = D();
    let ot;
    function Wt(e) {
      ot && clearTimeout(ot), xe.value = e, e && (ot = setTimeout(() => xe.value = void 0, 8e3));
    }
    function Lo(e, t) {
      const o = vl(t), l = e.zoom ?? _.value?.getZoom() ?? j.value?.zoom ?? 0, a = e.tiles ? N.value.find((u) => u.id === e.sourceId) : void 0, r = a ? bt(a) : A.value.radius;
      if (o) return { count: e.count, bbox: uo(o).map((u) => fl(u)), shape: { type: "Polygon", coordinates: [o] }, center: [e.lng, e.lat] };
      const d = pl([e.lng, e.lat], l, r);
      return { count: e.count, bbox: d, shape: io(d), center: [e.lng, e.lat] };
    }
    function Gt(e) {
      const { item: t } = e;
      return {
        ...Lo(t, e.positions.length >= (t.leaves ?? t.count) ? e.positions : []),
        layer: $e(t.layerId),
        layerCounts: t.layerCounts,
        members: e.members.map((o) => {
          const l = y.value.get(o.id);
          return { id: l?.recordId ?? o.id, title: o.label, layerId: l?.layerId ?? t.layerId };
        }),
        zoom: t.zoom ?? _.value?.getZoom() ?? 0
      };
    }
    async function lt(e, t) {
      i.value = void 0, O.value = void 0, V.value = !1, Wt(void 0);
      const o = { item: e, members: e.members ?? [], shown: dt, positions: [], more: e.clusterId !== void 0, loading: !1 };
      v.value = o, we(We(e)), e.clusterId !== void 0 && await Xt(aa), v.value?.item.key === e.key && C("selectcluster", Gt(v.value)), t && await ae(() => q.value?.focus());
    }
    async function Xt(e = vo) {
      const t = v.value, o = g;
      if (!t || !o || t.item.clusterId === void 0 || t.loading) return;
      const { item: l } = t;
      t.loading = !0;
      const a = await o.clusterLeaves(l.sourceId, l.clusterId, e, t.members.length);
      if (v.value?.item.key === l.key) {
        t.members.push(...a.map((r) => ({ id: r.id, label: r.id.startsWith("group:") ? $o(r.id.slice(6)) : y.value.get(r.id)?.label ?? r.id })));
        for (const r of a) {
          const d = r.position ?? y.value.get(r.id)?.position;
          d && t.positions.push(d);
        }
        t.more = t.members.length < (l.leaves ?? l.count) && a.length > 0, t.loading = !1;
      }
    }
    async function To() {
      const e = v.value;
      e && (e.shown + dt > e.members.length && e.more && await Xt(vo), e.shown = Math.min(e.shown + dt, e.members.length));
    }
    function $o(e) {
      const t = be.value.find((o) => o.id === e);
      return E(c.value.groupHere, { count: t ? Fe(t).length : 0 });
    }
    function Zo(e) {
      const t = v.value;
      if (!t) return;
      if (e.id.startsWith("group:")) {
        const a = be.value.find((r) => r.id === e.id.slice(6));
        a && at(a, !0);
        return;
      }
      Ee = !0;
      const o = y.value.get(e.id), l = o ? e.id : t.item.tiles && z.value && t.item.layerId ? Pe(t.item.layerId, e.id) : e.id;
      if (i.value === l) {
        i.value = void 0;
        return;
      }
      ee = "list", k.value = void 0, P.value = l, ne.value = t.item.layerId, K.value = o ? void 0 : { id: e.id, label: e.label, lng: t.item.lng, lat: t.item.lat, kind: Eo(t.item), initial: void 0 }, i.value = l;
    }
    const Eo = (e) => N.value.find((t) => t.id === e.sourceId)?.kind;
    async function Fo() {
      const e = v.value, t = _.value;
      if (!e || !t || !g) return;
      const { item: o } = e;
      ye = [o.lng, o.lat];
      const l = await g.clusterZoom(o);
      t.easeTo({ center: [o.lng, o.lat], zoom: Math.min(l, qt(o)), duration: F(500) }), v.value = void 0;
    }
    function Qt() {
      i.value = void 0, ae(() => q.value?.focus());
    }
    function at(e, t = !0) {
      i.value = void 0, v.value = void 0, V.value = !1;
      const l = Fe(e).map(fe), a = e.parent ? l.find(($) => $.id === e.parent) : void 0, r = l.flatMap(($) => $.geometry.type === "Point" ? [$.geometry.coordinates] : []), d = r[0] ?? [0, 0], u = uo(r) ?? [d[0], d[1], d[0], d[1]], p = { count: l.length, bbox: u, shape: io(u), center: [(u[0] + u[2]) / 2, (u[1] + u[3]) / 2] };
      O.value = { group: e, members: l, parent: a, context: p }, we(E(c.value.groupHere, { count: l.length })), C("selectgroup", { group: e, members: l, parent: a, ...p }), t && ae(() => q.value?.focus());
    }
    function Jt(e) {
      const t = y.value.get(e) ?? Ge.value.get(e)?.[0];
      t && (Ee = !0, ee = "list", k.value = void 0, i.value = t.id);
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
        e.preventDefault(), X.value && s.selectable && Ht(X.value, "keyboard", e.shiftKey);
        return;
      }
      if (!(e.key in l)) return;
      e.preventDefault();
      const a = l[e.key];
      a && (Ze.value = a.key);
    }
    const nt = n(() => [...B.value, ...b.value.live.flatMap((e) => e.features)]), Ie = n(() => Math.max(1, s.listLimit)), ze = n(() => !z.value), Se = n(() => {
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
          const u = j.value, p = u ? l.filter(($) => Me($.position, u.bounds)) : l;
          o += p.length, d = u ? p.sort(($, to) => de($.position, u.center) - de(to.position, u.center)).slice(0, Ie.value) : p.slice(0, Ie.value);
        }
        for (const u of d) t.push({ key: `f:${u.id}`, label: u.label, id: u.id, feature: u.source });
      }
      let a = 0;
      if (N.value.length) {
        const d = e.toLowerCase(), u = M.value.filter((p) => p.tiles && p.type !== "cluster" && (!e || !ze.value || p.label.toLowerCase().includes(d)));
        a = M.value.filter((p) => p.tiles && p.type === "cluster").reduce((p, $) => p + $.count, 0), o += u.length;
        for (const p of u.slice(0, Ie.value)) t.push({ key: p.key, label: p.label, id: T(p), item: p, feature: p.feature });
      }
      const r = j.value;
      for (const d of be.value) {
        const u = Fe(d);
        u.some((p) => !r || Me(p.position, r.bounds)) && t.push({ key: `g:${d.id}`, label: E(c.value.groupHere, { count: u.length }), group: d });
      }
      return { rows: t.slice(0, Ie.value), total: o, inClusters: a };
    }), No = n(() => E(me.value.trim() && ze.value ? c.value.matches : c.value.inView, { shown: Se.value.rows.length, total: Se.value.total })), Ao = n(() => Se.value.inClusters ? E(c.value.inClusters, { count: Se.value.inClusters }) : void 0), Ro = n(() => {
      const e = j.value;
      return (e ? nt.value.filter((o) => Me(o.position, e.bounds)).length : nt.value.length) + M.value.filter((o) => o.tiles && o.type !== "cluster").length;
    });
    function Po(e) {
      if (e.group) {
        at(e.group, !0);
        return;
      }
      e.id !== void 0 && (ee = "list", k.value = e.item, K.value = y.value.has(e.id) ? void 0 : e.feature, P.value = e.id, ne.value = e.item?.layerId, i.value = e.id, V.value = !1, ae(() => (q.value ?? Oe.value?.querySelector("button"))?.focus()));
    }
    const Vo = n(() => !!Y.value && (!!ct.detail || z.value)), re = n(() => Vo.value ? "detail" : O.value ? "group" : v.value ? "cluster" : void 0), st = n(() => re.value === "detail" ? Y.value?.label : re.value === "group" ? E(c.value.groupHere, { count: O.value.members.length }) : v.value ? We(v.value.item) : void 0), Ko = n(() => {
      const e = v.value;
      return e && !e.more && e.members.length < (e.item.leaves ?? e.item.count) ? c.value.clusterPartial : void 0;
    }), Yt = n(() => Object.entries(v.value?.item.layerCounts ?? {}).sort((e, t) => t[1] - e[1]).map(([e, t]) => ({ id: e, title: je(e), count: t })));
    function ue() {
      const e = !!q.value && q.value.contains(document.activeElement);
      i.value = void 0, v.value = void 0, O.value = void 0, e && ae(() => (Ke.value?.tabIndex === 0 ? Ke.value : Oe.value?.querySelector("button"))?.focus());
    }
    function jo() {
      V.value ? (V.value = !1, Oe.value?.querySelector("button")?.focus()) : (i.value !== void 0 || v.value || O.value) && ue();
    }
    const Uo = n(() => {
      const e = j.value?.zoom;
      return e === void 0 ? [] : N.value.flatMap((t) => (t.minzoom ?? 0) > e ? [{ id: t.layerId, title: je(t.layerId), minzoom: t.minzoom }] : []);
    });
    function Do(e) {
      _.value?.easeTo({ zoom: e, duration: F(600) });
    }
    const Ho = n(() => z.value && b.value.layers.length === 0), eo = n(() => {
      const e = De.value;
      if (!e || !j.value) return !1;
      const t = e.type === "Polygon" ? [e.coordinates] : e.coordinates, o = (l) => t.some((a) => cl(l, { coordinates: a }));
      return !B.value.some((l) => o(l.position)) && !M.value.some((l) => o([l.lng, l.lat]));
    });
    w(eo, (e) => e && we(c.value.noneInArea));
    function qo() {
      const e = _.value;
      if (!e) return [];
      const t = it(A.value.marker);
      return M.value.map((o) => {
        const { x: l, y: a } = e.project([o.lng, o.lat]), r = A.value.marker.shape === "dot", d = (r ? 16 : yl) * t, u = (r ? 16 : ml + (o.extra ?? 0)) * t, p = o.id === void 0 ? void 0 : y.value.get(o.id);
        return {
          key: T(o),
          layerId: o.layerId,
          id: p?.recordId ?? o.id,
          title: Lt(o),
          type: o.type,
          count: o.count,
          position: [o.lng, o.lat],
          screen: { x: l, y: a },
          box: { x: l - d / 2, y: r ? a - u / 2 : a + 8 * t - u, width: d, height: u }
        };
      });
    }
    function Wo(e, t) {
      const o = z.value ? Pe(e, t) : t, l = M.value.find((a) => a.type !== "cluster" && T(a) === o);
      return !y.value.has(o) && !l ? !1 : (l && !y.value.has(o) && (k.value = l, K.value = l.feature, P.value = o, ne.value = l.layerId), ee = "api", i.value = o, !0);
    }
    function Go(e) {
      _.value?.fitBounds([[e[0], e[1]], [e[2], e[3]]], { padding: 40, maxZoom: 15, duration: F(1e3) });
    }
    function Xo(e) {
      _.value?.easeTo({ center: e.center, ...e.zoom !== void 0 ? { zoom: e.zoom } : {}, duration: F(1e3) });
    }
    return po({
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
        Ce.value = e;
      },
      /** Replaces the features of a `features` or `live` layer, as a page that does not rebuild its `layers` array would; the layer's own array applies again when the page passes `layers` again. */
      setFeatures: (e, t) => {
        Le.value = new Map(Le.value).set(e, t);
      },
      /** Shows an area given as WKT, or removes it with undefined; the `shape` prop applies again when it changes. */
      setArea: (e) => {
        Te.value = { wkt: e };
      }
    }), Yo(() => {
      he && cancelAnimationFrame(he), se && clearTimeout(se), g?.destroy(), U.value?.hover.remove(), U.value?.selected.remove();
    }), (e, t) => (f(), m("div", {
      ref_key: "root",
      ref: vt,
      role: "region",
      "aria-label": c.value.map,
      class: "map-core relative isolate h-full min-h-80 w-full overflow-hidden rounded-control border border-line bg-surface-muted",
      onKeydown: el(jo, ["esc"])
    }, [
      x("div", {
        ref_key: "canvas",
        ref: ce,
        style: { position: "absolute", inset: "0" }
      }, null, 512),
      Z(It) === "loading" ? (f(), m("p", Tl, h(c.value.loading), 1)) : Z(It) === "error" ? (f(), m("p", $l, h(c.value.loadError), 1)) : I("", !0),
      x("p", {
        id: Z(pt),
        class: "sr-only"
      }, h(c.value.keyboard), 9, Zl),
      x("p", El, h(He.value), 1),
      Q.selectable ? (f(), m("div", {
        key: 2,
        id: Z(mt),
        ref_key: "proxy",
        ref: Ke,
        role: "listbox",
        "aria-label": c.value.list,
        "aria-describedby": Z(pt),
        "aria-activedescendant": X.value ? Tt(X.value) : void 0,
        tabindex: ge.value.length ? 0 : -1,
        class: "sr-only",
        onKeydown: Bo,
        onFocus: t[0] || (t[0] = (o) => pe.value = !0),
        onBlur: t[1] || (t[1] = (o) => pe.value = !1)
      }, [
        (f(!0), m(te, null, _e(ge.value, (o) => (f(), m("div", {
          id: Tt(o),
          key: o.key,
          role: "option",
          "aria-selected": T(o) !== void 0 && T(o) === i.value
        }, h(Lt(o)), 9, Bl))), 128))
      ], 40, Fl)) : I("", !0),
      U.value && Je.value ? (f(), Re(lo, {
        key: 3,
        to: U.value.hoverElement
      }, [
        x("span", Nl, h(Je.value.label), 1)
      ], 8, ["to"])) : I("", !0),
      U.value && Ye.value ? (f(), Re(lo, {
        key: 4,
        to: U.value.selectedElement
      }, [
        x("span", Al, h(Ye.value.label), 1)
      ], 8, ["to"])) : I("", !0),
      Q.showList || e.$slots.toolbar ? (f(), m("div", Rl, [
        x("div", Pl, [
          Q.showList ? (f(), m("span", {
            key: 0,
            ref_key: "listToggle",
            ref: Oe,
            class: "inline-flex"
          }, [
            oe(Ve, {
              size: "sm",
              "aria-expanded": V.value,
              "aria-controls": Z(ft),
              onClick: t[2] || (t[2] = (o) => V.value = !V.value)
            }, {
              default: ie(() => [
                le(h(c.value.list) + " (" + h(Ro.value) + ") ", 1)
              ]),
              _: 1
            }, 8, ["aria-expanded", "aria-controls"])
          ], 512)) : I("", !0),
          H(e.$slots, "toolbar")
        ]),
        V.value ? (f(), Re(Ol, {
          key: 0,
          id: Z(ft),
          query: me.value,
          "onUpdate:query": t[3] || (t[3] = (o) => me.value = o),
          rows: Se.value.rows,
          summary: No.value,
          "search-label": c.value.search,
          searchable: ze.value,
          note: Ao.value,
          empty: me.value.trim() && ze.value ? c.value.noMatches : c.value.noneInView,
          selected: i.value,
          onChoose: t[4] || (t[4] = (o) => Po(o))
        }, tl({ _: 2 }, [
          e.$slots.header ? {
            name: "header",
            fn: ie(() => [
              H(e.$slots, "header")
            ]),
            key: "0"
          } : void 0
        ]), 1032, ["id", "query", "rows", "summary", "search-label", "searchable", "note", "empty", "selected"])) : I("", !0)
      ])) : I("", !0),
      x("div", Vl, [
        H(e.$slots, "status"),
        Ho.value ? (f(), m("div", Kl, [
          H(e.$slots, "empty", {}, () => [
            le(h(c.value.nothingOn), 1)
          ])
        ])) : I("", !0),
        (f(!0), m(te, null, _e(Uo.value, (o) => (f(), m("div", {
          key: o.id,
          class: "pointer-events-auto flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-1.5 text-ink"
        }, [
          le(h(E(c.value.zoomTo, { layer: o.title })) + " ", 1),
          oe(Ve, {
            size: "xs",
            onClick: (l) => Do(o.minzoom)
          }, {
            default: ie(() => [
              le(h(c.value.zoomIn), 1)
            ]),
            _: 1
          }, 8, ["onClick"])
        ]))), 128)),
        xe.value ? (f(), m("div", jl, [
          oe(Ve, {
            size: "xs",
            onClick: t[5] || (t[5] = (o) => lt(xe.value, !0))
          }, {
            default: ie(() => [
              le(h(E(c.value.showPlaces, { count: xe.value.count })), 1)
            ]),
            _: 1
          })
        ])) : I("", !0),
        eo.value ? (f(), m("div", Ul, h(c.value.noneInArea), 1)) : I("", !0)
      ]),
      Co.value && !(ht.value && re.value) ? (f(), m("div", Dl, [
        H(e.$slots, "legend", {}, () => [
          x("ul", Hl, [
            (f(!0), m(te, null, _e(et.value, (o) => (f(), m("li", {
              key: o.kind,
              class: "flex items-center gap-2"
            }, [
              x("span", {
                class: "size-3 shrink-0 rounded-full border border-ink",
                style: ol({ background: o.color }),
                "aria-hidden": "true"
              }, null, 4),
              le(h(o.label), 1)
            ]))), 128))
          ])
        ])
      ])) : I("", !0),
      re.value ? (f(), m("aside", {
        key: 7,
        ref_key: "panel",
        ref: q,
        role: "dialog",
        "aria-modal": "false",
        tabindex: "-1",
        "aria-label": st.value,
        class: ut([
          "absolute z-20 overflow-auto border border-line bg-surface p-4 outline-none",
          ht.value ? "inset-x-0 bottom-7 max-h-[70%] rounded-t-control border-x-0" : "bottom-3 left-3 max-h-[calc(100%-1.5rem)] w-80 max-w-[calc(100%-1.5rem)] rounded-control"
        ])
      }, [
        x("button", {
          type: "button",
          "aria-label": c.value.close,
          title: c.value.close,
          class: ut(["absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-control text-ink hover:bg-surface-muted", Z(so)]),
          onClick: ue
        }, [
          oe(Z(ll), {
            class: "size-4",
            "aria-hidden": "true"
          })
        ], 10, Wl),
        re.value === "detail" && Y.value && W.value ? (f(), m(te, { key: 0 }, [
          v.value ? (f(), Re(Ve, {
            key: 0,
            size: "xs",
            variant: "ghost",
            class: "mb-2 -ml-1.5",
            onClick: Qt
          }, {
            leading: ie(() => [
              oe(Z(al), { "aria-hidden": "true" })
            ]),
            default: ie(() => [
              le(" " + h(c.value.back), 1)
            ]),
            _: 1
          })) : I("", !0),
          x("div", Gl, [
            H(e.$slots, "detail", {
              point: Y.value,
              feature: Y.value,
              record: W.value,
              layer: Mt.value,
              close: ue,
              back: v.value ? Qt : void 0,
              gone: _t.value
            }, () => [
              oe(Cl, {
                "heading-id": Z(yo),
                title: W.value.title,
                kind: W.value.kind,
                properties: W.value.properties,
                fields: Q.detailFields
              }, null, 8, ["heading-id", "title", "kind", "properties", "fields"])
            ]),
            _t.value ? (f(), m("p", Xl, h(c.value.noLongerReported), 1)) : I("", !0),
            e.$slots.actions ? (f(), m("div", Ql, [
              H(e.$slots, "actions", {
                feature: Y.value,
                record: W.value,
                layer: Mt.value,
                close: ue
              })
            ])) : I("", !0)
          ])
        ], 64)) : re.value === "group" && O.value ? H(e.$slots, "group", ao({
          group: O.value.group,
          members: O.value.members,
          parent: O.value.parent
        }, O.value.context, {
          close: ue,
          select: Jt
        }), () => [
          x("h3", Jl, h(st.value), 1),
          x("ul", Yl, [
            (f(!0), m(te, null, _e(O.value.members, (o) => (f(), m("li", {
              key: o.layerId + o.id
            }, [
              x("button", {
                type: "button",
                class: ut(["block w-full rounded-inner px-2 py-2 text-left text-body text-ink hover:bg-surface-muted pointer-coarse:min-h-touch", Z(so)]),
                onClick: (l) => Jt(o.layerId ? Z(Pe)(o.layerId, o.id) : o.id)
              }, h(o.title), 11, ea)
            ]))), 128))
          ])
        ], void 0, 1) : v.value ? H(e.$slots, "cluster", ao(Gt(v.value), { close: ue }), () => [
          x("h3", ta, h(st.value), 1),
          Yt.value.length > 1 ? (f(), m(te, { key: 0 }, [
            x("p", oa, h(c.value.perLayer), 1),
            x("ul", la, [
              (f(!0), m(te, null, _e(Yt.value, (o) => (f(), m("li", {
                key: o.id
              }, h(o.title) + ": " + h(o.count), 1))), 128))
            ])
          ], 64)) : I("", !0),
          oe(Ml, {
            members: v.value.members.slice(0, v.value.shown),
            "zoom-label": c.value.zoomIn,
            "more-label": c.value.showMore,
            partial: Ko.value,
            more: v.value.shown < v.value.members.length || v.value.more,
            loading: v.value.loading,
            selected: i.value,
            onChoose: Zo,
            onZoom: Fo,
            onMore: To
          }, null, 8, ["members", "zoom-label", "more-label", "partial", "more", "loading", "selected"])
        ], void 0, 2) : I("", !0)
      ], 10, ql)) : I("", !0)
    ], 40, Ll));
  }
});
export {
  za as default
};
