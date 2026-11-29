import { defineComponent as de, useModel as ce, computed as N, ref as y, shallowRef as ve, useId as fe, watch as me, onBeforeUnmount as pe, openBlock as d, createElementBlock as h, createElementVNode as r, createVNode as b, withCtx as w, Fragment as O, renderList as E, createBlock as j, createTextVNode as k, toDisplayString as l, createCommentVNode as H, unref as L, withModifiers as Q, mergeModels as ge } from "vue";
import { useMediaQuery as ye } from "../../../utils/useMediaQuery.js";
import { round as U } from "../../../utils/maps/geo.js";
import { createDrawing as he } from "../../../utils/maps/drawing.js";
import { parseShape as be, simplifyShape as we, distinctVertices as Z, bboxOf as ke, rectangle as xe } from "../../../utils/maps/shape.js";
import { toWkt as q } from "../../../utils/maps/wkt.js";
import x from "../../actions/Button/Button.vue.js";
import _e from "../../forms/Textarea/Textarea.vue.js";
import Pe from "../../forms/TextInput/TextInput.vue.js";
import Te from "../MapView/MapView.vue.js";
const Me = { class: "h-96" }, Ce = {
  key: 0,
  role: "status",
  class: "text-body-sm text-ink-muted"
}, Ve = {
  role: "status",
  class: "sr-only"
}, Se = { class: "rounded-control border border-line bg-surface p-3" }, $e = { class: "px-1 text-body font-bold" }, Re = ["id"], Ne = { class: "grid grid-cols-2 gap-3 sm:grid-cols-4" }, Oe = { class: "mt-3 flex flex-wrap gap-2" }, Ee = ["id"], Le = { class: "mt-3 flex flex-wrap gap-2" }, Be = {
  key: 0,
  role: "alert",
  class: "mt-3"
}, ze = { class: "flex flex-col gap-1 text-body-sm text-danger" }, Ue = ["id"], Qe = /* @__PURE__ */ de({
  __name: "MapAreaFilter",
  props: /* @__PURE__ */ ge({
    points: { default: () => [] },
    tools: { default: () => ["rectangle", "polygon"] },
    presets: { default: () => [] },
    styleUrl: { default: void 0 },
    center: { default: void 0 },
    zoom: { default: void 0 },
    labels: { default: () => ({}) },
    controlLabels: { default: void 0 }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(i) {
    const J = i, s = ce(i, "modelValue"), o = N(() => ({
      map: "Map",
      drawRectangle: "Draw rectangle",
      drawPolygon: "Draw polygon",
      cancel: "Cancel drawing",
      clear: "Clear area",
      coordinates: "Set the area without drawing",
      west: "West",
      south: "South",
      east: "East",
      north: "North",
      apply: "Set area",
      invalidBounds: "West must be left of east and south below north.",
      invalidNumber: "Enter a number.",
      outOfRange: "Longitudes run from -180 to 180, latitudes from -90 to 90.",
      hintRectangle: "Click one corner, then the opposite corner, or press and drag. Escape cancels.",
      hintPolygon: "Click to add corners, click the first corner or press Enter to close the shape, Escape to cancel.",
      hintManual: "Type the edges of a rectangle in decimal degrees, or a polygon as WKT. Both do what the drawing tools do, and drawing fills them in.",
      wkt: "Polygon as WKT",
      wktHint: "POLYGON ((11.3 46.4, 11.5 46.4, 11.5 46.6, 11.3 46.4)): longitude, then latitude. MULTIPOLYGON is accepted.",
      applyWkt: "Set area from WKT",
      currentView: "Use the current view",
      errorEmpty: "Enter a polygon.",
      errorSyntax: "The text is not valid WKT.",
      errorUnsupported: "Only POLYGON and MULTIPOLYGON are accepted.",
      errorRange: "A longitude or latitude is out of range.",
      errorTooFewPositions: "A ring needs at least four positions.",
      errorOpenRing: "A ring must end where it starts.",
      errorSrid: "Leave out the SRID= prefix.",
      errorTooManyPolygons: "At most 10 polygons are accepted.",
      errorTooManyVertices: "The area is too complex to simplify to 250 vertices.",
      errorTooLong: "The area cannot be written in 5,000 characters.",
      errorCollapsed: "The area is too small to keep.",
      announceRectangle: "Rectangle set, 4 edges",
      announcePolygon: "Polygon set, {count} vertices",
      announceSimplified: "Polygon set, {count} vertices, simplified from {from}",
      announceCleared: "Area cleared",
      announceInvalid: "Area is invalid: {reason}",
      ...J.labels
    })), W = (e) => ({
      empty: o.value.errorEmpty,
      syntax: o.value.errorSyntax,
      unsupported: o.value.errorUnsupported,
      range: o.value.errorRange,
      tooFewPositions: o.value.errorTooFewPositions,
      openRing: o.value.errorOpenRing,
      srid: o.value.errorSrid,
      tooManyPolygons: o.value.errorTooManyPolygons,
      tooManyVertices: o.value.errorTooManyVertices,
      tooLong: o.value.errorTooLong,
      collapsed: o.value.errorCollapsed
    })[e], C = (e, a) => e.replace(/\{(\w+)\}/g, (t, n) => String(a[n] ?? t)), I = y(), V = ve();
    let c, S, F = !1;
    const v = y(), X = ye("(prefers-reduced-motion: reduce)"), B = y(""), f = fe(), T = y({ west: "", south: "", east: "", north: "" }), $ = y(""), _ = ["west", "south", "east", "north"], g = y({}), u = y(), M = y(), A = N(() => [..._.flatMap((e) => g.value[e] ? [{ id: `${f}-${e}`, text: `${o.value[e]}: ${g.value[e]}` }] : []), ...u.value ? [{ id: `${f}-wkt`, text: u.value }] : [], ...M.value ? [{ id: `${f}-commit`, text: M.value }] : []]);
    function P(e) {
      B.value = "", setTimeout(() => B.value = e, 0);
    }
    function R(e) {
      T.value = Object.fromEntries(_.map((a, t) => [a, e ? String(U(e.bbox[t], 5)) : ""])), $.value = e ? e.wkt ?? q(e.geometry, 5) : "", g.value = {}, u.value = void 0, M.value = void 0;
    }
    function ee(e, a, t) {
      return { geometry: e, bbox: ke(e).map((n) => U(n)), wkt: a, ...t ? { simplified: t } : {} };
    }
    function D({ geometry: e, bbox: a }) {
      if (e.type !== "Polygon") return !1;
      const t = e.coordinates[0];
      return e.coordinates.length === 1 && t?.length === 5 && t.every(([n, m]) => (n === a[0] || n === a[2]) && (m === a[1] || m === a[3]));
    }
    function G(e, a = !1) {
      const t = s.value;
      if ((t || !a) && R(t), !c || (c.show(t && t.geometry.type === "Polygon" ? t.geometry : void 0, t && D(t) ? "rectangle" : "polygon"), !t || !V.value)) return;
      const [n, m, p, ue] = t.bbox;
      V.value.fitBounds([[n, m], [p, ue]], { padding: 48, maxZoom: 15, duration: X.value ? 0 : 400 });
    }
    function z(e, a) {
      const t = we(e);
      if (t.error || !t.shape || !t.wkt) {
        const p = W(t.error ?? "collapsed");
        return a === "wkt" ? u.value = p : M.value = p, P(C(o.value.announceInvalid, { reason: p })), !1;
      }
      const n = ee(t.shape, t.wkt, t.simplified ? { from: t.from, to: t.to } : void 0);
      a === "draw" && (S = n, R(n), t.simplified && n.geometry.type === "Polygon" && c?.show(n.geometry, "polygon")), s.value = n;
      const m = D(n);
      return P(
        m ? o.value.announceRectangle : C(n.simplified ? o.value.announceSimplified : o.value.announcePolygon, { count: Z(t.shape), from: Z(e) })
      ), !0;
    }
    async function te(e) {
      V.value = e;
      const a = await he(e, I.value, {
        editable: !0,
        onChange(t) {
          if (!t) {
            S = void 0, s.value = void 0, R(void 0), P(o.value.announceCleared);
            return;
          }
          t.type === "Polygon" && z(t, "draw");
        },
        onIdle() {
          v.value = void 0;
        }
      });
      if (F) return a.destroy();
      c = a, G(!0, !0);
    }
    me(s, (e) => {
      e !== S && (S = void 0, G());
    });
    function oe(e) {
      const a = v.value;
      if (a && c?.cancel(), a === e) {
        v.value = void 0;
        return;
      }
      v.value = e, c?.start(e);
    }
    function ae() {
      const e = {}, a = {};
      for (const n of _) {
        const m = T.value[n].trim().replace(",", "."), p = m === "" ? Number.NaN : Number(m);
        a[n] = p, Number.isFinite(p) ? Math.abs(p) > (n === "west" || n === "east" ? 180 : 90) && (e[n] = o.value.outOfRange) : e[n] = o.value.invalidNumber;
      }
      !e.west && !e.east && a.west >= a.east && (e.west = e.east = o.value.invalidBounds), !e.south && !e.north && a.south >= a.north && (e.south = e.north = o.value.invalidBounds), g.value = e, u.value = void 0, M.value = void 0;
      const t = _.find((n) => e[n]);
      if (t) {
        P(C(o.value.announceInvalid, { reason: e[t] }));
        return;
      }
      z(xe([a.west, a.south, a.east, a.north]), "fields");
    }
    function ne() {
      g.value = {}, u.value = void 0;
      const e = be($.value);
      if (e.error) {
        u.value = W(e.error), P(C(o.value.announceInvalid, { reason: u.value }));
        return;
      }
      z(e.shape, "wkt");
    }
    function K() {
      c ? c.clear() : (s.value = void 0, R(void 0), P(o.value.announceCleared));
    }
    function Y(e) {
      T.value = Object.fromEntries(_.map((a, t) => [a, String(U(e[t], 5))])), g.value = {};
    }
    function le() {
      const e = V.value?.getBounds();
      e && Y([e.getWest(), e.getSouth(), e.getEast(), e.getNorth()]);
    }
    const re = N(() => v.value === "rectangle" ? o.value.hintRectangle : o.value.hintPolygon), se = N(() => s.value?.geometry.type === "MultiPolygon" ? s.value.wkt ?? q(s.value.geometry, 5) : void 0), ie = (e) => g.value[e] ? `${f}-${e}` : `${f}-hint`;
    return pe(() => {
      F = !0, c?.destroy();
    }), (e, a) => (d(), h("div", {
      ref_key: "root",
      ref: I,
      class: "flex flex-col gap-3"
    }, [
      r("div", Me, [
        b(Te, {
          points: i.points,
          selectable: !1,
          "show-list": !1,
          "fit-to-data": !s.value && i.points.length > 0,
          "style-url": i.styleUrl,
          center: i.center,
          zoom: i.zoom,
          shape: se.value,
          labels: { map: o.value.map },
          "control-labels": i.controlLabels,
          onReady: te
        }, {
          toolbar: w(() => [
            (d(!0), h(O, null, E(i.tools, (t) => (d(), j(x, {
              key: t,
              size: "sm",
              variant: v.value === t ? "primary" : "secondary",
              "aria-pressed": v.value === t,
              onClick: (n) => oe(t)
            }, {
              default: w(() => [
                k(l(v.value === t ? o.value.cancel : t === "rectangle" ? o.value.drawRectangle : o.value.drawPolygon), 1)
              ]),
              _: 2
            }, 1032, ["variant", "aria-pressed", "onClick"]))), 128)),
            b(x, {
              size: "sm",
              disabled: !s.value,
              onClick: K
            }, {
              default: w(() => [
                k(l(o.value.clear), 1)
              ]),
              _: 1
            }, 8, ["disabled"])
          ]),
          _: 1
        }, 8, ["points", "fit-to-data", "style-url", "center", "zoom", "shape", "labels", "control-labels"])
      ]),
      v.value ? (d(), h("p", Ce, l(re.value), 1)) : H("", !0),
      r("p", Ve, l(B.value), 1),
      r("fieldset", Se, [
        r("legend", $e, l(o.value.coordinates), 1),
        r("p", {
          id: `${L(f)}-hint`,
          class: "mb-3 text-body-sm text-ink-muted"
        }, l(o.value.hintManual), 9, Re),
        r("form", {
          novalidate: "",
          onSubmit: Q(ae, ["prevent"])
        }, [
          r("div", Ne, [
            (d(), h(O, null, E(_, (t) => b(Pe, {
              key: t,
              modelValue: T.value[t],
              "onUpdate:modelValue": (n) => T.value[t] = n,
              label: o.value[t],
              inputmode: "decimal",
              invalid: !!g.value[t],
              "aria-describedby": ie(t)
            }, null, 8, ["modelValue", "onUpdate:modelValue", "label", "invalid", "aria-describedby"])), 64))
          ]),
          r("div", Oe, [
            b(x, {
              size: "sm",
              type: "submit"
            }, {
              default: w(() => [
                k(l(o.value.apply), 1)
              ]),
              _: 1
            }),
            b(x, {
              size: "sm",
              type: "button",
              onClick: le
            }, {
              default: w(() => [
                k(l(o.value.currentView), 1)
              ]),
              _: 1
            }),
            (d(!0), h(O, null, E(i.presets, (t) => (d(), j(x, {
              key: t.label,
              size: "sm",
              type: "button",
              onClick: (n) => Y(t.bbox)
            }, {
              default: w(() => [
                k(l(t.label), 1)
              ]),
              _: 2
            }, 1032, ["onClick"]))), 128))
          ])
        ], 32),
        r("form", {
          class: "mt-4 border-t border-line pt-3",
          novalidate: "",
          onSubmit: Q(ne, ["prevent"])
        }, [
          b(_e, {
            modelValue: $.value,
            "onUpdate:modelValue": a[0] || (a[0] = (t) => $.value = t),
            label: o.value.wkt,
            rows: 3,
            mono: "",
            spellcheck: "false",
            invalid: !!u.value,
            "aria-describedby": u.value ? `${L(f)}-wkt` : `${L(f)}-wkt-hint`
          }, null, 8, ["modelValue", "label", "invalid", "aria-describedby"]),
          r("p", {
            id: `${L(f)}-wkt-hint`,
            class: "mt-1 text-caption text-ink-muted"
          }, l(o.value.wktHint), 9, Ee),
          r("div", Le, [
            b(x, {
              size: "sm",
              type: "submit"
            }, {
              default: w(() => [
                k(l(o.value.applyWkt), 1)
              ]),
              _: 1
            }),
            b(x, {
              size: "sm",
              type: "button",
              disabled: !s.value,
              onClick: K
            }, {
              default: w(() => [
                k(l(o.value.clear), 1)
              ]),
              _: 1
            }, 8, ["disabled"])
          ])
        ], 32),
        A.value.length ? (d(), h("div", Be, [
          r("ul", ze, [
            (d(!0), h(O, null, E(A.value, (t) => (d(), h("li", {
              id: t.id,
              key: t.id
            }, l(t.text), 9, Ue))), 128))
          ])
        ])) : H("", !0)
      ])
    ], 512));
  }
});
export {
  Qe as default
};
