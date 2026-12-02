import { defineComponent as $, ref as E, computed as k, openBlock as l, createElementBlock as a, withDirectives as N, vModelText as V, createCommentVNode as o, createElementVNode as d, normalizeClass as g, Fragment as x, renderList as b, unref as v, createVNode as w, toDisplayString as i, createTextVNode as y } from "vue";
import { focusRing as p } from "../../../../utils/classes.js";
import C from "../../SeriesSwatch/SeriesSwatch.vue.js";
import { LEGEND_LONG_FROM as B } from "../model/entries.js";
const F = { class: "flex min-w-0 flex-col gap-1 text-body-sm" }, A = ["placeholder", "aria-label"], D = ["aria-label"], P = ["title"], z = ["aria-pressed", "onClick", "onPointerenter", "onFocus"], G = { class: "min-w-0 font-semibold break-words" }, M = {
  key: 0,
  class: "min-w-0 break-words text-ink-muted",
  "data-testid": "chart-legend-detail"
}, O = {
  key: 1,
  class: "text-ink-muted",
  "data-testid": "chart-legend-unit"
}, R = {
  key: 1,
  class: "text-caption text-ink-muted",
  "data-testid": "chart-legend-none"
}, S = {
  key: 2,
  class: "flex flex-wrap items-center gap-2 text-caption text-ink-muted",
  "data-testid": "chart-legend-shown"
}, T = {
  key: 3,
  class: "flex min-h-5 flex-wrap items-center gap-x-3 gap-y-0.5",
  "aria-hidden": "true",
  "data-testid": "chart-readout"
}, q = { class: "font-semibold tabular-nums" }, U = {
  key: 0,
  class: "text-ink-muted"
}, j = {
  key: 1,
  class: "text-ink-muted"
}, Q = /* @__PURE__ */ $({
  __name: "ChartLegend",
  props: {
    entries: {},
    hidden: { default: () => /* @__PURE__ */ new Set() },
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
    const c = t, s = L, h = E(""), r = k(() => c.entries.length >= B), f = k(() => {
      const m = h.value.trim().toLocaleLowerCase();
      return !r.value || m === "" ? c.entries : c.entries.filter((n) => n.text.title.toLocaleLowerCase().includes(m));
    });
    return (m, n) => (l(), a("div", F, [
      r.value ? N((l(), a("input", {
        key: 0,
        "onUpdate:modelValue": n[0] || (n[0] = (e) => h.value = e),
        type: "search",
        class: "h-8 w-full max-w-xs rounded-inner border border-line bg-surface px-2 text-body-sm",
        placeholder: t.labels.filter,
        "aria-label": t.labels.filter,
        "data-testid": "chart-legend-filter"
      }, null, 8, A)), [
        [V, h.value]
      ]) : o("", !0),
      d("ul", {
        class: g(["flex flex-wrap gap-x-4 gap-y-1", { "max-h-32 overflow-y-auto overscroll-contain": r.value }]),
        "aria-label": t.labels.legend,
        "data-testid": "chart-legend"
      }, [
        (l(!0), a(x, null, b(f.value, (e) => (l(), a("li", {
          key: e.key,
          class: "flex max-w-full min-w-0",
          title: e.text.title,
          "data-testid": "chart-legend-item"
        }, [
          d("button", {
            type: "button",
            class: g(["flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5 rounded-inner text-left", [v(p), { "line-through opacity-40": t.hidden.has(e.key) }]]),
            "aria-pressed": !t.hidden.has(e.key),
            "data-testid": "chart-legend-toggle",
            onClick: (u) => s("toggle", e.key),
            onPointerenter: (u) => s("highlight", e.key),
            onPointerleave: n[1] || (n[1] = (u) => s("highlight", void 0)),
            onFocus: (u) => s("highlight", e.key),
            onBlur: n[2] || (n[2] = (u) => s("highlight", void 0))
          }, [
            w(C, {
              kind: e.kind,
              look: e.style
            }, null, 8, ["kind", "look"]),
            d("b", G, i(e.text.label), 1),
            e.text.detail ? (l(), a("span", M, "· " + i(e.text.detail), 1)) : o("", !0),
            e.text.unit ? (l(), a("span", O, "· " + i(e.text.unit), 1)) : o("", !0)
          ], 42, z)
        ], 8, P))), 128))
      ], 10, D),
      r.value && f.value.length === 0 ? (l(), a("p", R, i(t.labels.none), 1)) : o("", !0),
      t.hidden.size > 0 ? (l(), a("p", S, [
        y(i(t.labels.shown) + " ", 1),
        d("button", {
          type: "button",
          class: g(["rounded-inner underline", v(p)]),
          "data-testid": "chart-legend-show-all",
          onClick: n[3] || (n[3] = (e) => s("showAll"))
        }, i(t.labels.showAll), 3)
      ])) : o("", !0),
      t.readout ? (l(), a("p", T, [
        t.time != null ? (l(), a(x, { key: 0 }, [
          d("b", q, i(t.time), 1),
          (l(!0), a(x, null, b(t.readoutEntries ?? t.entries, (e) => (l(), a("span", {
            key: e.key,
            class: "flex items-center gap-1 tabular-nums",
            "data-testid": "chart-readout-value"
          }, [
            w(C, {
              kind: e.kind,
              look: e.style
            }, null, 8, ["kind", "look"]),
            y(i(t.readings[e.key]), 1)
          ]))), 128)),
          t.more ? (l(), a("span", U, i(t.more), 1)) : o("", !0)
        ], 64)) : (l(), a("span", j, i(t.hint), 1))
      ])) : o("", !0)
    ]));
  }
});
export {
  Q as default
};
