import { defineComponent as _, computed as t, openBlock as o, createElementBlock as i, createElementVNode as u, normalizeClass as k, toDisplayString as h } from "vue";
import { summarizeNumbers as y, formatValue as b } from "../SeriesChart/model/labels.js";
import { finiteNumbers as g } from "../SeriesChart/model/lines.js";
import { seriesStyle as x } from "../SeriesChart/model/seriesStyle.js";
import { fill as w } from "../SeriesChart/model/text.js";
import { defaultSeriesSparklineLabels as S } from "./labels.js";
import { sparklinePath as B } from "./sparkline.js";
const z = ["data-state"], N = {
  key: 0,
  class: "h-1 w-full animate-pulse rounded-inner bg-line"
}, C = {
  key: 1,
  class: "contents"
}, E = ["aria-label"], I = ["d"], V = ["title"], j = { class: "sr-only" }, G = /* @__PURE__ */ _({
  __name: "SeriesSparkline",
  props: {
    points: { default: void 0 },
    range: {},
    period: {},
    gaps: { default: "break" },
    label: {},
    unit: { default: "" },
    failed: { type: Boolean, default: !1 },
    styleIndex: { default: 0 },
    labels: { default: () => ({}) },
    locale: { default: void 0 }
  },
  setup(p) {
    const e = p, r = t(() => ({ ...S, ...e.labels })), a = t(() => e.points == null ? void 0 : g(e.points)), d = t(() => a.value == null ? void 0 : y(a.value, e.range)), s = t(() => e.failed ? "failed" : a.value == null ? "pending" : d.value == null ? "empty" : "ready"), c = t(() => a.value == null ? "" : B(a.value, e.range, e.period, e.gaps)), f = t(() => {
      const n = d.value;
      if (n == null) return "";
      const l = (v) => b(v, e.unit, e.locale);
      return w(r.value.description, { label: e.label, min: l(n.min), max: l(n.max), latest: l(n.latest.value) });
    }), m = t(() => x(e.styleIndex).stroke);
    return (n, l) => (o(), i("span", {
      class: "inline-flex h-6 w-full min-w-16 items-center",
      "data-testid": "series-sparkline",
      "data-state": s.value
    }, [
      s.value === "pending" ? (o(), i("span", N)) : s.value === "ready" ? (o(), i("span", C, [
        (o(), i("svg", {
          viewBox: "0 0 100 24",
          preserveAspectRatio: "none",
          class: "size-full",
          role: "img",
          "aria-label": f.value
        }, [
          u("path", {
            d: c.value,
            fill: "none",
            class: k(m.value),
            "stroke-width": "1.5",
            "stroke-linejoin": "round",
            "stroke-linecap": "round",
            "vector-effect": "non-scaling-stroke"
          }, null, 10, I)
        ], 8, E))
      ])) : (o(), i("span", {
        key: 2,
        title: s.value === "failed" ? r.value.failed : void 0
      }, [
        l[0] || (l[0] = u("span", { "aria-hidden": "true" }, "–", -1)),
        u("span", j, h(s.value === "failed" ? r.value.failed : r.value.empty), 1)
      ], 8, V))
    ], 8, z));
  }
});
export {
  G as default
};
