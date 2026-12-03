import { defineComponent as We, computed as u, useId as Ae, ref as P, useModel as Fe, watch as He, openBlock as a, createElementBlock as i, normalizeClass as g, renderSlot as _, createElementVNode as d, toDisplayString as c, Fragment as p, createVNode as k, unref as e, createCommentVNode as b, renderList as L, createBlock as me, normalizeStyle as Ke, mergeModels as Ge } from "vue";
import { focusRing as Ue } from "../../../utils/classes.js";
import { useElementSize as ce } from "../../../utils/useElementSize.js";
import { useChartGestures as Xe } from "./composables/useChartGestures.js";
import { useChartLayout as Ye } from "./composables/useChartLayout.js";
import { useChartReadout as je } from "./composables/useChartReadout.js";
import { useChartSeries as he } from "./composables/useChartSeries.js";
import { useChartSummary as qe } from "./composables/useChartSummary.js";
import { clampTime as Je } from "./model/cursor.js";
import { legendIsWide as Oe, nearestEntries as Qe } from "./model/entries.js";
import { legendValues as Ze } from "./model/labels.js";
import { seriesNames as et } from "./model/names.js";
import { createChartText as tt } from "./model/text.js";
import ot from "./parts/ChartBandLanes.vue.js";
import st from "./parts/ChartLegend.vue.js";
import lt from "./parts/ChartMarker.vue.js";
import at from "./parts/ChartSummaryTable.vue.js";
import nt from "./parts/ChartTimeAxis.vue.js";
import rt from "./parts/ChartTooltip.vue.js";
import it from "./parts/ChartYAxes.vue.js";
const dt = ["aria-busy", "data-state"], ut = {
  role: "alert",
  class: "rounded-inner bg-danger-soft px-3 py-2 text-body-sm text-danger"
}, mt = { class: "text-body-sm text-ink-muted" }, ct = {
  role: "status",
  class: "animate-pulse py-8 text-center text-body-sm text-ink-muted motion-reduce:animate-none"
}, ht = { class: "py-8 text-center text-body-sm text-ink-muted" }, vt = ["width", "height", "viewBox", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"], yt = ["id"], ft = ["x", "y", "width", "height"], gt = {
  key: 0,
  "data-testid": "series-chart-now"
}, pt = ["x", "y", "width", "height"], xt = ["x1", "x2", "y1", "y2"], wt = ["x", "y"], kt = ["clip-path"], bt = ["d", "stroke-dasharray", "stroke-width"], St = ["cx", "cy"], $t = {
  key: 1,
  "data-testid": "series-chart-cursor"
}, Ct = ["x1", "x2", "y1", "y2"], Bt = ["clip-path"], Pt = {
  class: "sr-only",
  "aria-live": "polite",
  "data-testid": "series-chart-live"
}, _t = {
  key: 0,
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-count"
}, Lt = {
  key: 1,
  class: "text-caption text-ink-muted",
  "data-testid": "series-chart-hidden"
}, ve = 4, Jt = /* @__PURE__ */ We({
  __name: "SeriesChart",
  props: /* @__PURE__ */ Ge({
    series: {},
    range: {},
    now: { default: void 0 },
    loading: { type: Boolean, default: !1 },
    error: { default: void 0 },
    gaps: { default: "break" },
    dots: { type: Boolean, default: void 0 },
    fill: { type: Boolean, default: !1 },
    distinctLegend: { type: Boolean, default: !1 },
    legendValues: { type: Boolean, default: !1 },
    showCount: { type: Boolean, default: !0 },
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
    const l = r, m = u(() => tt({ labels: l.labels, locale: l.locale, formatDateTime: l.formatDateTime })), n = (o, s) => m.value.t(o, s), F = (o) => m.value.raw(o), E = Ae(), H = P(), K = P(), ye = ce(H), fe = ce(K), T = u(() => l.series.map((o, s) => ({ ...o, styleIndex: o.styleIndex ?? s }))), S = Fe(r, "hidden"), R = u(() => {
      const o = new Set(l.series.map((s) => s.key));
      return new Set(S.value.filter((s) => o.has(s)));
    }), h = P(), ge = (o) => {
      const s = S.value;
      S.value = s.includes(o) ? s.filter((t) => t !== o) : [...s, o];
    }, pe = () => {
      S.value = [];
    }, G = (o) => ({
      get series() {
        return o();
      },
      get range() {
        return l.range;
      },
      get now() {
        return l.now;
      },
      get loading() {
        return l.loading;
      },
      get error() {
        return l.error;
      },
      get valueRow() {
        return l.valueRow;
      },
      get gaps() {
        return l.gaps;
      },
      get dots() {
        return l.dots;
      },
      get fill() {
        return l.fill;
      }
    }), xe = G(() => T.value), D = G(() => T.value.filter((o) => !R.value.has(o.key))), U = he(xe), x = he(D), y = u(() => x.state.value === "no-series" ? U.state.value : x.state.value), $ = Ye(D, x, fe, m), { width: w, height: X, top: v, axisY: C, ml: B, mr: M, plotW: we, plotH: ke, x: be, axes: Se, lanes: $e, lines: V, ticks: Ce, nowX: f } = $, Y = u(() => {
      const o = h.value;
      return o == null ? V.value : [...V.value.filter((s) => s.key !== o), ...V.value.filter((s) => s.key === o)];
    }), z = u(() => et(T.value, n, { distinct: l.distinctLegend })), j = je(x, $, m, z), { cursor: Be, cursorX: I, cursorTime: q, cursorMarks: J, legendEntries: O, readings: Q, valueText: Pe } = j, { hiddenNames: Z, countText: _e, summaryCaption: Le, summaryRows: Ee } = qe(D, x, $, m, z), {
      hoverable: Te,
      pointing: ee,
      touched: Re,
      liveReading: De,
      pointerY: Me,
      tooltip: te,
      tooltipSide: Ve,
      showTooltip: oe,
      onPointerDown: se,
      onPointerMove: le,
      onPointerUp: ae,
      onPointerEnter: ne,
      endGesture: re,
      onKeyDown: ie
    } = Xe(l, $, j), N = u(
      () => U.drawnEntries.value.map((o) => ({
        key: o.series.key,
        kind: o.series.kind,
        style: o.style,
        text: z.value.texts.get(o.series.key),
        values: l.legendValues ? Ze(o.series, l.range, m.value.locale, n) : void 0
      }))
    ), W = P(!1);
    He(() => ye.width.value, (o) => W.value = Oe(o, W.value), { immediate: !0 });
    const ze = u(() => ({
      legend: n("legendLabel"),
      filter: n("legendFilter"),
      none: n("legendNone"),
      shown: m.value.t("legendShown", {
        shown: String(N.value.length - R.value.size),
        count: String(N.value.length)
      }),
      showAll: n("legendShowAll")
    })), A = u(() => Qe(O.value, J.value, Me.value)), de = u(() => {
      const o = O.value.length - A.value.length;
      return o > 0 ? m.value.t("tooltipMore", { count: String(o) }) : void 0;
    }), Ie = u(() => ({
      series: n("tableSeries"),
      count: n("tableCount"),
      range: n("tableRange"),
      latest: n("tableLatest")
    }));
    return (o, s) => (a(), i("div", {
      ref_key: "root",
      ref: H,
      class: g(["flex min-w-0 flex-col gap-2", { "h-full min-h-0": r.fill }]),
      "aria-busy": r.loading,
      "data-testid": "series-chart",
      "data-state": y.value
    }, [
      y.value === "error" ? _(o.$slots, "error", {
        message: r.error ?? ""
      }, () => [
        d("p", ut, c(r.error), 1)
      ], void 0, 0) : y.value === "no-series" ? _(o.$slots, "no-series", {}, () => [
        d("p", mt, c(n("noSeries")), 1)
      ], void 0, 1) : (a(), i(p, { key: 2 }, [
        k(st, {
          entries: N.value,
          hidden: R.value,
          readout: y.value === "ready" && (r.valueRow || !e(Te) || e(Re)),
          "readout-entries": A.value,
          more: de.value,
          readings: e(Q),
          time: e(q),
          hint: n("hint"),
          wide: W.value,
          fill: r.fill,
          labels: ze.value,
          onToggle: ge,
          onHighlight: s[0] || (s[0] = (t) => h.value = t),
          onShowAll: pe
        }, null, 8, ["entries", "hidden", "readout", "readout-entries", "more", "readings", "time", "hint", "wide", "fill", "labels"]),
        y.value === "loading" ? _(o.$slots, "loading", {}, () => [
          d("p", ct, c(n("loading")), 1)
        ], void 0, 0) : y.value === "empty" ? _(o.$slots, "empty", {}, () => [
          d("p", ht, c(n("noValues")), 1)
        ], void 0, 1) : (a(), i(p, { key: 2 }, [
          d("div", {
            ref_key: "host",
            ref: K,
            class: g(["relative w-full", { "min-h-0 flex-1": r.fill }])
          }, [
            (a(), i("svg", {
              width: e(w),
              height: e(X),
              viewBox: `0 0 ${e(w)} ${e(X)}`,
              class: g(["block touch-pan-y select-none rounded-inner outline-none", [{ "opacity-60": r.loading }, e(Ue)]]),
              role: "slider",
              tabindex: "0",
              "aria-orientation": "horizontal",
              "aria-label": n("cursorLabel"),
              "aria-valuemin": r.range.from,
              "aria-valuemax": r.range.to,
              "aria-valuenow": e(Je)(e(Be) ?? r.range.to, r.range),
              "aria-valuetext": e(Pe),
              "data-testid": "series-chart-plot",
              onPointerdown: s[1] || (s[1] = //@ts-ignore
              (...t) => e(se) && e(se)(...t)),
              onPointermove: s[2] || (s[2] = //@ts-ignore
              (...t) => e(le) && e(le)(...t)),
              onPointerup: s[3] || (s[3] = //@ts-ignore
              (...t) => e(ae) && e(ae)(...t)),
              onPointercancel: s[4] || (s[4] = //@ts-ignore
              (...t) => e(re) && e(re)(...t)),
              onPointerenter: s[5] || (s[5] = //@ts-ignore
              (...t) => e(ne) && e(ne)(...t)),
              onPointerleave: s[6] || (s[6] = (t) => ee.value = !1),
              onFocus: s[7] || (s[7] = //@ts-ignore
              (...t) => e(oe) && e(oe)(...t)),
              onBlur: s[8] || (s[8] = (t) => ee.value = !1),
              onKeydown: s[9] || (s[9] = //@ts-ignore
              (...t) => e(ie) && e(ie)(...t))
            }, [
              d("defs", null, [
                d("clipPath", { id: e(E) }, [
                  d("rect", {
                    x: e(B),
                    y: e(v) - ve,
                    width: e(we),
                    height: e(ke) + 2 * ve
                  }, null, 8, ft)
                ], 8, yt)
              ]),
              e(f) != null ? (a(), i("g", gt, [
                d("rect", {
                  x: e(f),
                  y: e(v),
                  width: Math.max(0, e(w) - e(M) - e(f)),
                  height: e(C) - e(v),
                  class: "fill-surface-muted"
                }, null, 8, pt),
                d("line", {
                  x1: e(f),
                  x2: e(f),
                  y1: e(v) - 4,
                  y2: e(C),
                  class: "stroke-ink-muted",
                  "stroke-dasharray": "4 3"
                }, null, 8, xt),
                d("text", {
                  x: e(f) + 4,
                  y: e(v) - 6,
                  class: "fill-ink text-2xs font-semibold"
                }, c(n("now")), 9, wt)
              ])) : b("", !0),
              k(it, {
                axes: e(Se),
                width: e(w),
                top: e(v),
                ml: e(B),
                mr: e(M)
              }, null, 8, ["axes", "width", "top", "ml", "mr"]),
              d("g", {
                "clip-path": `url(#${e(E)})`
              }, [
                (a(!0), i(p, null, L(Y.value, (t) => (a(), i("path", {
                  key: t.key,
                  d: t.d,
                  fill: "none",
                  class: g([t.style.stroke, { "opacity-15": h.value != null && t.key !== h.value }]),
                  "stroke-dasharray": t.style.dash,
                  "stroke-width": t.key === h.value ? 2.5 : 1.5,
                  "stroke-linejoin": "round",
                  "stroke-linecap": "round",
                  "data-testid": "series-chart-line"
                }, null, 10, bt))), 128)),
                (a(!0), i(p, null, L(Y.value, (t) => (a(), i("g", {
                  key: `dots-${t.key}`,
                  class: g([[t.style.stroke, { "opacity-15": h.value != null && t.key !== h.value }], "fill-surface"]),
                  "stroke-width": "1.25",
                  "data-testid": "series-chart-dots"
                }, [
                  (a(!0), i(p, null, L(t.dots, (ue, Ne) => (a(), i("circle", {
                    key: Ne,
                    cx: ue.x,
                    cy: ue.y,
                    r: "2.25"
                  }, null, 8, St))), 128))
                ], 2))), 128))
              ], 8, kt),
              k(ot, {
                lanes: e($e),
                ml: e(B)
              }, null, 8, ["lanes", "ml"]),
              k(nt, {
                ticks: e(Ce),
                x: e(be),
                "axis-y": e(C),
                width: e(w),
                ml: e(B),
                mr: e(M)
              }, null, 8, ["ticks", "x", "axis-y", "width", "ml", "mr"]),
              e(I) != null ? (a(), i("g", $t, [
                d("line", {
                  x1: e(I),
                  x2: e(I),
                  y1: e(v),
                  y2: e(C),
                  class: "stroke-ink",
                  "stroke-dasharray": "3 3"
                }, null, 8, Ct),
                d("g", {
                  "clip-path": `url(#${e(E)})`
                }, [
                  (a(!0), i(p, null, L(e(J), (t) => (a(), me(lt, {
                    key: t.key,
                    shape: t.style.marker,
                    x: t.x,
                    y: t.y,
                    class: g([t.style.fill, "stroke-surface"]),
                    "stroke-width": "1.5"
                  }, null, 8, ["shape", "x", "y", "class"]))), 128))
                ], 8, Bt)
              ])) : b("", !0)
            ], 42, vt)),
            e(te) != null ? (a(), me(rt, {
              key: 0,
              style: Ke(e(te)),
              entries: A.value,
              readings: e(Q),
              time: e(q),
              side: e(Ve),
              more: de.value,
              "with-detail": F("tooltipWithDetail"),
              "with-value": F("tooltipValue")
            }, null, 8, ["style", "entries", "readings", "time", "side", "more", "with-detail", "with-value"])) : b("", !0)
          ], 2),
          d("p", Pt, c(e(De)), 1),
          r.showCount ? (a(), i("p", _t, c(e(_e)), 1)) : b("", !0),
          e(Z) ? (a(), i("p", Lt, c(m.value.t("hiddenUnits", { series: e(Z) })), 1)) : b("", !0),
          k(at, {
            caption: e(Le),
            rows: e(Ee),
            headers: Ie.value
          }, null, 8, ["caption", "rows", "headers"])
        ], 64))
      ], 64))
    ], 10, dt));
  }
});
export {
  Jt as default
};
