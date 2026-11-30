import { defineComponent as u, openBlock as t, createElementBlock as a, createElementVNode as l, Fragment as n, renderList as o, createVNode as c, toDisplayString as s, createCommentVNode as d, createTextVNode as m } from "vue";
import r from "../../SeriesSwatch/SeriesSwatch.vue.js";
const k = { class: "flex min-w-0 flex-col gap-1 text-body-sm" }, x = {
  class: "flex flex-wrap gap-x-4 gap-y-1",
  "data-testid": "chart-legend"
}, h = ["title"], f = { class: "min-w-0 font-semibold break-words" }, g = {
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
  setup(i) {
    return (y, N) => (t(), a("div", k, [
      l("ul", x, [
        (t(!0), a(n, null, o(i.entries, (e) => (t(), a("li", {
          key: e.key,
          class: "flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5",
          title: e.text.title,
          "data-testid": "chart-legend-item"
        }, [
          c(r, {
            kind: e.kind,
            look: e.style
          }, null, 8, ["kind", "look"]),
          l("b", f, s(e.text.label), 1),
          e.text.detail ? (t(), a("span", g, "· " + s(e.text.detail), 1)) : d("", !0),
          e.text.unit ? (t(), a("span", _, "· " + s(e.text.unit), 1)) : d("", !0)
        ], 8, h))), 128))
      ]),
      i.readout ? (t(), a("p", p, [
        i.time != null ? (t(), a(n, { key: 0 }, [
          l("b", b, s(i.time), 1),
          (t(!0), a(n, null, o(i.entries, (e) => (t(), a("span", {
            key: e.key,
            class: "flex items-center gap-1 tabular-nums",
            "data-testid": "chart-readout-value"
          }, [
            c(r, {
              kind: e.kind,
              look: e.style
            }, null, 8, ["kind", "look"]),
            m(s(i.readings[e.key]), 1)
          ]))), 128))
        ], 64)) : (t(), a("span", w, s(i.hint), 1))
      ])) : d("", !0)
    ]));
  }
});
export {
  B as default
};
