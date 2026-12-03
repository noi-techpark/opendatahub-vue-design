import { defineComponent as m, computed as y, openBlock as n, createElementBlock as l, Fragment as a, renderList as c, toDisplayString as d, createCommentVNode as i } from "vue";
const h = {
  key: 0,
  class: "text-caption"
}, x = ["x1", "x2", "y1", "y2"], f = ["x", "y", "text-anchor"], k = ["x", "y", "text-anchor"], C = /* @__PURE__ */ m({
  __name: "ChartYAxes",
  props: {
    axes: {},
    width: {},
    top: {},
    ml: {},
    mr: {}
  },
  setup(t) {
    const u = t, r = y(() => u.axes[0]);
    return (g, v) => r.value != null ? (n(), l("g", h, [
      (n(!0), l(a, null, c(r.value.scale.ticks, (e, s) => (n(), l("line", {
        key: `grid-${s}`,
        x1: t.ml,
        x2: t.width - t.mr,
        y1: r.value.y(e),
        y2: r.value.y(e),
        class: "stroke-line",
        "data-testid": "series-chart-gridline"
      }, null, 8, x))), 128)),
      (n(!0), l(a, null, c(t.axes, (e) => (n(), l("g", {
        key: e.unit
      }, [
        (n(!0), l(a, null, c(e.scale.ticks, (s, o) => (n(), l("text", {
          key: s,
          x: e.side === "left" ? t.ml - 6 : t.width - t.mr + 6,
          y: e.y(s) + 4,
          "text-anchor": e.side === "left" ? "end" : "start",
          class: "fill-ink-muted"
        }, d(e.labels[o]), 9, f))), 128)),
        e.name ? (n(), l("text", {
          key: 0,
          x: e.side === "left" ? t.ml - 6 : t.width - t.mr + 6,
          y: t.top - 8,
          "text-anchor": e.side === "left" ? "end" : "start",
          class: "fill-ink text-2xs font-semibold",
          "data-testid": "series-chart-unit"
        }, d(e.name), 9, k)) : i("", !0)
      ]))), 128))
    ])) : i("", !0);
  }
});
export {
  C as default
};
