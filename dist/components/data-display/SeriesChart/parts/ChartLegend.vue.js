import { defineComponent as u, openBlock as t, createElementBlock as a, createElementVNode as n, Fragment as l, renderList as o, createVNode as r, toDisplayString as i, createCommentVNode as d, createTextVNode as m } from "vue";
import c from "./ChartSwatch.vue.js";
const x = { class: "flex min-w-0 flex-col gap-1 text-body-sm" }, h = {
  class: "flex flex-wrap gap-x-4 gap-y-1",
  "data-testid": "chart-legend"
}, f = ["title"], k = { class: "min-w-0 font-semibold break-words" }, g = {
  key: 0,
  class: "min-w-0 break-words text-ink-muted",
  "data-testid": "chart-legend-detail"
}, _ = {
  key: 1,
  class: "text-ink-muted",
  "data-testid": "chart-legend-unit"
}, p = {
  key: 0,
  class: "flex min-h-5 flex-wrap items-center gap-x-3 gap-y-0.5",
  "aria-hidden": "true",
  "data-testid": "chart-readout"
}, b = { class: "font-semibold tabular-nums" }, w = {
  key: 1,
  class: "text-ink-muted"
}, B = /* @__PURE__ */ u({
  __name: "ChartLegend",
  props: {
    entries: {},
    readout: { type: Boolean },
    readings: { default: () => ({}) },
    time: { default: void 0 },
    hint: {}
  },
  setup(s) {
    return (y, N) => (t(), a("div", x, [
      n("ul", h, [
        (t(!0), a(l, null, o(s.entries, (e) => (t(), a("li", {
          key: e.key,
          class: "flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5",
          title: e.text.title,
          "data-testid": "chart-legend-item"
        }, [
          r(c, { entry: e }, null, 8, ["entry"]),
          n("b", k, i(e.text.label), 1),
          e.text.detail ? (t(), a("span", g, "· " + i(e.text.detail), 1)) : d("", !0),
          e.text.unit ? (t(), a("span", _, "· " + i(e.text.unit), 1)) : d("", !0)
        ], 8, f))), 128))
      ]),
      s.readout ? (t(), a("p", p, [
        s.time != null ? (t(), a(l, { key: 0 }, [
          n("b", b, i(s.time), 1),
          (t(!0), a(l, null, o(s.entries, (e) => (t(), a("span", {
            key: e.key,
            class: "flex items-center gap-1 tabular-nums",
            "data-testid": "chart-readout-value"
          }, [
            r(c, { entry: e }, null, 8, ["entry"]),
            m(i(s.readings[e.key]), 1)
          ]))), 128))
        ], 64)) : (t(), a("span", w, i(s.hint), 1))
      ])) : d("", !0)
    ]));
  }
});
export {
  B as default
};
