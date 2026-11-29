import { defineComponent as u, computed as d, openBlock as l, createElementBlock as a, createElementVNode as t, Fragment as m, renderList as b, normalizeStyle as i, normalizeClass as g, toDisplayString as s, createCommentVNode as f } from "vue";
const x = { class: "m-0" }, L = ["aria-label"], v = {
  key: 0,
  class: "mt-2 grid grid-cols-3 text-caption text-ink-muted"
}, k = { class: "text-center" }, y = { class: "text-right" }, z = /* @__PURE__ */ u({
  __name: "IntervalChart",
  props: {
    values: {},
    threshold: {},
    label: {},
    startLabel: { default: "" },
    endLabel: { default: "" },
    thresholdLabel: { default: "" }
  },
  setup(e) {
    const n = e, r = d(() => Math.max(n.threshold * 1.2, ...n.values)), c = d(() => `${n.threshold / r.value * 100}%`);
    return (C, B) => (l(), a("figure", x, [
      t("div", {
        class: "relative flex h-32 items-end gap-0.5",
        role: "img",
        "aria-label": e.label
      }, [
        (l(!0), a(m, null, b(e.values, (o, h) => (l(), a("span", {
          key: h,
          class: g(["min-w-0 flex-1 rounded-t-inner", o > e.threshold ? "bg-danger" : "bg-accent"]),
          style: i({ height: `${o / r.value * 100}%` })
        }, null, 6))), 128)),
        t("span", {
          class: "pointer-events-none absolute inset-x-0 border-t border-ink",
          style: i({ bottom: c.value }),
          "aria-hidden": "true"
        }, null, 4)
      ], 8, L),
      e.startLabel || e.endLabel || e.thresholdLabel ? (l(), a("figcaption", v, [
        t("span", null, s(e.startLabel), 1),
        t("span", k, s(e.thresholdLabel), 1),
        t("span", y, s(e.endLabel), 1)
      ])) : f("", !0)
    ]));
  }
});
export {
  z as default
};
