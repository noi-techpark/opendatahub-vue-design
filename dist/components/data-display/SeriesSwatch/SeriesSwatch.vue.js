import { defineComponent as l, openBlock as t, createElementBlock as o, Fragment as a, createElementVNode as n, normalizeClass as r, createVNode as i, renderList as c, unref as d } from "vue";
import k from "../SeriesChart/parts/ChartMarker.vue.js";
import { bandTint as h } from "../SeriesChart/model/seriesStyle.js";
const m = {
  viewBox: "0 0 22 12",
  class: "h-3 w-[22px] shrink-0",
  "aria-hidden": "true",
  focusable: "false"
}, f = ["stroke-dasharray"], u = ["x"], b = /* @__PURE__ */ l({
  __name: "SeriesSwatch",
  props: {
    kind: {},
    look: {}
  },
  setup(e) {
    return (x, y) => (t(), o("svg", m, [
      e.kind === "number" ? (t(), o(a, { key: 0 }, [
        n("line", {
          x1: "0",
          x2: "22",
          y1: "6",
          y2: "6",
          class: r(e.look.stroke),
          "stroke-dasharray": e.look.dash,
          "stroke-width": "2"
        }, null, 10, f),
        i(k, {
          shape: e.look.marker,
          x: 11,
          y: 6,
          size: 9,
          class: r(e.look.fill)
        }, null, 8, ["shape", "class"])
      ], 64)) : (t(), o(a, { key: 1 }, c(3, (s) => n("rect", {
        key: s,
        x: (s - 1) * 7 + 1,
        y: "2",
        width: "6",
        height: "8",
        class: r(d(h)(s - 1).fill)
      }, null, 10, u)), 64))
    ]));
  }
});
export {
  b as default
};
