import { defineComponent as u, openBlock as t, createElementBlock as a, normalizeClass as f, createElementVNode as s, createTextVNode as r, toDisplayString as l, createCommentVNode as c, createBlock as d, withCtx as m, Fragment as i, renderList as x, unref as o } from "vue";
import { Check as h, X as b } from "@lucide/vue";
import k from "../../../components/data-display/Tag/Tag.vue.js";
const y = ["aria-current"], g = { class: "flex min-h-[26px] items-start justify-between gap-3" }, p = { class: "text-title-sm" }, _ = {
  key: 0,
  class: "text-body font-normal text-ink-muted"
}, v = { class: "mt-4 flex flex-col gap-[5px] text-body" }, L = { class: "text-ink-muted" }, C = { class: "flex items-center gap-1 text-right" }, B = { class: "sr-only" }, N = { key: 2 }, T = /* @__PURE__ */ u({
  __name: "TierCard",
  props: {
    name: {},
    price: {},
    rows: {},
    current: { type: Boolean },
    currentLabel: { default: "Your level" },
    includedLabel: { default: "Included" },
    notIncludedLabel: { default: "Not included" }
  },
  setup(e) {
    return (z, I) => (t(), a("section", {
      "aria-current": e.current ? "true" : void 0,
      class: f([
        "flex h-full flex-col rounded-control p-5",
        e.current ? "border-2 border-line-strong bg-surface p-[19px]" : "border border-line bg-surface-sunken"
      ])
    }, [
      s("header", g, [
        s("h3", p, [
          r(l(e.name) + " ", 1),
          e.price ? (t(), a("span", _, "(" + l(e.price) + ")", 1)) : c("", !0)
        ]),
        e.current ? (t(), d(k, {
          key: 0,
          tone: "dark",
          class: "shrink-0"
        }, {
          default: m(() => [
            r(l(e.currentLabel), 1)
          ]),
          _: 1
        })) : c("", !0)
      ]),
      s("dl", v, [
        (t(!0), a(i, null, x(e.rows, (n) => (t(), a("div", {
          key: n.label,
          class: "flex items-baseline justify-between gap-4"
        }, [
          s("dt", L, l(n.label), 1),
          s("dd", C, [
            typeof n.value == "boolean" ? (t(), a(i, { key: 0 }, [
              n.value ? (t(), d(o(h), {
                key: 0,
                class: "size-4",
                "stroke-width": 2.5,
                "aria-hidden": "true"
              })) : (t(), d(o(b), {
                key: 1,
                class: "size-4",
                "aria-hidden": "true"
              })),
              s("span", B, l(n.value ? e.includedLabel : e.notIncludedLabel), 1),
              n.suffix ? (t(), a("span", N, l(n.suffix), 1)) : c("", !0)
            ], 64)) : (t(), a(i, { key: 1 }, [
              r(l(n.value), 1)
            ], 64))
          ])
        ]))), 128))
      ])
    ], 10, y));
  }
});
export {
  T as default
};
