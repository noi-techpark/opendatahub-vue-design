import { MAX_COUNTS as R } from "./bandImage.js";
import { defaultTileProperties as F } from "./contract.js";
import { dotRingImageId as U, pinImageId as X } from "./pinImage.js";
const c = ["Point", "MultiPoint"], M = ["LineString", "MultiLineString"], k = ["Polygon", "MultiPolygon"], a = (e) => ["in", ["geometry-type"], ["literal", e]], y = (e) => ["boolean", ["feature-state", e], !1];
function l(e, o) {
  const t = e.look?.keys;
  if (!t?.length || !e.visibleKeys || e.visibleKeys.length === t.length) return o;
  const n = ["to-string", ["coalesce", ["get", e.tileProps?.key ?? F.key], ""]];
  return ["all", o, ["any", ["in", ",", n], ["in", n, ["literal", e.visibleKeys]]]];
}
const Z = ({ source: e, sourceLayer: o }) => o ? `${e}|${o}` : e;
function g(e) {
  const o = Z(e);
  return {
    fill: `${o}|fill`,
    outline: `${o}|outline`,
    line: `${o}|line`,
    pins: `${o}|pins`,
    active: `${o}|pins-active`
  };
}
function T(e) {
  const { look: o, activeKind: t } = e;
  return o ? t !== void 0 && o.kind !== t : ["any", ["==", ["get", "dimmed"], !0], t === void 0 ? !1 : ["all", ["has", "kind"], ["!=", ["get", "kind"], t]]];
}
const m = (e) => e.tileProps ?? F;
function f(e) {
  const { cluster: o, count: t } = m(e);
  return ["all", a(c), ["any", ["has", "point_count"], ["==", ["get", o], !0], ["==", ["get", o], "true"], [">", ["to-number", ["get", t], 1], 1], [">", ["to-number", ["get", j], 1], 1]]];
}
const j = "mapviewWeight", L = (e) => ["coalesce", ["get", j], ["get", "point_count"], ["to-number", ["get", m(e).count], 1]];
function z(e) {
  const o = L(e);
  return [
    "case",
    [">=", o, 1e6],
    ["concat", ["to-string", ["/", ["round", ["/", o, 1e5]], 10]], "M"],
    [">=", o, 1e4],
    ["concat", ["to-string", ["round", ["/", o, 1e3]]], "k"],
    ["to-string", o]
  ];
}
const A = (e) => ["to-string", ["coalesce", ["get", m(e).key], ""]], K = (e) => ["all", f(e), ["in", ",", A(e)]];
function w(e, o, t) {
  const n = e.look?.keys ?? [];
  return n.length ? ["match", A(e), ...n.flatMap((i) => [i.key, o(i)]), t] : t;
}
function S(e, o) {
  const { look: t, marker: n } = e, i = o === "active" ? "active" : ["case", T(e), "dim", "normal"], O = !!t?.keys?.length, C = t ? O ? ["case", K(e), "", w(e, (r) => r.color, t.color)] : t.color : ["coalesce", ["get", "color"], e.fallback?.color ?? ""], D = t ? O ? ["case", K(e), "", w(e, (r) => r.initial, t.initial)] : t.initial : ["coalesce", ["get", "initial"], e.fallback?.initial ?? ""], p = ["concat", n?.shape === "dot" ? "dot|" : n?.shape === "compact" ? "cpin|" : "pin|", i, "|", C, "|", D, "|", ["case", f(e), z(e), "1"]];
  if (o === "active" || n?.shape === "dot") return p;
  if (e.bands) {
    const P = Array.from({ length: e.bands.layers }, (d, h) => ["to-string", ["coalesce", ["get", `n${h}`], 0]]).flatMap((d, h) => h ? [",", d] : [d]);
    return ["case", ["has", "point_count"], ["concat", "bands|", e.bands.setKey, "|", ...P], p];
  }
  if (e.tileBandsKey) {
    const r = m(e).counts;
    return ["case", ["all", f(e), ["has", r], ["<", ["length", ["to-string", ["get", r]]], R]], ["concat", "bandsjson|", e.tileBandsKey, "|", ["to-string", L(e)], "|", ["to-string", ["get", r]]], p];
  }
  return p;
}
function q(e) {
  return ["case", f(e), L(e), 0];
}
function I(e) {
  return (e?.shape === "compact" ? 0.58 : 1) * (e?.size ?? 1);
}
const E = (e) => !e.hideOverlap && !e.claimsPlace;
function G(e) {
  const o = e.marker?.shape === "dot";
  return {
    "icon-anchor": o ? "center" : "bottom",
    "icon-offset": o ? [0, 0] : [0, 8],
    "icon-size": e.scaled ? ["*", I(e.marker), ["coalesce", ["get", "scale"], 1]] : I(e.marker),
    "icon-allow-overlap": !e.hideOverlap,
    "icon-ignore-placement": E(e),
    "symbol-sort-key": q(e)
  };
}
function $(e, o, t, n) {
  return {
    id: e,
    type: "symbol",
    source: o.source,
    ...o.sourceLayer ? { "source-layer": o.sourceLayer } : {},
    filter: l(o, t),
    layout: { "icon-image": n, ...G(o) }
  };
}
const ye = (e) => l(e, a(c)), fe = (e) => l(e, a(k)), ge = (e) => l(e, a(M));
function me(e) {
  return $(g(e).pins, e, a(c), S(e, "normal"));
}
const de = (e) => ["all", a(c), e];
function H(e, o) {
  if (o === void 0 || Array.isArray(o) && !o.length) return ["==", ["geometry-type"], "None"];
  const t = ["to-string", ["get", e.idProperty]];
  return ["all", a(c), ["has", e.idProperty], typeof o == "string" ? ["==", t, o] : ["in", t, ["literal", [...o]]]];
}
function he(e, o) {
  return $(g(e).active, e, H(e, o), S(e, "active"));
}
function J(e) {
  const { look: o, palette: t } = e, n = o ? o.keys?.length ? w(e, (i) => i.shape || t.neutral, o.shape || t.neutral) : o.shape || t.neutral : ["coalesce", ["get", "color"], t.neutral];
  return ["case", y("focused"), t.focus, T(e), t.dimmed, n];
}
const N = (e) => e.selectedWhere === void 0 ? y("selected") : ["any", y("selected"), e.selectedWhere];
function b(e, o, t, n) {
  return ["case", N(e), n, y("focused"), t, o];
}
function Q(e) {
  return {
    fillOpacity: ["case", N(e), 0.5, 0.1],
    outlineWidth: b(e, 2, 4, 5),
    lineWidth: ["interpolate", ["linear"], ["zoom"], 10, b(e, 3, 5, 6), 16, b(e, 5, 8, 10)]
  };
}
function be(e) {
  const o = g(e), t = { source: e.source, ...e.sourceLayer ? { "source-layer": e.sourceLayer } : {} }, n = J(e), i = Q(e);
  return [
    {
      id: o.fill,
      type: "fill",
      ...t,
      filter: l(e, a(k)),
      paint: { "fill-color": n, "fill-opacity": i.fillOpacity }
    },
    {
      id: o.outline,
      type: "line",
      ...t,
      filter: l(e, a(k)),
      layout: { "line-join": "round" },
      paint: { "line-color": n, "line-width": i.outlineWidth }
    },
    {
      id: o.line,
      type: "line",
      ...t,
      filter: l(e, a(M)),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": n, "line-width": i.lineWidth }
    }
  ];
}
const B = "mapview-focus", V = "mapview-focus-ring", s = {
  shapes: "mapview-anchor-shapes",
  callouts: "mapview-anchor-callouts",
  obstacles: "mapview-anchor-obstacles",
  pins: "mapview-anchor-pins",
  actives: "mapview-anchor-actives",
  live: "mapview-anchor-live",
  focus: "mapview-anchor-focus"
};
function ke() {
  return Object.values(s).map((e) => ({ id: e, type: "symbol", source: B, filter: ["==", ["geometry-type"], "None"] }));
}
const Y = "mapview-groups", x = "mapview-group-links", ee = "mapview-groups|disc", oe = "mapview-group-links|line", te = ["!", ["has", "radius"]];
function we() {
  return { id: ee, type: "circle", source: Y, filter: ["has", "radius"], paint: { "circle-radius": ["get", "radius"], "circle-color": ["get", "color"], "circle-opacity": 0.2 } };
}
function ve(e) {
  return { id: oe, type: "line", source: x, paint: { "line-color": e.ink, "line-width": 2, "line-opacity": 0.85, "line-dasharray": [2, 2] } };
}
function Le(e) {
  return $(g(e).pins, e, ["all", a(c), te], S(e, "normal"));
}
const ne = (e, o) => o ? U(o) : e > 0 ? `ring|${e}` : X({ state: "ring", color: "", initial: "", count: "" });
function Se() {
  return {
    id: V,
    type: "symbol",
    source: B,
    layout: {
      "icon-image": ne(0),
      "icon-anchor": "bottom",
      "icon-offset": [0, 8],
      "icon-allow-overlap": !0,
      "icon-ignore-placement": !0
    }
  };
}
const W = "mapview-area", _ = ["mapview-area-fill", "mapview-area-outline"];
function $e(e) {
  return [
    { id: _[0], type: "fill", source: W, paint: { "fill-color": e.focus, "fill-opacity": 0.12 } },
    { id: _[1], type: "line", source: W, layout: { "line-join": "round" }, paint: { "line-color": e.focus, "line-width": 2, "line-dasharray": [2, 1] } }
  ];
}
const ie = ["Noto Sans Regular"], ae = ["Noto Sans Bold"], re = -0.92, u = ["!", ["has", "point_count"]], v = ["case", ["==", ["get", "state"], "dimmed"], "dim", ["==", ["get", "state"], "stale"], "dim", "normal"];
function le(e, o, t) {
  const n = ["coalesce", ["get", "label"], ""], i = ["concat", "cdot|", v, "|", t];
  return [
    {
      id: `${e.id}|callout`,
      type: "symbol",
      source: e.source,
      minzoom: o,
      filter: ["all", u, ["!=", n, ""]],
      layout: {
        "icon-image": ["concat", "callout|", v, "|", t],
        "icon-text-fit": "both",
        "icon-text-fit-padding": [1, 5, 1, 5],
        "icon-padding": [0, 0, -9, 0],
        "icon-allow-overlap": !1,
        "icon-ignore-placement": !1,
        "text-field": n,
        "text-font": ae,
        "text-size": 12,
        "text-anchor": "bottom",
        "text-offset": [0, re],
        "text-allow-overlap": !1,
        "text-ignore-placement": !1,
        "symbol-sort-key": ["length", n]
      },
      paint: { "text-color": e.palette.ink }
    },
    {
      id: `${e.id}|obstacle`,
      type: "symbol",
      source: e.source,
      filter: u,
      layout: { "icon-image": i, "icon-padding": [-2, -2, -2, -2], "icon-allow-overlap": !0, "icon-ignore-placement": !1 },
      paint: { "icon-opacity": 0 }
    },
    {
      id: `${e.id}|dot`,
      type: "symbol",
      source: e.source,
      filter: u,
      layout: { "icon-image": i, "icon-allow-overlap": !0, "icon-ignore-placement": !0 }
    }
  ];
}
const ce = { callout: s.obstacles, obstacle: s.pins, "cluster-obstacle": s.pins }, Oe = (e) => ce[e.slice(e.lastIndexOf("|") + 1)] ?? s.focus;
function Pe(e) {
  const o = ["has", "bearing"], t = ["coalesce", ["get", "color"], e.color], n = e.callout ? le(e, e.callout.minZoom, t) : [
    {
      id: `${e.id}|arrow`,
      type: "symbol",
      source: e.source,
      filter: ["all", u, o],
      layout: { "icon-image": ["concat", "arrow|", t], "icon-rotate": ["to-number", ["get", "bearing"], 0], "icon-rotation-alignment": "map", "icon-allow-overlap": !0, "icon-ignore-placement": !0 }
    },
    {
      id: `${e.id}|dot`,
      type: "symbol",
      source: e.source,
      filter: u,
      layout: {
        "icon-image": ["concat", "live|", v, "|", t, "|", e.initial, "|"],
        "icon-allow-overlap": !0,
        "icon-ignore-placement": !0,
        "text-field": ["coalesce", ["get", "label"], ""],
        "text-font": ie,
        "text-size": 11,
        "text-anchor": "left",
        "text-offset": [1.2, 0],
        "text-optional": !0
      },
      paint: { "text-color": e.palette.ink }
    }
  ];
  if (e.clustered) {
    const i = {
      "icon-image": ["concat", "pin|normal|", e.color, "|", e.initial, "|", z({ source: e.source, palette: e.palette })],
      "icon-anchor": "bottom",
      "icon-offset": [0, 8],
      "icon-allow-overlap": !0,
      "icon-ignore-placement": !0
    };
    n.push({ id: `${e.id}|cluster`, type: "symbol", source: e.source, filter: ["has", "point_count"], layout: i }), e.callout && n.push({ id: `${e.id}|cluster-obstacle`, type: "symbol", source: e.source, filter: ["has", "point_count"], layout: { ...i, "icon-ignore-placement": !1 }, paint: { "icon-opacity": 0 } });
  }
  return n;
}
export {
  H as activeFilter,
  he as activePinLayer,
  de as activeWhere,
  ke as anchorSpecs,
  s as anchors,
  $e as areaLayerSpecs,
  _ as areaLayers,
  W as areaSource,
  V as focusLayer,
  B as focusSource,
  ee as groupDiscLayer,
  we as groupDiscSpec,
  oe as groupLinkLayer,
  x as groupLinkSource,
  ve as groupLinkSpec,
  Le as groupPinLayer,
  Y as groupSource,
  S as iconImage,
  E as ignoresPlacement,
  g as layerIds,
  ge as lineFilter,
  Oe as liveAnchorOf,
  Pe as liveLayerSpecs,
  I as markerScale,
  ye as pinFilter,
  me as pinLayer,
  fe as polygonFilter,
  ne as ringImageName,
  Se as ringLayer,
  J as shapeColor,
  be as shapeLayers,
  Q as shapeSelection,
  j as weightProperty
};
