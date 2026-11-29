import { defineComponent as l, useId as r, openBlock as s, createElementBlock as o, unref as d, createElementVNode as a, toDisplayString as n, createCommentVNode as c, renderSlot as m } from "vue";
const b = ["aria-labelledby"], u = { class: "mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1" }, p = ["id"], f = {
  key: 0,
  class: "text-body-sm text-ink-muted"
}, y = /* @__PURE__ */ l({
  __name: "FormSection",
  props: {
    title: {},
    aside: {}
  },
  setup(e) {
    const t = r();
    return (i, x) => (s(), o("section", {
      "aria-labelledby": d(t),
      class: "rounded-control border-1.5 border-dashed border-ink-disabled bg-surface-sunken p-4 sm:px-[21px] sm:py-5"
    }, [
      a("div", u, [
        a("h2", {
          id: d(t),
          class: "text-title-sm"
        }, n(e.title), 9, p),
        e.aside ? (s(), o("p", f, n(e.aside), 1)) : c("", !0)
      ]),
      m(i.$slots, "default")
    ], 8, b));
  }
});
export {
  y as default
};
