import { defineComponent as l, openBlock as n, createElementBlock as t, toDisplayString as r, createCommentVNode as s, renderSlot as a } from "vue";
const c = { class: "ml-1 inline-flex shrink-0 items-center self-center rounded-control bg-environment px-3 py-1 text-sm text-environment-on" }, i = {
  key: 0,
  class: "sr-only"
}, d = /* @__PURE__ */ l({
  __name: "EnvironmentTag",
  props: {
    label: {}
  },
  setup(e) {
    return (o, m) => (n(), t("span", c, [
      e.label ? (n(), t("span", i, r(e.label) + ": ", 1)) : s("", !0),
      a(o.$slots, "default")
    ]));
  }
});
export {
  d as default
};
