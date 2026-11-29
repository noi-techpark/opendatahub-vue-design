import { defineComponent as i, openBlock as t, createElementBlock as n, createElementVNode as a, createVNode as r, unref as c, toDisplayString as s, createCommentVNode as o, normalizeClass as m } from "vue";
import { KeyRound as d } from "@lucide/vue";
const l = { class: "flex items-start justify-between gap-3" }, u = { class: "min-w-0" }, f = { class: "flex items-center gap-2 text-body font-bold" }, x = { class: "min-w-0 break-words" }, g = {
  key: 0,
  class: "mt-1 text-caption text-danger"
}, _ = /* @__PURE__ */ i({
  __name: "TokenRow",
  props: {
    name: {},
    meta: {},
    metaTone: {},
    warning: {}
  },
  setup(e) {
    return (h, k) => (t(), n("div", l, [
      a("div", u, [
        a("div", f, [
          r(c(d), {
            class: "size-4 shrink-0",
            "aria-hidden": "true"
          }),
          a("span", x, s(e.name), 1)
        ]),
        e.warning ? (t(), n("p", g, s(e.warning), 1)) : o("", !0)
      ]),
      e.meta ? (t(), n("span", {
        key: 0,
        class: m(["shrink-0 text-body", e.metaTone === "danger" ? "text-danger" : "text-ink-muted"])
      }, s(e.meta), 3)) : o("", !0)
    ]));
  }
});
export {
  _ as default
};
