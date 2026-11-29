import { defineComponent as r, openBlock as t, createElementBlock as s, renderSlot as o, createCommentVNode as a } from "vue";
const n = ["aria-label"], i = {
  key: 0,
  class: "ml-auto flex items-center gap-2"
}, c = {
  key: 1,
  class: "basis-full text-body-sm text-ink-muted"
}, m = /* @__PURE__ */ r({
  __name: "StickyToolbar",
  props: {
    label: {}
  },
  setup(l) {
    return (e, p) => (t(), s("div", {
      role: "toolbar",
      "aria-label": l.label,
      class: "sticky top-[var(--odh-header-height,65px)] z-20 -mx-1 flex flex-wrap items-center gap-x-2 gap-y-2 border-b border-line bg-surface px-1 py-3"
    }, [
      o(e.$slots, "default"),
      e.$slots.actions ? (t(), s("span", i, [
        o(e.$slots, "actions")
      ])) : a("", !0),
      e.$slots.status ? (t(), s("p", c, [
        o(e.$slots, "status")
      ])) : a("", !0)
    ], 8, n));
  }
});
export {
  m as default
};
