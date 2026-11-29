import { defineComponent as l, openBlock as t, createElementBlock as s, renderSlot as i, createCommentVNode as o, createElementVNode as c, createBlock as r, resolveDynamicComponent as d, withCtx as m, createTextVNode as u, toDisplayString as a } from "vue";
const x = {
  key: 0,
  class: "mb-5 text-caption text-ink-muted"
}, f = { class: "flex flex-wrap items-start justify-between gap-x-6 gap-y-3" }, h = {
  key: 0,
  class: "text-heading font-normal text-ink-muted"
}, k = {
  key: 0,
  class: "flex shrink-0 flex-wrap items-center gap-3"
}, p = {
  key: 1,
  class: "mt-4 max-w-measure text-body-lg text-ink-muted"
}, b = /* @__PURE__ */ l({
  __name: "PageHeader",
  props: {
    title: {},
    count: {},
    description: {},
    level: {}
  },
  setup(e) {
    return (n, g) => (t(), s("header", null, [
      n.$slots.breadcrumb ? (t(), s("div", x, [
        i(n.$slots, "breadcrumb")
      ])) : o("", !0),
      c("div", f, [
        (t(), r(d(`h${e.level ?? 1}`), { class: "min-w-0 text-title leading-snug sm:text-title-xl" }, {
          default: m(() => [
            u(a(e.title) + " ", 1),
            e.count !== void 0 ? (t(), s("span", h, a(e.count), 1)) : o("", !0)
          ]),
          _: 1
        })),
        n.$slots.actions ? (t(), s("div", k, [
          i(n.$slots, "actions")
        ])) : o("", !0)
      ]),
      e.description ? (t(), s("p", p, a(e.description), 1)) : o("", !0)
    ]));
  }
});
export {
  b as default
};
