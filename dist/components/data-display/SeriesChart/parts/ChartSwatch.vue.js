import { defineComponent as o, openBlock as r, createElementBlock as s, Fragment as a, createElementVNode as l, normalizeClass as n, createVNode as c, renderList as i, unref as y } from "vue";
import h from "./ChartMarker.vue.js";
import { bandTint as d } from "../model/seriesStyle.js";
const m = {
  viewBox: "0 0 22 12",
  class: "h-3 w-[22px] shrink-0",
  "aria-hidden": "true",
  focusable: "false"
}, f = ["stroke-dasharray"], k = ["x"], b = /* @__PURE__ */ o({
  __name: "ChartSwatch",
  props: {
    entry: {}
  },
  setup(e) {
    return (u, x) => (r(), s("svg", m, [
      e.entry.kind === "number" ? (r(), s(a, { key: 0 }, [
        l("line", {
          x1: "0",
          x2: "22",
          y1: "6",
          y2: "6",
          class: n(e.entry.style.stroke),
          "stroke-dasharray": e.entry.style.dash,
          "stroke-width": "2"
        }, null, 10, f),
        c(h, {
          shape: e.entry.style.marker,
          x: 11,
          y: 6,
          size: 9,
          class: n(e.entry.style.fill)
        }, null, 8, ["shape", "class"])
      ], 64)) : (r(), s(a, { key: 1 }, i(3, (t) => l("rect", {
        key: t,
        x: (t - 1) * 7 + 1,
        y: "2",
        width: "6",
        height: "8",
        class: n(y(d)(t - 1).fill)
      }, null, 10, k)), 64))
    ]));
  }
});
export {
  b as default
};
