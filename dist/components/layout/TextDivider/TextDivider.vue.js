import { defineComponent as l, openBlock as s, createElementBlock as r, createElementVNode as t, renderSlot as o } from "vue";
const a = { class: "flex items-center gap-2.5 text-body-sm text-ink-muted" }, p = /* @__PURE__ */ l({
  __name: "TextDivider",
  setup(i) {
    return (n, e) => (s(), r("div", a, [
      e[0] || (e[0] = t("span", {
        class: "h-px flex-1 bg-line",
        "aria-hidden": "true"
      }, null, -1)),
      t("span", null, [
        o(n.$slots, "default")
      ]),
      e[1] || (e[1] = t("span", {
        class: "h-px flex-1 bg-line",
        "aria-hidden": "true"
      }, null, -1))
    ]));
  }
});
export {
  p as default
};
