import { defineComponent as Ee, computed as d, useId as Le, ref as ae, useModel as Me, openBlock as l, createElementBlock as u, renderSlot as _, createElementVNode as a, toDisplayString as h, Fragment as $, createVNode as x, unref as e, normalizeClass as N, createCommentVNode as P, renderList as ne, createBlock as le, normalizeStyle as De, mergeModels as Ne } from "vue";
import { focusRing as Ve } from "../../../utils/classes.js";
import { useChartGestures as We } from "./composables/useChartGestures.js";
import { useChartLayout as ze } from "./composables/useChartLayout.js";
import { useChartReadout as Ae } from "./composables/useChartReadout.js";
import { useChartSeries as re } from "./composables/useChartSeries.js";
import { useChartSummary as Fe } from "./composables/useChartSummary.js";
import { useElementWidth as Ie } from "./composables/useElementWidth.js";
import { clampTime as He } from "./model/cursor.js";
import { nearestEntries as Ke } from "./model/entries.js";
import { legendText as Ge } from "./model/labels.js";
import { createChartText as Ue } from "./model/text.js";
import Xe from "./parts/ChartBandLanes.vue.js";
import Ye from "./parts/ChartLegend.vue.js";
import je from "./parts/ChartMarker.vue.js";
import qe from "./parts/ChartSummaryTable.vue.js";
import Je from "./parts/ChartTimeAxis.vue.js";
import Oe from "./parts/ChartTooltip.vue.js";
import Qe from "./parts/ChartYAxes.vue.js";
const Ze = ["aria-busy", "data-state"], et = {
  role: "alert",
  class: "rounded-inner bg-danger-soft px-3 py-2 text-body-sm text-danger"
}, tt = { class: "text-body-sm text-ink-muted" }, ot = {
  role: "status",
  class: "animate-pulse py-8 text-center text-body-sm text-ink-muted motion-reduce:animate-none"
}, st = { class: "py-8 text-center text-body-sm text-ink-muted" }, at = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], nt = ["id"], lt = ["x", "y", "width", "height"], rt = {
  key: 0,
  "data-testid": "series-chart-now"
}, it = ["x", "y", "width", "height"], dt = ["x1", "x2", "y1", "y2"], ut = ["x", "y"], mt = ["clip-path"], ht = ["d", "stroke-dasharray", "stroke-width"], ct = {
  key: 1,
  "data-testid": "series-chart-cursor"
}, vt = ["x1", "x2", "y1", "y2"], yt = ["clip-path"], gt = {
  class: "sr-only",
  "aria-live": "polite",
  "data-testid": "series-chart-live"
}, pt = {
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-count"
}, ft = {
  key: 0,
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-hidden"
}, zt = /* @__PURE__ */ Ee({
  __name: "SeriesChart",
  props: /* @__PURE__ */ Ne({
    series: {},
    range: {},
    now: { default: void 0 },
    loading: { type: Boolean, default: !1 },
    error: { default: void 0 },
    valueRow: { type: Boolean, default: !1 },
    labels: { default: () => ({}) },
    locale: { default: void 0 },
    formatDateTime: { type: Function, default: void 0 }
  }, {
    hidden: { default: () => [] },
    hiddenModifiers: {}
  }),
  emits: ["update:hidden"],
  setup(r) {
    const i = r, m = d(() => Ue({ labels: i.labels, locale: i.locale, formatDateTime: i.formatDateTime })), n = (s) => m.value.t(s), V = (s) => m.value.raw(s), C = Le(), W = ae(), ie = Ie(W), z = d(() => i.series.map((s, t) => ({ ...s, styleIndex: s.styleIndex ?? t }))), w = Me(r, "hidden"), T = d(() => {
      const s = new Set(i.series.map((t) => t.key));
      return new Set(w.value.filter((t) => s.has(t)));
    }), g = ae(), de = (s) => {
      const t = w.value;
      w.value = t.includes(s) ? t.filter((o) => o !== s) : [...t, s];
    }, ue = () => {
      w.value = [];
    }, A = (s) => ({
      get series() {
        return s();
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
      }
    }), me = A(() => z.value), R = A(() => z.value.filter((s) => !T.value.has(s.key))), F = re(me), p = re(R), v = d(() => p.state.value === "no-series" ? F.state.value : p.state.value), k = ze(R, p, ie, m), { width: f, height: I, top: c, axisY: b, ml: S, mr: B, plotW: he, plotH: ce, x: ve, axes: ye, lanes: ge, lines: E, ticks: pe, nowX: y } = k, fe = d(() => {
      const s = g.value;
      return s == null ? E.value : [...E.value.filter((t) => t.key !== s), ...E.value.filter((t) => t.key === s)];
    }), H = Ae(p, k, m), { cursor: xe, cursorX: L, cursorTime: K, cursorMarks: G, legendEntries: U, readings: X, valueText: we } = H, { hiddenNames: Y, countText: ke, summaryCaption: be, summaryRows: Se } = Fe(R, p, k, m), {
      hoverable: _e,
      pointing: j,
      touched: $e,
      liveReading: Pe,
      pointerY: Ce,
      tooltip: q,
      tooltipSide: Te,
      showTooltip: J,
      onPointerDown: O,
      onPointerMove: Q,
      onPointerUp: Z,
      onPointerEnter: ee,
      endGesture: te,
      onKeyDown: oe
    } = We(i, k, H), M = d(
      () => F.drawnEntries.value.map((s) => ({
        key: s.series.key,
        kind: s.series.kind,
        style: s.style,
        text: Ge(s.series, (t, o) => m.value.t(t, o))
      }))
    ), Re = d(() => ({
      legend: n("legendLabel"),
      filter: n("legendFilter"),
      none: n("legendNone"),
      shown: m.value.t("legendShown", {
        shown: String(M.value.length - T.value.size),
        count: String(M.value.length)
      }),
      showAll: n("legendShowAll")
    })), D = d(() => Ke(U.value, G.value, Ce.value)), se = d(() => {
      const s = U.value.length - D.value.length;
      return s > 0 ? m.value.t("tooltipMore", { count: String(s) }) : void 0;
    }), Be = d(() => ({
      series: n("tableSeries"),
      count: n("tableCount"),
      range: n("tableRange"),
      latest: n("tableLatest")
    }));
    return (s, t) => (l(), u("div", {
      class: "flex min-w-0 flex-col gap-2",
      "aria-busy": r.loading,
      "data-testid": "series-chart",
      "data-state": v.value
    }, [
      v.value === "error" ? _(s.$slots, "error", {
        message: r.error ?? ""
      }, () => [
        a("p", et, h(r.error), 1)
      ], void 0, 0) : v.value === "no-series" ? _(s.$slots, "no-series", {}, () => [
        a("p", tt, h(n("noSeries")), 1)
      ], void 0, 1) : (l(), u($, { key: 2 }, [
        x(Ye, {
          entries: M.value,
          hidden: T.value,
          readout: v.value === "ready" && (r.valueRow || !e(_e) || e($e)),
          "readout-entries": D.value,
          more: se.value,
          readings: e(X),
          time: e(K),
          hint: n("hint"),
          labels: Re.value,
          onToggle: de,
          onHighlight: t[0] || (t[0] = (o) => g.value = o),
          onShowAll: ue
        }, null, 8, ["entries", "hidden", "readout", "readout-entries", "more", "readings", "time", "hint", "labels"]),
        v.value === "loading" ? _(s.$slots, "loading", {}, () => [
          a("p", ot, h(n("loading")), 1)
        ], void 0, 0) : v.value === "empty" ? _(s.$slots, "empty", {}, () => [
          a("p", st, h(n("noValues")), 1)
        ], void 0, 1) : (l(), u($, { key: 2 }, [
          a("div", {
            ref_key: "host",
            ref: W,
            class: "relative w-full"
          }, [
            (l(), u("svg", {
              width: e(f),
              height: e(I),
              viewBox: `0 0 ${e(f)} ${e(I)}`,
              class: N(["block touch-pan-y select-none rounded-inner outline-none", [{ "opacity-60": r.loading }, e(Ve)]]),
              role: "slider",
              tabindex: "0",
              "aria-orientation": "horizontal",
              "aria-label": n("cursorLabel"),
              "aria-valuemin": r.range.from,
              "aria-valuemax": r.range.to,
              "aria-valuenow": e(He)(e(xe) ?? r.range.to, r.range),
              "aria-valuetext": e(we),
              "data-testid": "series-chart-plot",
              onPointerdown: t[1] || (t[1] = //@ts-ignore
              (...o) => e(O) && e(O)(...o)),
              onPointermove: t[2] || (t[2] = //@ts-ignore
              (...o) => e(Q) && e(Q)(...o)),
              onPointerup: t[3] || (t[3] = //@ts-ignore
              (...o) => e(Z) && e(Z)(...o)),
              onPointercancel: t[4] || (t[4] = //@ts-ignore
              (...o) => e(te) && e(te)(...o)),
              onPointerenter: t[5] || (t[5] = //@ts-ignore
              (...o) => e(ee) && e(ee)(...o)),
              onPointerleave: t[6] || (t[6] = (o) => j.value = !1),
              onFocus: t[7] || (t[7] = //@ts-ignore
              (...o) => e(J) && e(J)(...o)),
              onBlur: t[8] || (t[8] = (o) => j.value = !1),
              onKeydown: t[9] || (t[9] = //@ts-ignore
              (...o) => e(oe) && e(oe)(...o))
            }, [
              a("defs", null, [
                a("clipPath", { id: e(C) }, [
                  a("rect", {
                    x: e(S),
                    y: e(c),
                    width: e(he),
                    height: e(ce)
                  }, null, 8, lt)
                ], 8, nt)
              ]),
              e(y) != null ? (l(), u("g", rt, [
                a("rect", {
                  x: e(y),
                  y: e(c),
                  width: Math.max(0, e(f) - e(B) - e(y)),
                  height: e(b) - e(c),
                  class: "fill-surface-muted"
                }, null, 8, it),
                a("line", {
                  x1: e(y),
                  x2: e(y),
                  y1: e(c) - 4,
                  y2: e(b),
                  class: "stroke-ink-muted",
                  "stroke-dasharray": "4 3"
                }, null, 8, dt),
                a("text", {
                  x: e(y) + 4,
                  y: e(c) - 6,
                  class: "fill-ink text-2xs font-semibold"
                }, h(n("now")), 9, ut)
              ])) : P("", !0),
              x(Qe, {
                axes: e(ye),
                width: e(f),
                top: e(c),
                ml: e(S),
                mr: e(B)
              }, null, 8, ["axes", "width", "top", "ml", "mr"]),
              a("g", {
                "clip-path": `url(#${e(C)})`
              }, [
                (l(!0), u($, null, ne(fe.value, (o) => (l(), u("path", {
                  key: o.key,
                  d: o.d,
                  fill: "none",
                  class: N([o.style.stroke, { "opacity-15": g.value != null && o.key !== g.value }]),
                  "stroke-dasharray": o.style.dash,
                  "stroke-width": o.key === g.value ? 2.5 : 1.5,
                  "stroke-linejoin": "round",
                  "stroke-linecap": "round",
                  "data-testid": "series-chart-line"
                }, null, 10, ht))), 128))
              ], 8, mt),
              x(Xe, {
                lanes: e(ge),
                ml: e(S)
              }, null, 8, ["lanes", "ml"]),
              x(Je, {
                ticks: e(pe),
                x: e(ve),
                "axis-y": e(b),
                width: e(f),
                ml: e(S),
                mr: e(B)
              }, null, 8, ["ticks", "x", "axis-y", "width", "ml", "mr"]),
              e(L) != null ? (l(), u("g", ct, [
                a("line", {
                  x1: e(L),
                  x2: e(L),
                  y1: e(c),
                  y2: e(b),
                  class: "stroke-ink",
                  "stroke-dasharray": "3 3"
                }, null, 8, vt),
                a("g", {
                  "clip-path": `url(#${e(C)})`
                }, [
                  (l(!0), u($, null, ne(e(G), (o) => (l(), le(je, {
                    key: o.key,
                    shape: o.style.marker,
                    x: o.x,
                    y: o.y,
                    class: N([o.style.fill, "stroke-surface"]),
                    "stroke-width": "1.5"
                  }, null, 8, ["shape", "x", "y", "class"]))), 128))
                ], 8, yt)
              ])) : P("", !0)
            ], 42, at)),
            e(q) != null ? (l(), le(Oe, {
              key: 0,
              style: De(e(q)),
              entries: D.value,
              readings: e(X),
              time: e(K),
              side: e(Te),
              more: se.value,
              "with-detail": V("tooltipWithDetail"),
              "with-value": V("tooltipValue")
            }, null, 8, ["style", "entries", "readings", "time", "side", "more", "with-detail", "with-value"])) : P("", !0)
          ], 512),
          a("p", gt, h(e(Pe)), 1),
          a("p", pt, h(e(ke)), 1),
          e(Y) ? (l(), u("p", ft, h(m.value.t("hiddenUnits", { series: e(Y) })), 1)) : P("", !0),
          x(qe, {
            caption: e(be),
            rows: e(Se),
            headers: Be.value
          }, null, 8, ["caption", "rows", "headers"])
        ], 64))
      ], 64))
    ], 8, Ze));
  }
});
export {
  zt as default
};
