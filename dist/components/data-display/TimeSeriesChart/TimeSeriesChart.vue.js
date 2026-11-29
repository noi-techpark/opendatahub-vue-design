import { defineComponent as fe, useModel as be, ref as k, shallowRef as ve, useId as U, reactive as he, computed as h, onMounted as pe, markRaw as ye, onBeforeUnmount as ge, watch as X, openBlock as i, createElementBlock as m, createElementVNode as u, unref as f, toDisplayString as d, withDirectives as Q, Fragment as Y, renderList as q, normalizeClass as B, normalizeStyle as I, createTextVNode as z, vShow as G, createBlock as C, withCtx as T, createVNode as R, createCommentVNode as p, renderSlot as xe, mergeModels as J } from "vue";
import { RotateCcw as we, Table2 as ke, ChartLine as ze, Loader2 as $e } from "@lucide/vue";
import { Chart as Le } from "chart.js";
import { focusRing as Ce, touchTarget as Te } from "../../../utils/classes.js";
import { useMediaQuery as K } from "../../../utils/useMediaQuery.js";
import O from "../../actions/Button/Button.vue.js";
import Se from "../DataTable/DataTable.vue.js";
import { prepareSeries as Me, ensureRegistered as Ze, ensureZoomRegistered as W, buildConfig as ee } from "./chart.js";
import { readTheme as _e, resolveColour as Be } from "./theme.js";
import { sampleFormatter as P } from "./timeAxis.js";
const Ie = ["id"], Re = ["aria-label"], Pe = ["aria-pressed", "onClick"], De = { class: "order-1 flex flex-wrap items-center gap-2 md:order-none md:col-start-2 md:row-start-1 md:justify-end" }, Ne = ["aria-busy"], Fe = ["aria-label", "aria-describedby"], je = { class: "m-0 mb-1 text-caption text-ink-muted" }, Ae = { class: "text-ink-muted" }, Ee = { class: "ml-auto pl-3 font-bold" }, He = {
  key: 1,
  class: "absolute inset-0 flex items-center justify-center rounded-control border border-line px-4 text-center text-body text-ink-muted"
}, Ve = {
  key: 2,
  role: "status",
  class: "absolute inset-0 flex items-center justify-center gap-2 bg-surface/70 text-body text-ink-muted"
}, Ue = {
  key: 0,
  class: "order-last m-0 text-caption text-ink-muted md:order-none md:col-span-2"
}, Xe = { class: "pointer-coarse:hidden" }, Qe = { class: "hidden pointer-coarse:inline" }, Ye = ["id", "aria-label"], lt = /* @__PURE__ */ fe({
  __name: "TimeSeriesChart",
  props: /* @__PURE__ */ J({
    series: {},
    label: {},
    axisPosition: { default: "default" },
    zoomable: { type: Boolean },
    loading: { type: Boolean },
    beginAtZero: { type: Boolean },
    locale: {},
    summary: {},
    hideTableToggle: { type: Boolean },
    showTableLabel: { default: "Show as table" },
    showChartLabel: { default: "Show as chart" },
    resetZoomLabel: { default: "Reset zoom" },
    zoomHint: { default: "Drag across the chart to zoom in · Shift + drag to pan · Ctrl + scroll to zoom" },
    zoomHintTouch: { default: "Pinch or drag across the chart to zoom in" },
    loadingLabel: { default: "Loading data" },
    emptyLabel: { default: "No data for this period" },
    dateLabel: { default: "Date" },
    missingLabel: { default: "–" },
    legendLabel: { default: "Series" }
  }, {
    view: { default: "chart" },
    viewModifiers: {}
  }),
  emits: /* @__PURE__ */ J(["zoom", "reset-zoom"], ["update:view"]),
  setup(s, { expose: te, emit: ae }) {
    const o = s, D = ae, c = be(s, "view"), S = k(), $ = k(), v = ve(), N = U(), F = U(), j = K("(min-width: 768px)"), M = K("(prefers-reduced-motion: reduce)"), y = k(/* @__PURE__ */ new Set()), Z = k(!1), _ = k([]);
    let g;
    const r = he({
      visible: !1,
      left: 0,
      top: 0,
      flip: !1,
      title: "",
      rows: []
    }), oe = h(() => new Intl.NumberFormat(o.locale, { maximumFractionDigits: 2 })), x = (e, a) => {
      if (e === null) return o.missingLabel;
      const t = oe.value.format(e);
      return a ? `${t} ${a}` : t;
    };
    function A() {
      if (!S.value) return;
      const e = S.value;
      g = _e(e), _.value = o.series.map((a, t) => a.colour ? Be(e, a.colour) : g.palette[t % g.palette.length] ?? "");
    }
    const b = h(() => Me(o.series, o.axisPosition, _.value, y.value)), le = h(() => b.value.some((e) => e.samples.some((a) => a.y !== null))), L = h(() => !o.loading && !le.value);
    function se({ tooltip: e }) {
      if (e.opacity === 0 || !e.dataPoints?.length) {
        r.visible = !1;
        return;
      }
      const a = P(o.locale, b.value.flatMap((l) => l.samples.map((n) => n.x))), t = e.dataPoints[0].raw;
      r.title = a(t.x), r.rows = e.dataPoints.map((l) => {
        const n = b.value[l.datasetIndex];
        return {
          key: n?.id ?? String(l.datasetIndex),
          label: n?.label ?? l.dataset.label ?? "",
          value: x(l.raw.y, n?.unit),
          colour: n?.colour ?? ""
        };
      }), r.left = e.caretX, r.top = e.caretY, r.flip = e.caretX > (v.value?.width ?? 0) / 2, r.visible = !0;
    }
    function E() {
      return {
        series: b.value,
        theme: g,
        locale: o.locale,
        wide: j.value,
        animate: !M.value,
        beginAtZero: !!o.beginAtZero,
        zoomable: !!o.zoomable,
        onTooltip: se,
        onZoom(e, a) {
          Z.value = a, a && D("zoom", e);
        }
      };
    }
    async function H() {
      if (!v.value || !g) return;
      o.zoomable && await W();
      const e = v.value, a = ee(E());
      e.data.datasets = a.data.datasets, e.options = a.options, e.update(M.value ? "none" : void 0);
    }
    pe(async () => {
      $.value && (A(), Ze(), o.zoomable && await W(), $.value && (v.value = ye(new Le($.value, ee(E())))));
    }), ge(() => {
      v.value?.destroy(), v.value = void 0;
    }), X(
      () => [o.series, o.axisPosition, o.locale, o.beginAtZero, o.zoomable, y.value, j.value, M.value],
      () => {
        A(), H();
      },
      { deep: !0 }
    ), X(v, () => {
      H();
    });
    function ne(e) {
      const a = new Set(y.value);
      a.has(e) ? a.delete(e) : a.add(e), y.value = a;
    }
    function V() {
      v.value?.resetZoom?.(), Z.value = !1, D("reset-zoom");
    }
    te({
      /** Restores the full time window, like the reset button. */
      resetZoom: V
    });
    const re = (e) => e.samples.filter((a) => a.y !== null), ie = h(() => {
      if (o.summary) return o.summary;
      const e = P(o.locale, b.value.flatMap((t) => t.samples.map((l) => l.x))), a = b.value.map((t) => {
        const l = re(t);
        if (!l.length) return `${t.label}: no data.`;
        const n = l.map((me) => me.y), w = l[l.length - 1];
        return `${t.label}: ${l.length} values from ${e(l[0].x)} to ${e(w.x)}, lowest ${x(Math.min(...n), t.unit)}, highest ${x(Math.max(...n), t.unit)}, latest ${x(w.y, t.unit)}.`;
      });
      return `${o.label}. ${a.join(" ")}`;
    }), ue = h(() => [
      { key: "date", label: o.dateLabel, mobile: "title" },
      ...b.value.map((e, a) => ({
        key: `value-${a}`,
        label: e.unit ? `${e.label} (${e.unit})` : e.label,
        mobile: "field"
      }))
    ]), de = h(() => {
      const e = P(o.locale, b.value.flatMap((t) => t.samples.map((l) => l.x))), a = /* @__PURE__ */ new Map();
      return b.value.forEach((t, l) => {
        for (const n of t.samples) {
          const w = a.get(n.x) ?? { id: String(n.x), date: e(n.x) };
          w[`value-${l}`] = x(n.y, t.unit), a.set(n.x, w);
        }
      }), [...a.entries()].sort(([t], [l]) => t - l).map(([, t]) => t);
    }), ce = h(() => c.value === "chart" ? o.showTableLabel : o.showChartLabel);
    return (e, a) => (i(), m("div", {
      ref_key: "root",
      ref: S,
      class: "flex flex-col gap-3 md:grid md:grid-cols-[1fr_auto] md:gap-x-4"
    }, [
      u("p", {
        id: f(N),
        class: "sr-only"
      }, d(ie.value), 9, Ie),
      Q(u("ul", {
        class: "order-3 m-0 flex list-none flex-wrap gap-x-1 gap-y-1 p-0 md:order-none",
        "aria-label": s.legendLabel
      }, [
        (i(!0), m(Y, null, q(s.series, (t, l) => (i(), m("li", {
          key: t.id
        }, [
          u("button", {
            type: "button",
            "aria-pressed": !y.value.has(t.id),
            class: B([
              "inline-flex items-center gap-1.5 rounded-control px-1.5 py-0.5 text-body-sm text-ink-muted transition-colors hover:bg-surface-muted",
              y.value.has(t.id) ? "line-through opacity-60" : "",
              f(Ce),
              f(Te)
            ]),
            onClick: (n) => ne(t.id)
          }, [
            u("span", {
              class: "size-2.5 shrink-0 rounded-inner",
              style: I({ backgroundColor: _.value[l] }),
              "aria-hidden": "true"
            }, null, 4),
            z(" " + d(t.label), 1)
          ], 10, Pe)
        ]))), 128))
      ], 8, Re), [
        [G, c.value === "chart"]
      ]),
      u("div", De, [
        s.zoomable && Z.value && c.value === "chart" ? (i(), C(O, {
          key: 0,
          size: "xs",
          onClick: V
        }, {
          leading: T(() => [
            R(f(we), {
              class: "size-3.5",
              "aria-hidden": "true"
            })
          ]),
          default: T(() => [
            z(" " + d(s.resetZoomLabel), 1)
          ]),
          _: 1
        })) : p("", !0),
        s.hideTableToggle ? p("", !0) : (i(), C(O, {
          key: 1,
          size: "xs",
          "aria-pressed": c.value === "table",
          "aria-controls": f(F),
          onClick: a[0] || (a[0] = (t) => c.value = c.value === "chart" ? "table" : "chart")
        }, {
          leading: T(() => [
            c.value === "chart" ? (i(), C(f(ke), {
              key: 0,
              class: "size-3.5",
              "aria-hidden": "true"
            })) : (i(), C(f(ze), {
              key: 1,
              class: "size-3.5",
              "aria-hidden": "true"
            }))
          ]),
          default: T(() => [
            z(" " + d(ce.value), 1)
          ]),
          _: 1
        }, 8, ["aria-pressed", "aria-controls"]))
      ]),
      Q(u("div", {
        class: "relative order-2 h-60 md:order-none md:col-span-2 md:h-80",
        "aria-busy": s.loading || void 0
      }, [
        u("canvas", {
          ref_key: "canvas",
          ref: $,
          role: "img",
          "aria-label": s.label,
          "aria-describedby": f(N),
          class: B(["block size-full touch-pan-y", L.value ? "invisible" : ""])
        }, null, 10, Fe),
        r.visible && !L.value ? (i(), m("div", {
          key: 0,
          class: B([
            "pointer-events-none absolute z-10 min-w-32 rounded-control border border-line bg-surface px-2.5 py-2 text-body-sm text-ink",
            r.flip ? "-translate-x-full" : ""
          ]),
          style: I({ left: `${r.left + (r.flip ? -12 : 12)}px`, top: `${Math.max(0, r.top - 16)}px` }),
          "aria-hidden": "true"
        }, [
          u("p", je, d(r.title), 1),
          (i(!0), m(Y, null, q(r.rows, (t) => (i(), m("p", {
            key: t.key,
            class: "m-0 flex items-center gap-1.5 whitespace-nowrap"
          }, [
            u("span", {
              class: "size-2.5 shrink-0 rounded-inner",
              style: I({ backgroundColor: t.colour })
            }, null, 4),
            u("span", Ae, d(t.label), 1),
            u("span", Ee, d(t.value), 1)
          ]))), 128))
        ], 6)) : p("", !0),
        L.value ? (i(), m("div", He, [
          xe(e.$slots, "empty", {}, () => [
            z(d(s.emptyLabel), 1)
          ])
        ])) : p("", !0),
        s.loading ? (i(), m("div", Ve, [
          R(f($e), {
            class: "size-4 motion-safe:animate-spin",
            "aria-hidden": "true"
          }),
          z(" " + d(s.loadingLabel), 1)
        ])) : p("", !0)
      ], 8, Ne), [
        [G, c.value === "chart"]
      ]),
      s.zoomable && c.value === "chart" && !L.value ? (i(), m("p", Ue, [
        u("span", Xe, d(s.zoomHint), 1),
        u("span", Qe, d(s.zoomHintTouch), 1)
      ])) : p("", !0),
      c.value === "table" ? (i(), m("div", {
        key: 1,
        id: f(F),
        class: "order-2 max-h-96 overflow-y-auto md:order-none md:col-span-2",
        role: "region",
        "aria-label": s.label,
        tabindex: "0"
      }, [
        R(Se, {
          columns: ue.value,
          rows: de.value,
          "row-key": "id",
          caption: s.label,
          dense: "",
          "min-width": "min-w-0"
        }, null, 8, ["columns", "rows", "caption"])
      ], 8, Ye)) : p("", !0)
    ], 512));
  }
});
export {
  lt as default
};
