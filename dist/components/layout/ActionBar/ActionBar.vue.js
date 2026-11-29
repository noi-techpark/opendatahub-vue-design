import { defineComponent as a, openBlock as t, createElementBlock as o, normalizeClass as n, createElementVNode as s, renderSlot as l, createCommentVNode as c } from "vue";
const i = { class: "flex flex-col gap-2 py-3" }, d = { key: 0 }, f = { class: "flex flex-wrap items-center justify-end gap-3" }, u = /* @__PURE__ */ a({
  __name: "ActionBar",
  props: {
    sticky: { type: Boolean, default: !0 }
  },
  setup(r) {
    return (e, m) => (t(), o("div", {
      class: n(["z-10 border-t border-line bg-surface", r.sticky ? "sticky bottom-0" : ""])
    }, [
      s("div", i, [
        e.$slots.default ? (t(), o("div", d, [
          l(e.$slots, "default")
        ])) : c("", !0),
        s("div", f, [
          l(e.$slots, "actions")
        ])
      ])
    ], 2));
  }
});
export {
  u as default
};
