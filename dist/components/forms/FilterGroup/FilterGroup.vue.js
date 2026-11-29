import { defineComponent as r, useId as d, openBlock as s, createElementBlock as o, unref as l, createElementVNode as a, normalizeClass as c, toDisplayString as u, renderSlot as i, createCommentVNode as m } from "vue";
const p = ["aria-labelledby"], f = ["id"], _ = {
  key: 0,
  class: "text-caption text-ink-muted"
}, y = /* @__PURE__ */ r({
  __name: "FilterGroup",
  props: {
    title: {}
  },
  setup(n) {
    const t = d();
    return (e, b) => (s(), o("div", {
      role: "group",
      "aria-labelledby": l(t)
    }, [
      a("div", {
        class: c(["flex items-center justify-between gap-3", e.$slots.default ? "mb-2.5" : ""])
      }, [
        a("h3", {
          id: l(t),
          class: "text-ui font-bold"
        }, u(n.title), 9, f),
        e.$slots.aside ? (s(), o("span", _, [
          i(e.$slots, "aside")
        ])) : m("", !0)
      ], 2),
      i(e.$slots, "default")
    ], 8, p));
  }
});
export {
  y as default
};
