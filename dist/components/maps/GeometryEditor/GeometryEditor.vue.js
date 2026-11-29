import { defineComponent as $, useModel as F, computed as n, ref as L, shallowRef as _, watch as h, onBeforeUnmount as K, openBlock as T, createElementBlock as C, createElementVNode as A, createVNode as f, createSlots as Q, withCtx as y, createTextVNode as V, toDisplayString as b, unref as Y, createCommentVNode as E, createBlock as Z, mergeProps as j, mergeModels as N } from "vue";
import { useMediaQuery as q } from "../../../utils/useMediaQuery.js";
import { bboxOfGeometry as H } from "../../../utils/maps/geo.js";
import { createDrawing as J } from "../../../utils/maps/drawing.js";
import { parseWkt as X, toWkt as ee } from "../../../utils/maps/wkt.js";
import O from "../../actions/Button/Button.vue.js";
import oe from "../../forms/FormField/FormField.vue.js";
import te from "../../forms/Textarea/Textarea.vue.js";
import re from "../MapView/MapView.vue.js";
const ae = { class: "h-96" }, le = {
  key: 0,
  role: "status",
  class: "text-body-sm text-ink-muted"
}, ye = /* @__PURE__ */ $({
  __name: "GeometryEditor",
  props: /* @__PURE__ */ N({
    geometryType: { default: "Polygon" },
    readonly: { type: Boolean, default: !1 },
    showText: { type: Boolean, default: !0 },
    styleUrl: { default: void 0 },
    center: { default: void 0 },
    zoom: { default: void 0 },
    labels: { default: () => ({}) },
    controlLabels: { default: void 0 }
  }, {
    modelValue: { default: "" },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ N(["validate"], ["update:modelValue"]),
  setup(t, { emit: R }) {
    const a = t, S = R, u = F(t, "modelValue"), e = n(() => ({
      map: "Map",
      drawPoint: "Draw point",
      drawLine: "Draw line",
      drawPolygon: "Draw polygon",
      cancel: "Cancel drawing",
      clear: "Clear",
      text: "Geometry (WKT)",
      hintPoint: "Click the map to place the point.",
      hintLine: "Click to add positions, double-click or press Enter to finish, Escape to cancel.",
      hintPolygon: "Click to add corners, click the first corner or press Enter to close the shape, Escape to cancel.",
      errorSyntax: "This is not valid WKT. Example: POINT (11.35 46.49), longitude first.",
      errorUnsupported: "Only POINT, LINESTRING and POLYGON are supported.",
      errorRange: "Longitude must be between -180 and 180 and latitude between -90 and 90.",
      errorTooFewPositions: "A line needs two positions and a polygon ring four.",
      errorOpenRing: "The last position of a polygon ring must repeat the first.",
      errorWrongType: "This editor takes a {type}.",
      ...a.labels
    })), B = { Point: "point", LineString: "linestring", Polygon: "polygon" }, P = n(() => B[a.geometryType]), M = n(() => ({ Point: e.value.drawPoint, LineString: e.value.drawLine, Polygon: e.value.drawPolygon })[a.geometryType]), z = n(() => ({ Point: e.value.hintPoint, LineString: e.value.hintLine, Polygon: e.value.hintPolygon })[a.geometryType]), k = L(), v = _();
    let i, d, x = !1;
    const l = L(!1), U = q("(prefers-reduced-motion: reduce)"), c = n(() => X(u.value)), m = n(() => {
      const { geometry: o } = c.value;
      return o?.type === a.geometryType ? o : void 0;
    }), p = n(() => {
      if (!(!u.value.trim() || c.value.error === "empty"))
        return c.value.error ? c.value.error : m.value ? void 0 : "wrongType";
    }), W = n(() => {
      const o = {
        empty: "",
        syntax: e.value.errorSyntax,
        unsupported: e.value.errorUnsupported,
        range: e.value.errorRange,
        tooFewPositions: e.value.errorTooFewPositions,
        openRing: e.value.errorOpenRing,
        wrongType: e.value.errorWrongType.replace("{type}", a.geometryType)
      };
      return p.value ? o[p.value] : void 0;
    });
    h(p, (o) => S("validate", o));
    function g() {
      if (!i || p.value) return;
      i.show(m.value, P.value);
      const o = m.value;
      if (!o || !v.value) return;
      const [r, s, w, I] = H(o);
      v.value.fitBounds([[r, s], [w, I]], { padding: 48, maxZoom: 15, duration: U.value ? 0 : 400 });
    }
    async function D(o) {
      v.value = o;
      const r = await J(o, k.value, {
        editable: !a.readonly,
        onChange(s) {
          d = s ? ee(s) : "", u.value = d;
        },
        onIdle() {
          l.value = !1;
        }
      });
      if (x) return r.destroy();
      i = r, g();
    }
    h(u, (o) => {
      o !== d && (d = void 0, g());
    }), h(() => a.geometryType, g);
    function G() {
      l.value ? (i?.cancel(), l.value = !1) : (i?.start(P.value), l.value = !0);
    }
    return K(() => {
      x = !0, i?.destroy();
    }), (o, r) => (T(), C("div", {
      ref_key: "root",
      ref: k,
      class: "flex flex-col gap-3"
    }, [
      A("div", ae, [
        f(re, {
          points: [],
          "show-list": !1,
          "fit-to-data": !1,
          selectable: !1,
          "style-url": t.styleUrl,
          center: t.center,
          zoom: t.zoom,
          labels: { map: e.value.map },
          "control-labels": t.controlLabels,
          onReady: D
        }, Q({ _: 2 }, [
          t.readonly ? void 0 : {
            name: "toolbar",
            fn: y(() => [
              f(O, {
                size: "sm",
                variant: l.value ? "primary" : "secondary",
                "aria-pressed": l.value,
                onClick: G
              }, {
                default: y(() => [
                  V(b(l.value ? e.value.cancel : M.value), 1)
                ]),
                _: 1
              }, 8, ["variant", "aria-pressed"]),
              f(O, {
                size: "sm",
                disabled: !m.value,
                onClick: r[0] || (r[0] = (s) => Y(i)?.clear())
              }, {
                default: y(() => [
                  V(b(e.value.clear), 1)
                ]),
                _: 1
              }, 8, ["disabled"])
            ]),
            key: "0"
          }
        ]), 1032, ["style-url", "center", "zoom", "labels", "control-labels"])
      ]),
      l.value ? (T(), C("p", le, b(z.value), 1)) : E("", !0),
      t.showText ? (T(), Z(oe, {
        key: 1,
        label: e.value.text,
        error: W.value
      }, {
        default: y((s) => [
          f(te, j(s, {
            modelValue: u.value,
            "onUpdate:modelValue": r[1] || (r[1] = (w) => u.value = w),
            rows: 3,
            mono: "",
            spellcheck: "false",
            autocomplete: "off",
            readonly: t.readonly
          }), null, 16, ["modelValue", "readonly"])
        ]),
        _: 1
      }, 8, ["label", "error"])) : E("", !0)
    ], 512));
  }
});
export {
  ye as default
};
