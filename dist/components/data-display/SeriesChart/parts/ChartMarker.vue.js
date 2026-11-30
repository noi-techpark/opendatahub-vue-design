import { defineComponent as l, openBlock as i, createElementBlock as t } from "vue";
const z = ["cx", "cy", "r"], h = ["x", "y", "width", "height"], n = ["d"], c = ["d"], a = ["d"], x = /* @__PURE__ */ l({
  __name: "ChartMarker",
  props: {
    shape: {},
    x: {},
    y: {},
    size: { default: 10 }
  },
  setup(e) {
    return ($, d) => e.shape === "circle" ? (i(), t("circle", {
      key: 0,
      cx: e.x,
      cy: e.y,
      r: e.size / 2
    }, null, 8, z)) : e.shape === "square" ? (i(), t("rect", {
      key: 1,
      x: e.x - e.size * 0.42,
      y: e.y - e.size * 0.42,
      width: e.size * 0.84,
      height: e.size * 0.84
    }, null, 8, h)) : e.shape === "triangle" ? (i(), t("path", {
      key: 2,
      d: `M${e.x} ${e.y - e.size / 2}l${e.size / 2} ${e.size * 0.9}h${-e.size}z`
    }, null, 8, n)) : e.shape === "triangle-down" ? (i(), t("path", {
      key: 3,
      d: `M${e.x} ${e.y + e.size / 2}l${e.size / 2} ${-e.size * 0.9}h${-e.size}z`
    }, null, 8, c)) : (i(), t("path", {
      key: 4,
      d: `M${e.x} ${e.y - e.size / 2}l${e.size / 2} ${e.size / 2}l${-e.size / 2} ${e.size / 2}l${-e.size / 2} ${-e.size / 2}z`
    }, null, 8, a));
  }
});
export {
  x as default
};
