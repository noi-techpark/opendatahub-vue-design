import { defineComponent as Be, computed as m, useId as Ee, ref as M, openBlock as l, createElementBlock as d, renderSlot as S, createElementVNode as a, toDisplayString as c, Fragment as $, createVNode as w, unref as e, normalizeClass as N, createCommentVNode as P, renderList as ae, createBlock as ne, normalizeStyle as Le } from "vue";
import { focusRing as De } from "../../../utils/classes.js";
import { useChartGestures as Me } from "./composables/useChartGestures.js";
import { useChartLayout as Ne } from "./composables/useChartLayout.js";
import { useChartReadout as Ve } from "./composables/useChartReadout.js";
import { useChartSeries as le } from "./composables/useChartSeries.js";
import { useChartSummary as We } from "./composables/useChartSummary.js";
import { useElementWidth as ze } from "./composables/useElementWidth.js";
import { clampTime as Ae } from "./model/cursor.js";
import { nearestEntries as Fe } from "./model/entries.js";
import { legendText as Ie } from "./model/labels.js";
import { createChartText as He } from "./model/text.js";
import Ge from "./parts/ChartBandLanes.vue.js";
import Ke from "./parts/ChartLegend.vue.js";
import Ue from "./parts/ChartMarker.vue.js";
import Xe from "./parts/ChartSummaryTable.vue.js";
import Ye from "./parts/ChartTimeAxis.vue.js";
import je from "./parts/ChartTooltip.vue.js";
import qe from "./parts/ChartYAxes.vue.js";
const Je = ["aria-busy", "data-state"], Oe = {
  role: "alert",
  class: "rounded-inner bg-danger-soft px-3 py-2 text-body-sm text-danger"
}, Qe = { class: "text-body-sm text-ink-muted" }, Ze = {
  role: "status",
  class: "animate-pulse py-8 text-center text-body-sm text-ink-muted motion-reduce:animate-none"
}, et = { class: "py-8 text-center text-body-sm text-ink-muted" }, tt = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], ot = ["id"], st = ["x", "y", "width", "height"], at = {
  key: 0,
  "data-testid": "series-chart-now"
}, nt = ["x", "y", "width", "height"], lt = ["x1", "x2", "y1", "y2"], rt = ["x", "y"], it = ["clip-path"], dt = ["d", "stroke-dasharray", "stroke-width"], ut = {
  key: 1,
  "data-testid": "series-chart-cursor"
}, mt = ["x1", "x2", "y1", "y2"], ct = ["clip-path"], ht = {
  class: "sr-only",
  "aria-live": "polite",
  "data-testid": "series-chart-live"
}, vt = {
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-count"
}, yt = {
  key: 0,
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-hidden"
}, Nt = /* @__PURE__ */ Be({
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
  setup(r) {
    const i = r, u = m(() => He({ labels: i.labels, locale: i.locale, formatDateTime: i.formatDateTime })), n = (s) => u.value.t(s), V = (s) => u.value.raw(s), C = Ee(), W = M(), re = ze(W), z = m(() => i.series.map((s, t) => ({ ...s, styleIndex: s.styleIndex ?? t }))), v = M(/* @__PURE__ */ new Set()), p = M(), ie = (s) => {
      const t = new Set(v.value);
      t.delete(s) || t.add(s), v.value = t;
    }, de = () => {
      v.value = /* @__PURE__ */ new Set();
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
    }), ue = A(() => z.value), T = A(() => z.value.filter((s) => !v.value.has(s.key))), F = le(ue), f = le(T), y = m(() => f.state.value === "no-series" ? F.state.value : f.state.value), k = Ne(T, f, re, u), { width: x, height: I, top: h, axisY: b, ml: _, mr: R, plotW: me, plotH: ce, x: he, axes: ve, lanes: ye, lines: B, ticks: ge, nowX: g } = k, pe = m(() => {
      const s = p.value;
      return s == null ? B.value : [...B.value.filter((t) => t.key !== s), ...B.value.filter((t) => t.key === s)];
    }), H = Ve(f, k, u), { cursor: fe, cursorX: E, cursorTime: G, cursorMarks: K, legendEntries: U, readings: X, valueText: xe } = H, { hiddenNames: Y, countText: we, summaryCaption: ke, summaryRows: be } = We(T, f, k, u), {
      hoverable: _e,
      pointing: j,
      touched: Se,
      liveReading: $e,
      pointerY: Pe,
      tooltip: q,
      tooltipSide: Ce,
      showTooltip: J,
      onPointerDown: O,
      onPointerMove: Q,
      onPointerUp: Z,
      onPointerEnter: ee,
      endGesture: te,
      onKeyDown: oe
    } = Me(i, k, H), L = m(
      () => F.drawnEntries.value.map((s) => ({
        key: s.series.key,
        kind: s.series.kind,
        style: s.style,
        text: Ie(s.series, (t, o) => u.value.t(t, o))
      }))
    ), Te = m(() => ({
      legend: n("legendLabel"),
      filter: n("legendFilter"),
      none: n("legendNone"),
      shown: u.value.t("legendShown", {
        shown: String(L.value.length - v.value.size),
        count: String(L.value.length)
      }),
      showAll: n("legendShowAll")
    })), D = m(() => Fe(U.value, K.value, Pe.value)), se = m(() => {
      const s = U.value.length - D.value.length;
      return s > 0 ? u.value.t("tooltipMore", { count: String(s) }) : void 0;
    }), Re = m(() => ({
      series: n("tableSeries"),
      count: n("tableCount"),
      range: n("tableRange"),
      latest: n("tableLatest")
    }));
    return (s, t) => (l(), d("div", {
      class: "flex min-w-0 flex-col gap-2",
      "aria-busy": r.loading,
      "data-testid": "series-chart",
      "data-state": y.value
    }, [
      y.value === "error" ? S(s.$slots, "error", {
        message: r.error ?? ""
      }, () => [
        a("p", Oe, c(r.error), 1)
      ], void 0, 0) : y.value === "no-series" ? S(s.$slots, "no-series", {}, () => [
        a("p", Qe, c(n("noSeries")), 1)
      ], void 0, 1) : (l(), d($, { key: 2 }, [
        w(Ke, {
          entries: L.value,
          hidden: v.value,
          readout: y.value === "ready" && (r.valueRow || !e(_e) || e(Se)),
          "readout-entries": D.value,
          more: se.value,
          readings: e(X),
          time: e(G),
          hint: n("hint"),
          labels: Te.value,
          onToggle: ie,
          onHighlight: t[0] || (t[0] = (o) => p.value = o),
          onShowAll: de
        }, null, 8, ["entries", "hidden", "readout", "readout-entries", "more", "readings", "time", "hint", "labels"]),
        y.value === "loading" ? S(s.$slots, "loading", {}, () => [
          a("p", Ze, c(n("loading")), 1)
        ], void 0, 0) : y.value === "empty" ? S(s.$slots, "empty", {}, () => [
          a("p", et, c(n("noValues")), 1)
        ], void 0, 1) : (l(), d($, { key: 2 }, [
          a("div", {
            ref_key: "host",
            ref: W,
            class: "relative w-full"
          }, [
            (l(), d("svg", {
              width: e(x),
              height: e(I),
              viewBox: `0 0 ${e(x)} ${e(I)}`,
              class: N(["block touch-pan-y select-none rounded-inner outline-none", [{ "opacity-60": r.loading }, e(De)]]),
              role: "slider",
              tabindex: "0",
              "aria-orientation": "horizontal",
              "aria-label": n("cursorLabel"),
              "aria-valuemin": r.range.from,
              "aria-valuemax": r.range.to,
              "aria-valuenow": e(Ae)(e(fe) ?? r.range.to, r.range),
              "aria-valuetext": e(xe),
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
                    x: e(_),
                    y: e(h),
                    width: e(me),
                    height: e(ce)
                  }, null, 8, st)
                ], 8, ot)
              ]),
              e(g) != null ? (l(), d("g", at, [
                a("rect", {
                  x: e(g),
                  y: e(h),
                  width: Math.max(0, e(x) - e(R) - e(g)),
                  height: e(b) - e(h),
                  class: "fill-surface-muted"
                }, null, 8, nt),
                a("line", {
                  x1: e(g),
                  x2: e(g),
                  y1: e(h) - 4,
                  y2: e(b),
                  class: "stroke-ink-muted",
                  "stroke-dasharray": "4 3"
                }, null, 8, lt),
                a("text", {
                  x: e(g) + 4,
                  y: e(h) - 6,
                  class: "fill-ink text-2xs font-semibold"
                }, c(n("now")), 9, rt)
              ])) : P("", !0),
              w(qe, {
                axes: e(ve),
                width: e(x),
                top: e(h),
                ml: e(_),
                mr: e(R)
              }, null, 8, ["axes", "width", "top", "ml", "mr"]),
              a("g", {
                "clip-path": `url(#${e(C)})`
              }, [
                (l(!0), d($, null, ae(pe.value, (o) => (l(), d("path", {
                  key: o.key,
                  d: o.d,
                  fill: "none",
                  class: N([o.style.stroke, { "opacity-15": p.value != null && o.key !== p.value }]),
                  "stroke-dasharray": o.style.dash,
                  "stroke-width": o.key === p.value ? 2.5 : 1.5,
                  "stroke-linejoin": "round",
                  "stroke-linecap": "round",
                  "data-testid": "series-chart-line"
                }, null, 10, dt))), 128))
              ], 8, it),
              w(Ge, {
                lanes: e(ye),
                ml: e(_)
              }, null, 8, ["lanes", "ml"]),
              w(Ye, {
                ticks: e(ge),
                x: e(he),
                "axis-y": e(b),
                width: e(x),
                ml: e(_),
                mr: e(R)
              }, null, 8, ["ticks", "x", "axis-y", "width", "ml", "mr"]),
              e(E) != null ? (l(), d("g", ut, [
                a("line", {
                  x1: e(E),
                  x2: e(E),
                  y1: e(h),
                  y2: e(b),
                  class: "stroke-ink",
                  "stroke-dasharray": "3 3"
                }, null, 8, mt),
                a("g", {
                  "clip-path": `url(#${e(C)})`
                }, [
                  (l(!0), d($, null, ae(e(K), (o) => (l(), ne(Ue, {
                    key: o.key,
                    shape: o.style.marker,
                    x: o.x,
                    y: o.y,
                    class: N([o.style.fill, "stroke-surface"]),
                    "stroke-width": "1.5"
                  }, null, 8, ["shape", "x", "y", "class"]))), 128))
                ], 8, ct)
              ])) : P("", !0)
            ], 42, tt)),
            e(q) != null ? (l(), ne(je, {
              key: 0,
              style: Le(e(q)),
              entries: D.value,
              readings: e(X),
              time: e(G),
              side: e(Ce),
              more: se.value,
              "with-detail": V("tooltipWithDetail"),
              "with-value": V("tooltipValue")
            }, null, 8, ["style", "entries", "readings", "time", "side", "more", "with-detail", "with-value"])) : P("", !0)
          ], 512),
          a("p", ht, c(e($e)), 1),
          a("p", vt, c(e(we)), 1),
          e(Y) ? (l(), d("p", yt, c(u.value.t("hiddenUnits", { series: e(Y) })), 1)) : P("", !0),
          w(Xe, {
            caption: e(ke),
            rows: e(be),
            headers: Re.value
          }, null, 8, ["caption", "rows", "headers"])
        ], 64))
      ], 64))
    ], 8, Je));
  }
});
export {
  Nt as default
};
