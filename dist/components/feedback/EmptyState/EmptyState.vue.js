import { defineComponent as r, openBlock as t, createElementBlock as o, renderSlot as s, createCommentVNode as n, createElementVNode as a } from "vue";
const l = { class: "flex flex-col items-center gap-3 rounded-control border border-line px-4 py-10 text-center" }, c = {
  key: 0,
  class: "[&>svg]:size-6",
  "aria-hidden": "true"
}, d = { class: "max-w-measure text-body-lg" }, i = { key: 1 }, u = /* @__PURE__ */ r({
  __name: "EmptyState",
  setup(m) {
    return (e, p) => (t(), o("div", l, [
      e.$slots.icon ? (t(), o("span", c, [
        s(e.$slots, "icon")
      ])) : n("", !0),
      a("p", d, [
        s(e.$slots, "default")
      ]),
      e.$slots.action ? (t(), o("div", i, [
        s(e.$slots, "action")
      ])) : n("", !0)
    ]));
  }
});
export {
  u as default
};
