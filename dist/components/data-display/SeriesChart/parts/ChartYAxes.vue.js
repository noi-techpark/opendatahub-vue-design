import { defineComponent as u, computed as m, openBlock as n, createElementBlock as l, Fragment as a, renderList as c, toDisplayString as d, createElementVNode as h, createCommentVNode as y } from "vue";
const x = {
  key: 0,
  class: "text-caption"
}, f = ["x1", "x2", "y1", "y2"], k = ["x", "y", "text-anchor"], g = ["x", "y", "text-anchor"], b = /* @__PURE__ */ u({
  __name: "ChartYAxes",
  props: {
    axes: {},
    width: {},
    top: {},
    ml: {},
    mr: {}
  },
  setup(e) {
    const i = e, r = m(() => i.axes[0]);
    return (v, w) => r.value != null ? (n(), l("g", x, [
      (n(!0), l(a, null, c(r.value.scale.ticks, (t, s) => (n(), l("line", {
        key: `grid-${s}`,
        x1: e.ml,
        x2: e.width - e.mr,
        y1: r.value.y(t),
        y2: r.value.y(t),
        class: "stroke-line",
        "data-testid": "series-chart-gridline"
      }, null, 8, f))), 128)),
      (n(!0), l(a, null, c(e.axes, (t) => (n(), l("g", {
        key: t.unit
      }, [
        (n(!0), l(a, null, c(t.scale.ticks, (s, o) => (n(), l("text", {
          key: s,
          x: t.side === "left" ? e.ml - 6 : e.width - e.mr + 6,
          y: t.y(s) + 4,
          "text-anchor": t.side === "left" ? "end" : "start",
          class: "fill-ink-muted"
        }, d(t.labels[o]), 9, k))), 128)),
        h("text", {
          x: t.side === "left" ? e.ml - 6 : e.width - e.mr + 6,
          y: e.top - 8,
          "text-anchor": t.side === "left" ? "end" : "start",
          class: "fill-ink text-2xs font-semibold",
          "data-testid": "series-chart-unit"
        }, d(t.name), 9, g)
      ]))), 128))
    ])) : y("", !0);
  }
});
export {
  b as default
};
