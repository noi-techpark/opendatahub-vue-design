import { defineComponent as c, openBlock as t, createElementBlock as o, createElementVNode as n, toDisplayString as l, createCommentVNode as i, renderSlot as r } from "vue";
const a = { class: "flex flex-col gap-6 rounded-control border-1.5 border-ink bg-surface p-6 md:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12" }, d = { class: "max-w-measure" }, m = { class: "text-title" }, p = {
  key: 0,
  class: "mt-2 text-body-lg text-ink-muted"
}, f = {
  key: 0,
  class: "flex flex-wrap items-center gap-3 lg:shrink-0"
}, _ = /* @__PURE__ */ c({
  __name: "CallToAction",
  props: {
    title: {},
    description: {}
  },
  setup(e) {
    return (s, g) => (t(), o("section", a, [
      n("div", d, [
        n("h2", m, l(e.title), 1),
        e.description ? (t(), o("p", p, l(e.description), 1)) : i("", !0)
      ]),
      s.$slots.actions ? (t(), o("div", f, [
        r(s.$slots, "actions")
      ])) : i("", !0)
    ]));
  }
});
export {
  _ as default
};
