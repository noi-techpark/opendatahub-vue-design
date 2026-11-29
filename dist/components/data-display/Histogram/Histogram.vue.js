import { defineComponent as m, computed as o, openBlock as a, createElementBlock as l, normalizeClass as d, Fragment as u, renderList as c, normalizeStyle as h } from "vue";
const x = ["role", "aria-label", "aria-hidden"], p = /* @__PURE__ */ m({
  __name: "Histogram",
  props: {
    values: {},
    size: { default: "sm" },
    label: {}
  },
  setup(e) {
    const t = e, n = o(() => Math.max(1, ...t.values)), i = { sm: "h-[26px]", md: "h-12", lg: "h-[84px]" };
    return (g, b) => (a(), l("div", {
      class: d(["flex items-end gap-px", i[e.size]]),
      role: e.label ? "img" : void 0,
      "aria-label": e.label,
      "aria-hidden": e.label ? void 0 : !0
    }, [
      (a(!0), l(u, null, c(e.values, (s, r) => (a(), l("span", {
        key: r,
        class: "min-w-px flex-1 rounded-t-inner bg-ink-muted",
        style: h({ height: `${Math.max(4, s / n.value * 100)}%` })
      }, null, 4))), 128))
    ], 10, x));
  }
});
export {
  p as default
};
