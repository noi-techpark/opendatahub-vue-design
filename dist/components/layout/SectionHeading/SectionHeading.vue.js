import { defineComponent as a, openBlock as t, createElementBlock as i, createElementVNode as c, toDisplayString as n, createCommentVNode as o, createBlock as l, resolveDynamicComponent as d, withCtx as r, createTextVNode as m, renderSlot as u } from "vue";
const x = { class: "flex flex-wrap items-end justify-between gap-x-6 gap-y-2" }, h = { class: "min-w-0" }, y = {
  key: 0,
  class: "mb-2 text-eyebrow-lg uppercase tracking-widest text-accent"
}, w = {
  key: 1,
  class: "mt-2 max-w-measure whitespace-pre-line text-body-lg text-ink-muted"
}, f = {
  key: 0,
  class: "shrink-0 pb-1 text-ui font-bold"
}, b = /* @__PURE__ */ a({
  __name: "SectionHeading",
  props: {
    title: {},
    eyebrow: {},
    description: {},
    level: { default: 2 },
    headingId: {}
  },
  setup(e) {
    return (s, g) => (t(), i("div", x, [
      c("div", h, [
        e.eyebrow ? (t(), i("p", y, n(e.eyebrow), 1)) : o("", !0),
        (t(), l(d(`h${e.level}`), {
          id: e.headingId,
          class: "text-title md:text-title-lg"
        }, {
          default: r(() => [
            m(n(e.title), 1)
          ]),
          _: 1
        }, 8, ["id"])),
        e.description ? (t(), i("p", w, n(e.description), 1)) : o("", !0)
      ]),
      s.$slots.action ? (t(), i("div", f, [
        u(s.$slots, "action")
      ])) : o("", !0)
    ]));
  }
});
export {
  b as default
};
