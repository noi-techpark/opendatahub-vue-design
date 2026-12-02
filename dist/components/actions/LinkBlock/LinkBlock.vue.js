import { defineComponent as s, openBlock as t, createElementBlock as a, toDisplayString as n, createCommentVNode as i, createElementVNode as r, normalizeClass as c, createVNode as o, createSlots as d, withCtx as l, unref as m } from "vue";
import { ArrowUpRight as f } from "@lucide/vue";
import h from "../Button/Button.vue.js";
const u = { class: "flex h-full min-h-0 flex-col gap-3 p-4" }, k = {
  key: 0,
  class: "min-w-0 whitespace-pre-line break-words text-body"
}, x = { class: "truncate" }, b = {
  key: 1,
  class: "min-w-0 break-words text-body-sm text-ink-muted"
}, B = /* @__PURE__ */ s({
  __name: "LinkBlock",
  props: {
    label: {},
    href: {},
    description: {},
    note: {},
    external: { type: Boolean, default: !0 }
  },
  setup(e) {
    return (p, w) => (t(), a("div", u, [
      e.description ? (t(), a("p", k, n(e.description), 1)) : i("", !0),
      r("div", {
        class: c(e.description ? "mt-auto" : "")
      }, [
        o(h, {
          variant: "primary",
          href: e.href,
          disabled: !e.href,
          class: "max-w-full"
        }, d({
          default: l(() => [
            r("span", x, n(e.label), 1)
          ]),
          _: 2
        }, [
          e.external ? {
            name: "trailing",
            fn: l(() => [
              o(m(f), {
                class: "size-4 shrink-0",
                "aria-hidden": "true"
              })
            ]),
            key: "0"
          } : void 0
        ]), 1032, ["href", "disabled"])
      ], 2),
      e.note ? (t(), a("p", b, n(e.note), 1)) : i("", !0)
    ]));
  }
});
export {
  B as default
};
