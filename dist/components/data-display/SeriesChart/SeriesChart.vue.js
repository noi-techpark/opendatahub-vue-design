import { defineComponent as Me, computed as u, useId as Ie, ref as ne, useModel as Ne, openBlock as a, createElementBlock as n, renderSlot as S, createElementVNode as l, toDisplayString as c, Fragment as p, createVNode as w, unref as e, normalizeClass as P, createCommentVNode as C, renderList as T, createBlock as ie, normalizeStyle as Ve, mergeModels as We } from "vue";
import { focusRing as ze } from "../../../utils/classes.js";
import { useChartGestures as Ae } from "./composables/useChartGestures.js";
import { useChartLayout as Fe } from "./composables/useChartLayout.js";
import { useChartReadout as He } from "./composables/useChartReadout.js";
import { useChartSeries as de } from "./composables/useChartSeries.js";
import { useChartSummary as Ke } from "./composables/useChartSummary.js";
import { useElementWidth as Ge } from "./composables/useElementWidth.js";
import { clampTime as Ue } from "./model/cursor.js";
import { nearestEntries as Xe } from "./model/entries.js";
import { legendText as Ye } from "./model/labels.js";
import { createChartText as je } from "./model/text.js";
import qe from "./parts/ChartBandLanes.vue.js";
import Je from "./parts/ChartLegend.vue.js";
import Oe from "./parts/ChartMarker.vue.js";
import Qe from "./parts/ChartSummaryTable.vue.js";
import Ze from "./parts/ChartTimeAxis.vue.js";
import et from "./parts/ChartTooltip.vue.js";
import tt from "./parts/ChartYAxes.vue.js";
const st = ["aria-busy", "data-state"], ot = {
  role: "alert",
  class: "rounded-inner bg-danger-soft px-3 py-2 text-body-sm text-danger"
}, at = { class: "text-body-sm text-ink-muted" }, lt = {
  role: "status",
  class: "animate-pulse py-8 text-center text-body-sm text-ink-muted motion-reduce:animate-none"
}, rt = { class: "py-8 text-center text-body-sm text-ink-muted" }, nt = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], it = ["id"], dt = ["x", "y", "width", "height"], ut = {
  key: 0,
  "data-testid": "series-chart-now"
}, mt = ["x", "y", "width", "height"], ct = ["x1", "x2", "y1", "y2"], ht = ["x", "y"], vt = ["clip-path"], yt = ["d", "stroke-dasharray", "stroke-width"], gt = ["cx", "cy"], pt = {
  key: 1,
  "data-testid": "series-chart-cursor"
}, ft = ["x1", "x2", "y1", "y2"], xt = ["clip-path"], wt = {
  class: "sr-only",
  "aria-live": "polite",
  "data-testid": "series-chart-live"
}, kt = {
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-count"
}, bt = {
  key: 0,
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-hidden"
}, ue = 4, Ht = /* @__PURE__ */ Me({
  __name: "SeriesChart",
  props: /* @__PURE__ */ We({
    series: {},
    range: {},
    now: { default: void 0 },
    loading: { type: Boolean, default: !1 },
    error: { default: void 0 },
    gaps: { default: "break" },
    valueRow: { type: Boolean, default: !1 },
    labels: { default: () => ({}) },
    locale: { default: void 0 },
    formatDateTime: { type: Function, default: void 0 }
  }, {
    hidden: { default: () => [] },
    hiddenModifiers: {}
  }),
  emits: ["update:hidden"],
  setup(d) {
    const i = d, m = u(() => je({ labels: i.labels, locale: i.locale, formatDateTime: i.formatDateTime })), r = (o) => m.value.t(o), V = (o) => m.value.raw(o), E = Ie(), W = ne(), me = Ge(W), z = u(() => i.series.map((o, s) => ({ ...o, styleIndex: o.styleIndex ?? s }))), k = Ne(d, "hidden"), L = u(() => {
      const o = new Set(i.series.map((s) => s.key));
      return new Set(k.value.filter((s) => o.has(s)));
    }), h = ne(), ce = (o) => {
      const s = k.value;
      k.value = s.includes(o) ? s.filter((t) => t !== o) : [...s, o];
    }, he = () => {
      k.value = [];
    }, A = (o) => ({
      get series() {
        return o();
      },
      get range() {
        return i.range;
      },
      get now() {
        return i.now;
      },
      get loading() {
        return i.loading;
      },
      get error() {
        return i.error;
      },
      get valueRow() {
        return i.valueRow;
      },
      get gaps() {
        return i.gaps;
      }
    }), ve = A(() => z.value), B = A(() => z.value.filter((o) => !L.value.has(o.key))), F = de(ve), f = de(B), y = u(() => f.state.value === "no-series" ? F.state.value : f.state.value), b = Fe(B, f, me, m), { width: x, height: H, top: v, axisY: _, ml: $, mr: R, plotW: ye, plotH: ge, x: pe, axes: fe, lanes: xe, lines: D, ticks: we, nowX: g } = b, K = u(() => {
      const o = h.value;
      return o == null ? D.value : [...D.value.filter((s) => s.key !== o), ...D.value.filter((s) => s.key === o)];
    }), G = He(f, b, m), { cursor: ke, cursorX: M, cursorTime: U, cursorMarks: X, legendEntries: Y, readings: j, valueText: be } = G, { hiddenNames: q, countText: _e, summaryCaption: $e, summaryRows: Se } = Ke(B, f, b, m), {
      hoverable: Pe,
      pointing: J,
      touched: Ce,
      liveReading: Te,
      pointerY: Ee,
      tooltip: O,
      tooltipSide: Le,
      showTooltip: Q,
      onPointerDown: Z,
      onPointerMove: ee,
      onPointerUp: te,
      onPointerEnter: se,
      endGesture: oe,
      onKeyDown: ae
    } = Ae(i, b, G), I = u(
      () => F.drawnEntries.value.map((o) => ({
        key: o.series.key,
        kind: o.series.kind,
        style: o.style,
        text: Ye(o.series, (s, t) => m.value.t(s, t))
      }))
    ), Be = u(() => ({
      legend: r("legendLabel"),
      filter: r("legendFilter"),
      none: r("legendNone"),
      shown: m.value.t("legendShown", {
        shown: String(I.value.length - L.value.size),
        count: String(I.value.length)
      }),
      showAll: r("legendShowAll")
    })), N = u(() => Xe(Y.value, X.value, Ee.value)), le = u(() => {
      const o = Y.value.length - N.value.length;
      return o > 0 ? m.value.t("tooltipMore", { count: String(o) }) : void 0;
    }), Re = u(() => ({
      series: r("tableSeries"),
      count: r("tableCount"),
      range: r("tableRange"),
      latest: r("tableLatest")
    }));
    return (o, s) => (a(), n("div", {
      class: "flex min-w-0 flex-col gap-2",
      "aria-busy": d.loading,
      "data-testid": "series-chart",
      "data-state": y.value
    }, [
      y.value === "error" ? S(o.$slots, "error", {
        message: d.error ?? ""
      }, () => [
        l("p", ot, c(d.error), 1)
      ], void 0, 0) : y.value === "no-series" ? S(o.$slots, "no-series", {}, () => [
        l("p", at, c(r("noSeries")), 1)
      ], void 0, 1) : (a(), n(p, { key: 2 }, [
        w(Je, {
          entries: I.value,
          hidden: L.value,
          readout: y.value === "ready" && (d.valueRow || !e(Pe) || e(Ce)),
          "readout-entries": N.value,
          more: le.value,
          readings: e(j),
          time: e(U),
          hint: r("hint"),
          labels: Be.value,
          onToggle: ce,
          onHighlight: s[0] || (s[0] = (t) => h.value = t),
          onShowAll: he
        }, null, 8, ["entries", "hidden", "readout", "readout-entries", "more", "readings", "time", "hint", "labels"]),
        y.value === "loading" ? S(o.$slots, "loading", {}, () => [
          l("p", lt, c(r("loading")), 1)
        ], void 0, 0) : y.value === "empty" ? S(o.$slots, "empty", {}, () => [
          l("p", rt, c(r("noValues")), 1)
        ], void 0, 1) : (a(), n(p, { key: 2 }, [
          l("div", {
            ref_key: "host",
            ref: W,
            class: "relative w-full"
          }, [
            (a(), n("svg", {
              width: e(x),
              height: e(H),
              viewBox: `0 0 ${e(x)} ${e(H)}`,
              class: P(["block touch-pan-y select-none rounded-inner outline-none", [{ "opacity-60": d.loading }, e(ze)]]),
              role: "slider",
              tabindex: "0",
              "aria-orientation": "horizontal",
              "aria-label": r("cursorLabel"),
              "aria-valuemin": d.range.from,
              "aria-valuemax": d.range.to,
              "aria-valuenow": e(Ue)(e(ke) ?? d.range.to, d.range),
              "aria-valuetext": e(be),
              "data-testid": "series-chart-plot",
              onPointerdown: s[1] || (s[1] = //@ts-ignore
              (...t) => e(Z) && e(Z)(...t)),
              onPointermove: s[2] || (s[2] = //@ts-ignore
              (...t) => e(ee) && e(ee)(...t)),
              onPointerup: s[3] || (s[3] = //@ts-ignore
              (...t) => e(te) && e(te)(...t)),
              onPointercancel: s[4] || (s[4] = //@ts-ignore
              (...t) => e(oe) && e(oe)(...t)),
              onPointerenter: s[5] || (s[5] = //@ts-ignore
              (...t) => e(se) && e(se)(...t)),
              onPointerleave: s[6] || (s[6] = (t) => J.value = !1),
              onFocus: s[7] || (s[7] = //@ts-ignore
              (...t) => e(Q) && e(Q)(...t)),
              onBlur: s[8] || (s[8] = (t) => J.value = !1),
              onKeydown: s[9] || (s[9] = //@ts-ignore
              (...t) => e(ae) && e(ae)(...t))
            }, [
              l("defs", null, [
                l("clipPath", { id: e(E) }, [
                  l("rect", {
                    x: e($),
                    y: e(v) - ue,
                    width: e(ye),
                    height: e(ge) + 2 * ue
                  }, null, 8, dt)
                ], 8, it)
              ]),
              e(g) != null ? (a(), n("g", ut, [
                l("rect", {
                  x: e(g),
                  y: e(v),
                  width: Math.max(0, e(x) - e(R) - e(g)),
                  height: e(_) - e(v),
                  class: "fill-surface-muted"
                }, null, 8, mt),
                l("line", {
                  x1: e(g),
                  x2: e(g),
                  y1: e(v) - 4,
                  y2: e(_),
                  class: "stroke-ink-muted",
                  "stroke-dasharray": "4 3"
                }, null, 8, ct),
                l("text", {
                  x: e(g) + 4,
                  y: e(v) - 6,
                  class: "fill-ink text-2xs font-semibold"
                }, c(r("now")), 9, ht)
              ])) : C("", !0),
              w(tt, {
                axes: e(fe),
                width: e(x),
                top: e(v),
                ml: e($),
                mr: e(R)
              }, null, 8, ["axes", "width", "top", "ml", "mr"]),
              l("g", {
                "clip-path": `url(#${e(E)})`
              }, [
                (a(!0), n(p, null, T(K.value, (t) => (a(), n("path", {
                  key: t.key,
                  d: t.d,
                  fill: "none",
                  class: P([t.style.stroke, { "opacity-15": h.value != null && t.key !== h.value }]),
                  "stroke-dasharray": t.style.dash,
                  "stroke-width": t.key === h.value ? 2.5 : 1.5,
                  "stroke-linejoin": "round",
                  "stroke-linecap": "round",
                  "data-testid": "series-chart-line"
                }, null, 10, yt))), 128)),
                (a(!0), n(p, null, T(K.value, (t) => (a(), n("g", {
                  key: `dots-${t.key}`,
                  class: P([[t.style.stroke, { "opacity-15": h.value != null && t.key !== h.value }], "fill-surface"]),
                  "stroke-width": "1.25",
                  "data-testid": "series-chart-dots"
                }, [
                  (a(!0), n(p, null, T(t.dots, (re, De) => (a(), n("circle", {
                    key: De,
                    cx: re.x,
                    cy: re.y,
                    r: "2.25"
                  }, null, 8, gt))), 128))
                ], 2))), 128))
              ], 8, vt),
              w(qe, {
                lanes: e(xe),
                ml: e($)
              }, null, 8, ["lanes", "ml"]),
              w(Ze, {
                ticks: e(we),
                x: e(pe),
                "axis-y": e(_),
                width: e(x),
                ml: e($),
                mr: e(R)
              }, null, 8, ["ticks", "x", "axis-y", "width", "ml", "mr"]),
              e(M) != null ? (a(), n("g", pt, [
                l("line", {
                  x1: e(M),
                  x2: e(M),
                  y1: e(v),
                  y2: e(_),
                  class: "stroke-ink",
                  "stroke-dasharray": "3 3"
                }, null, 8, ft),
                l("g", {
                  "clip-path": `url(#${e(E)})`
                }, [
                  (a(!0), n(p, null, T(e(X), (t) => (a(), ie(Oe, {
                    key: t.key,
                    shape: t.style.marker,
                    x: t.x,
                    y: t.y,
                    class: P([t.style.fill, "stroke-surface"]),
                    "stroke-width": "1.5"
                  }, null, 8, ["shape", "x", "y", "class"]))), 128))
                ], 8, xt)
              ])) : C("", !0)
            ], 42, nt)),
            e(O) != null ? (a(), ie(et, {
              key: 0,
              style: Ve(e(O)),
              entries: N.value,
              readings: e(j),
              time: e(U),
              side: e(Le),
              more: le.value,
              "with-detail": V("tooltipWithDetail"),
              "with-value": V("tooltipValue")
            }, null, 8, ["style", "entries", "readings", "time", "side", "more", "with-detail", "with-value"])) : C("", !0)
          ], 512),
          l("p", wt, c(e(Te)), 1),
          l("p", kt, c(e(_e)), 1),
          e(q) ? (a(), n("p", bt, c(m.value.t("hiddenUnits", { series: e(q) })), 1)) : C("", !0),
          w(Qe, {
            caption: e($e),
            rows: e(Se),
            headers: Re.value
          }, null, 8, ["caption", "rows", "headers"])
        ], 64))
      ], 64))
    ], 8, st));
  }
});
export {
  Ht as default
};
