import { defineComponent as a, openBlock as n, createElementBlock as l, createElementVNode as i, Fragment as s, renderList as x, normalizeClass as m, toDisplayString as o } from "vue";
const c = { class: "text-caption" }, d = ["x1", "x2", "y1", "y2"], r = ["x1", "x2", "y1", "y2"], y = ["x", "y"], Y = /* @__PURE__ */ a({
  __name: "ChartTimeAxis",
  props: {
    ticks: {},
    x: {},
    axisY: {},
    width: {},
    ml: {},
    mr: {}
  },
  setup(e) {
    return (u, h) => (n(), l("g", c, [
      i("line", {
        x1: e.ml,
        x2: e.width - e.mr,
        y1: e.axisY,
        y2: e.axisY,
        class: "stroke-line"
      }, null, 8, d),
      (n(!0), l(s, null, x(e.ticks, (t) => (n(), l("g", {
        key: t.t
      }, [
        i("line", {
          x1: e.x(t.t),
          x2: e.x(t.t),
          y1: e.axisY,
          y2: e.axisY + 4,
          class: "stroke-line"
        }, null, 8, r),
        i("text", {
          x: e.x(t.t),
          y: e.axisY + 16,
          "text-anchor": "middle",
          class: m(["fill-ink-muted", { "font-semibold": t.major }])
        }, o(t.label), 11, y)
      ]))), 128))
    ]));
  }
});
export {
  Y as default
};
