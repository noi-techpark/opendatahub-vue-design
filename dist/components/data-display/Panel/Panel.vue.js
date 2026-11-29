import { defineComponent as n, openBlock as t, createElementBlock as l, createBlock as r, resolveDynamicComponent as a, withCtx as c, createTextVNode as d, toDisplayString as i, createCommentVNode as s, renderSlot as m } from "vue";
const u = { class: "rounded-control border border-line bg-surface p-5" }, h = /* @__PURE__ */ n({
  __name: "Panel",
  props: {
    title: {},
    headingLevel: { default: 2 }
  },
  setup(e) {
    return (o, f) => (t(), l("section", u, [
      e.title ? (t(), r(a(`h${e.headingLevel}`), {
        key: 0,
        class: "mb-4 text-body-lg font-bold"
      }, {
        default: c(() => [
          d(i(e.title), 1)
        ]),
        _: 1
      })) : s("", !0),
      m(o.$slots, "default")
    ]));
  }
});
export {
  h as default
};
