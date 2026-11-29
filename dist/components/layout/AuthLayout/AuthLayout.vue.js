import { defineComponent as n, openBlock as l, createElementBlock as r, createElementVNode as e, renderSlot as s, unref as a, toDisplayString as c, createCommentVNode as m } from "vue";
import i from "../../../assets/odh-logo.svg.js";
const d = { class: "flex min-h-dvh items-start justify-center bg-surface sm:bg-surface-muted sm:px-4 sm:py-10" }, p = { class: "w-full max-w-[460px] bg-surface px-5 py-8 sm:rounded-control sm:border sm:border-line sm:px-9 sm:py-9" }, u = ["src", "alt"], f = { class: "mb-[18px] text-title-lg" }, h = { class: "flex flex-col gap-[18px]" }, g = {
  key: 0,
  class: "mt-[18px] text-center text-body"
}, y = /* @__PURE__ */ n({
  __name: "AuthLayout",
  props: {
    title: {},
    logoAlt: { default: "Open Data Hub" }
  },
  setup(o) {
    return (t, x) => (l(), r("main", d, [
      e("div", p, [
        s(t.$slots, "logo", {}, () => [
          e("img", {
            src: a(i),
            alt: o.logoAlt,
            width: "35",
            height: "35",
            class: "mb-5"
          }, null, 8, u)
        ]),
        e("h1", f, c(o.title), 1),
        e("div", h, [
          s(t.$slots, "default")
        ]),
        t.$slots.footer ? (l(), r("p", g, [
          s(t.$slots, "footer")
        ])) : m("", !0)
      ])
    ]));
  }
});
export {
  y as default
};
