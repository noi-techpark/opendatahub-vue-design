import { defineComponent as $, ref as B, computed as x, openBlock as l, createElementBlock as a, withDirectives as E, vModelText as N, createCommentVNode as s, createElementVNode as d, normalizeClass as c, Fragment as f, renderList as b, unref as v, createVNode as w, toDisplayString as n, createTextVNode as y } from "vue";
import { focusRing as p } from "../../../../utils/classes.js";
import C from "../../SeriesSwatch/SeriesSwatch.vue.js";
import { LEGEND_LONG_FROM as V } from "../model/entries.js";
const F = { class: "flex min-w-0 flex-col gap-1 text-body-sm" }, A = ["placeholder", "aria-label"], D = ["aria-label"], P = ["title"], z = ["aria-pressed", "onClick", "onPointerenter", "onFocus"], G = { class: "min-w-0 font-semibold break-words" }, M = {
  key: 0,
  class: "min-w-0 break-words text-ink-muted",
  "data-testid": "chart-legend-detail"
}, O = {
  key: 1,
  class: "text-ink-muted",
  "data-testid": "chart-legend-unit"
}, R = {
  key: 2,
  class: "font-bold tabular-nums",
  "data-testid": "chart-legend-latest"
}, S = {
  key: 3,
  class: "text-caption text-ink-muted tabular-nums",
  "data-testid": "chart-legend-range"
}, T = {
  key: 1,
  class: "text-caption text-ink-muted",
  "data-testid": "chart-legend-none"
}, q = {
  key: 2,
  class: "flex flex-wrap items-center gap-2 text-caption text-ink-muted",
  "data-testid": "chart-legend-shown"
}, U = { class: "font-semibold tabular-nums" }, j = {
  key: 0,
  class: "text-ink-muted"
}, H = {
  key: 1,
  class: "text-ink-muted"
}, W = /* @__PURE__ */ $({
  __name: "ChartLegend",
  props: {
    entries: {},
    hidden: { default: () => /* @__PURE__ */ new Set() },
    fill: { type: Boolean, default: !1 },
    wide: { type: Boolean, default: !1 },
    readout: { type: Boolean },
    readoutEntries: { default: void 0 },
    more: { default: void 0 },
    readings: { default: () => ({}) },
    time: { default: void 0 },
    hint: {},
    labels: {}
  },
  emits: ["toggle", "highlight", "showAll"],
  setup(t, { emit: L }) {
    const h = t, o = L, m = B(""), r = x(() => h.entries.length >= V), k = x(() => {
      const g = m.value.trim().toLocaleLowerCase();
      return !r.value || g === "" ? h.entries : h.entries.filter((i) => i.text.title.toLocaleLowerCase().includes(g));
    });
    return (g, i) => (l(), a("div", F, [
      r.value ? E((l(), a("input", {
        key: 0,
        "onUpdate:modelValue": i[0] || (i[0] = (e) => m.value = e),
        type: "search",
        class: "h-8 w-full max-w-xs rounded-inner border border-line bg-surface px-2 text-body-sm",
        placeholder: t.labels.filter,
        "aria-label": t.labels.filter,
        "data-testid": "chart-legend-filter"
      }, null, 8, A)), [
        [N, m.value]
      ]) : s("", !0),
      d("ul", {
        class: c(["flex flex-wrap gap-x-4 gap-y-1", { "max-h-32 overflow-y-auto overscroll-contain": r.value }]),
        "aria-label": t.labels.legend,
        "data-testid": "chart-legend"
      }, [
        (l(!0), a(f, null, b(k.value, (e) => (l(), a("li", {
          key: e.key,
          class: "flex max-w-full min-w-0",
          title: e.text.title,
          "data-testid": "chart-legend-item"
        }, [
          d("button", {
            type: "button",
            class: c(["flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5 rounded-inner text-left", [v(p), { "line-through opacity-40": t.hidden.has(e.key) }]]),
            "aria-pressed": !t.hidden.has(e.key),
            "data-testid": "chart-legend-toggle",
            onClick: (u) => o("toggle", e.key),
            onPointerenter: (u) => o("highlight", e.key),
            onPointerleave: i[1] || (i[1] = (u) => o("highlight", void 0)),
            onFocus: (u) => o("highlight", e.key),
            onBlur: i[2] || (i[2] = (u) => o("highlight", void 0))
          }, [
            w(C, {
              kind: e.kind,
              look: e.style
            }, null, 8, ["kind", "look"]),
            d("b", G, n(e.text.label), 1),
            e.text.detail ? (l(), a("span", M, "· " + n(e.text.detail), 1)) : s("", !0),
            e.text.unit ? (l(), a("span", O, "· " + n(e.text.unit), 1)) : s("", !0),
            e.values ? (l(), a("b", R, n(e.values.latest), 1)) : s("", !0),
            t.wide && e.values?.range ? (l(), a("span", S, n(e.values.range), 1)) : s("", !0)
          ], 42, z)
        ], 8, P))), 128))
      ], 10, D),
      r.value && k.value.length === 0 ? (l(), a("p", T, n(t.labels.none), 1)) : s("", !0),
      t.hidden.size > 0 ? (l(), a("p", q, [
        y(n(t.labels.shown) + " ", 1),
        d("button", {
          type: "button",
          class: c(["rounded-inner underline", v(p)]),
          "data-testid": "chart-legend-show-all",
          onClick: i[3] || (i[3] = (e) => o("showAll"))
        }, n(t.labels.showAll), 3)
      ])) : s("", !0),
      t.readout ? (l(), a("p", {
        key: 3,
        class: c(["flex flex-wrap items-center gap-x-3 gap-y-0.5", t.fill ? "min-h-10" : "min-h-5"]),
        "aria-hidden": "true",
        "data-testid": "chart-readout"
      }, [
        t.time != null ? (l(), a(f, { key: 0 }, [
          d("b", U, n(t.time), 1),
          (l(!0), a(f, null, b(t.readoutEntries ?? t.entries, (e) => (l(), a("span", {
            key: e.key,
            class: "flex items-center gap-1 tabular-nums",
            "data-testid": "chart-readout-value"
          }, [
            w(C, {
              kind: e.kind,
              look: e.style
            }, null, 8, ["kind", "look"]),
            y(n(t.readings[e.key]), 1)
          ]))), 128)),
          t.more ? (l(), a("span", j, n(t.more), 1)) : s("", !0)
        ], 64)) : (l(), a("span", H, n(t.hint), 1))
      ], 2)) : s("", !0)
    ]));
  }
});
export {
  W as default
};
