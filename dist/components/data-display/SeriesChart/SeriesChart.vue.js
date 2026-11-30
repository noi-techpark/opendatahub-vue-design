import { defineComponent as he, computed as X, useId as ye, ref as pe, openBlock as i, createElementBlock as n, unref as e, renderSlot as k, createElementVNode as s, toDisplayString as d, Fragment as b, createVNode as f, normalizeClass as S, createCommentVNode as _, renderList as j, createBlock as Y, normalizeStyle as fe } from "vue";
import { focusRing as xe } from "../../../utils/classes.js";
import { useChartGestures as ve } from "./composables/useChartGestures.js";
import { useChartLayout as ge } from "./composables/useChartLayout.js";
import { useChartReadout as we } from "./composables/useChartReadout.js";
import { useChartSeries as ke } from "./composables/useChartSeries.js";
import { useChartSummary as be } from "./composables/useChartSummary.js";
import { useElementWidth as _e } from "./composables/useElementWidth.js";
import { clampTime as $e } from "./model/cursor.js";
import { createChartText as Ce } from "./model/text.js";
import Pe from "./parts/ChartBandLanes.vue.js";
import Se from "./parts/ChartLegend.vue.js";
import Te from "./parts/ChartMarker.vue.js";
import Be from "./parts/ChartSummaryTable.vue.js";
import De from "./parts/ChartTimeAxis.vue.js";
import Re from "./parts/ChartTooltip.vue.js";
import Ee from "./parts/ChartYAxes.vue.js";
const Ve = ["aria-busy", "data-state"], Le = {
  role: "alert",
  class: "rounded-inner bg-danger-soft px-3 py-2 text-body-sm text-danger"
}, Ne = { class: "text-body-sm text-ink-muted" }, We = {
  role: "status",
  class: "animate-pulse py-8 text-center text-body-sm text-ink-muted motion-reduce:animate-none"
}, ze = { class: "py-8 text-center text-body-sm text-ink-muted" }, Fe = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], Me = ["id"], Ge = ["x", "y", "width", "height"], He = {
  key: 0,
  "data-testid": "series-chart-now"
}, Ie = ["x", "y", "width", "height"], Ke = ["x1", "x2", "y1", "y2"], Ue = ["x", "y"], Xe = ["clip-path"], je = ["d", "stroke-dasharray"], Ye = {
  key: 1,
  "data-testid": "series-chart-cursor"
}, qe = ["x1", "x2", "y1", "y2"], Ae = ["clip-path"], Je = {
  class: "sr-only",
  "aria-live": "polite",
  "data-testid": "series-chart-live"
}, Oe = {
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-count"
}, Qe = {
  key: 0,
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-hidden"
}, ft = /* @__PURE__ */ he({
  __name: "SeriesChart",
  props: {
    series: {},
    range: {},
    now: { default: void 0 },
    loading: { type: Boolean, default: !1 },
    error: { default: void 0 },
    valueRow: { type: Boolean, default: !1 },
    labels: { default: () => ({}) },
    locale: { default: void 0 },
    formatDateTime: { type: Function, default: void 0 }
  },
  setup(a) {
    const u = a, c = X(() => Ce({ labels: u.labels, locale: u.locale, formatDateTime: u.formatDateTime })), r = (l) => c.value.t(l), T = (l) => c.value.raw(l), $ = ye(), B = pe(), q = _e(B), x = ke(u), { state: h } = x, v = ge(u, x, q, c), { width: p, height: D, top: m, axisY: g, ml: w, mr: C, plotW: A, plotH: J, x: O, axes: Q, lanes: Z, lines: ee, ticks: te, nowX: y } = v, R = we(x, v, c), { cursor: oe, cursorX: P, cursorTime: E, cursorMarks: se, legendEntries: V, readings: L, valueText: ie } = R, { hiddenNames: N, countText: ae, summaryCaption: re, summaryRows: ne } = be(u, x, v, c), {
      hoverable: le,
      pointing: W,
      touched: de,
      liveReading: ue,
      tooltip: z,
      tooltipSide: me,
      showTooltip: F,
      onPointerDown: M,
      onPointerMove: G,
      onPointerUp: H,
      onPointerEnter: I,
      endGesture: K,
      onKeyDown: U
    } = ve(u, v, R), ce = X(() => ({
      series: r("tableSeries"),
      count: r("tableCount"),
      range: r("tableRange"),
      latest: r("tableLatest")
    }));
    return (l, o) => (i(), n("div", {
      class: "flex min-w-0 flex-col gap-2",
      "aria-busy": a.loading,
      "data-testid": "series-chart",
      "data-state": e(h)
    }, [
      e(h) === "error" ? k(l.$slots, "error", {
        message: a.error ?? ""
      }, () => [
        s("p", Le, d(a.error), 1)
      ], void 0, 0) : e(h) === "no-series" ? k(l.$slots, "no-series", {}, () => [
        s("p", Ne, d(r("noSeries")), 1)
      ], void 0, 1) : (i(), n(b, { key: 2 }, [
        f(Se, {
          entries: e(V),
          readout: e(h) === "ready" && (a.valueRow || !e(le) || e(de)),
          readings: e(L),
          time: e(E),
          hint: r("hint")
        }, null, 8, ["entries", "readout", "readings", "time", "hint"]),
        e(h) === "loading" ? k(l.$slots, "loading", {}, () => [
          s("p", We, d(r("loading")), 1)
        ], void 0, 0) : e(h) === "empty" ? k(l.$slots, "empty", {}, () => [
          s("p", ze, d(r("noValues")), 1)
        ], void 0, 1) : (i(), n(b, { key: 2 }, [
          s("div", {
            ref_key: "host",
            ref: B,
            class: "relative w-full"
          }, [
            (i(), n("svg", {
              width: e(p),
              height: e(D),
              viewBox: `0 0 ${e(p)} ${e(D)}`,
              class: S(["block touch-pan-y select-none rounded-inner outline-none", [{ "opacity-60": a.loading }, e(xe)]]),
              role: "slider",
              tabindex: "0",
              "aria-orientation": "horizontal",
              "aria-label": r("cursorLabel"),
              "aria-valuemin": a.range.from,
              "aria-valuemax": a.range.to,
              "aria-valuenow": e($e)(e(oe) ?? a.range.to, a.range),
              "aria-valuetext": e(ie),
              "data-testid": "series-chart-plot",
              onPointerdown: o[0] || (o[0] = //@ts-ignore
              (...t) => e(M) && e(M)(...t)),
              onPointermove: o[1] || (o[1] = //@ts-ignore
              (...t) => e(G) && e(G)(...t)),
              onPointerup: o[2] || (o[2] = //@ts-ignore
              (...t) => e(H) && e(H)(...t)),
              onPointercancel: o[3] || (o[3] = //@ts-ignore
              (...t) => e(K) && e(K)(...t)),
              onPointerenter: o[4] || (o[4] = //@ts-ignore
              (...t) => e(I) && e(I)(...t)),
              onPointerleave: o[5] || (o[5] = (t) => W.value = !1),
              onFocus: o[6] || (o[6] = //@ts-ignore
              (...t) => e(F) && e(F)(...t)),
              onBlur: o[7] || (o[7] = (t) => W.value = !1),
              onKeydown: o[8] || (o[8] = //@ts-ignore
              (...t) => e(U) && e(U)(...t))
            }, [
              s("defs", null, [
                s("clipPath", { id: e($) }, [
                  s("rect", {
                    x: e(w),
                    y: e(m),
                    width: e(A),
                    height: e(J)
                  }, null, 8, Ge)
                ], 8, Me)
              ]),
              e(y) != null ? (i(), n("g", He, [
                s("rect", {
                  x: e(y),
                  y: e(m),
                  width: Math.max(0, e(p) - e(C) - e(y)),
                  height: e(g) - e(m),
                  class: "fill-surface-muted"
                }, null, 8, Ie),
                s("line", {
                  x1: e(y),
                  x2: e(y),
                  y1: e(m) - 4,
                  y2: e(g),
                  class: "stroke-ink-muted",
                  "stroke-dasharray": "4 3"
                }, null, 8, Ke),
                s("text", {
                  x: e(y) + 4,
                  y: e(m) - 6,
                  class: "fill-ink text-2xs font-semibold"
                }, d(r("now")), 9, Ue)
              ])) : _("", !0),
              f(Ee, {
                axes: e(Q),
                width: e(p),
                top: e(m),
                ml: e(w),
                mr: e(C)
              }, null, 8, ["axes", "width", "top", "ml", "mr"]),
              s("g", {
                "clip-path": `url(#${e($)})`
              }, [
                (i(!0), n(b, null, j(e(ee), (t) => (i(), n("path", {
                  key: t.key,
                  d: t.d,
                  fill: "none",
                  class: S(t.style.stroke),
                  "stroke-dasharray": t.style.dash,
                  "stroke-width": "1.5",
                  "stroke-linejoin": "round",
                  "stroke-linecap": "round",
                  "data-testid": "series-chart-line"
                }, null, 10, je))), 128))
              ], 8, Xe),
              f(Pe, {
                lanes: e(Z),
                ml: e(w)
              }, null, 8, ["lanes", "ml"]),
              f(De, {
                ticks: e(te),
                x: e(O),
                "axis-y": e(g),
                width: e(p),
                ml: e(w),
                mr: e(C)
              }, null, 8, ["ticks", "x", "axis-y", "width", "ml", "mr"]),
              e(P) != null ? (i(), n("g", Ye, [
                s("line", {
                  x1: e(P),
                  x2: e(P),
                  y1: e(m),
                  y2: e(g),
                  class: "stroke-ink",
                  "stroke-dasharray": "3 3"
                }, null, 8, qe),
                s("g", {
                  "clip-path": `url(#${e($)})`
                }, [
                  (i(!0), n(b, null, j(e(se), (t) => (i(), Y(Te, {
                    key: t.key,
                    shape: t.style.marker,
                    x: t.x,
                    y: t.y,
                    class: S([t.style.fill, "stroke-surface"]),
                    "stroke-width": "1.5"
                  }, null, 8, ["shape", "x", "y", "class"]))), 128))
                ], 8, Ae)
              ])) : _("", !0)
            ], 42, Fe)),
            e(z) != null ? (i(), Y(Re, {
              key: 0,
              style: fe(e(z)),
              entries: e(V),
              readings: e(L),
              time: e(E),
              side: e(me),
              "with-detail": T("tooltipWithDetail"),
              "with-value": T("tooltipValue")
            }, null, 8, ["style", "entries", "readings", "time", "side", "with-detail", "with-value"])) : _("", !0)
          ], 512),
          s("p", Je, d(e(ue)), 1),
          s("p", Oe, d(e(ae)), 1),
          e(N) ? (i(), n("p", Qe, d(c.value.t("hiddenUnits", { series: e(N) })), 1)) : _("", !0),
          f(Be, {
            caption: e(re),
            rows: e(ne),
            headers: ce.value
          }, null, 8, ["caption", "rows", "headers"])
        ], 64))
      ], 64))
    ], 8, Ve));
  }
});
export {
  ft as default
};
