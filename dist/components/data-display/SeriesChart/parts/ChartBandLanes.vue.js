import { defineComponent as y, openBlock as l, createElementBlock as i, Fragment as a, renderList as d, createElementVNode as o, toDisplayString as r, normalizeClass as s, unref as x, createCommentVNode as h } from "vue";
import { LANE_HEIGHT as c } from "../composables/useChartLayout.js";
const u = ["x", "y"], _ = ["x", "y", "width", "height"], f = ["x1", "x2", "y1", "y2"], k = ["x", "y"], C = /* @__PURE__ */ y({
  __name: "ChartBandLanes",
  props: {
    lanes: {},
    ml: {}
  },
  setup(n) {
    return (m, p) => (l(!0), i(a, null, d(n.lanes, (e) => (l(), i("g", {
      key: e.key
    }, [
      o("text", {
        x: n.ml,
        y: e.y - 4,
        class: "fill-ink text-2xs font-semibold"
      }, r(e.label), 9, u),
      (l(!0), i(a, null, d(e.segments, (t) => (l(), i("g", {
        key: t.from,
        "data-testid": "series-chart-band-segment"
      }, [
        o("title", null, r(t.title), 1),
        o("rect", {
          x: t.x,
          y: e.y,
          width: t.width,
          height: x(c),
          class: s(t.tint.fill)
        }, null, 10, _),
        o("line", {
          x1: t.x,
          x2: t.x,
          y1: e.y,
          y2: e.y + x(c),
          class: s(t.tint.stroke),
          "stroke-width": "1.5"
        }, null, 10, f),
        t.labelled ? (l(), i("text", {
          key: 0,
          x: t.x + t.width / 2,
          y: e.y + 14,
          "text-anchor": "middle",
          class: s(["text-caption font-semibold", t.tint.text])
        }, r(t.value), 11, k)) : h("", !0)
      ]))), 128))
    ]))), 128));
  }
});
export {
  C as default
};
