import { defineComponent as d, openBlock as t, createElementBlock as s, createElementVNode as a, renderSlot as f, createTextVNode as o, toDisplayString as i, createVNode as n, normalizeClass as m, unref as c, withCtx as u, createCommentVNode as r } from "vue";
import { Star as x } from "@lucide/vue";
import { stretchedLink as h } from "../../../utils/classes.js";
import g from "../../actions/SmartLink/SmartLink.vue.js";
const b = { class: "relative flex h-full flex-col overflow-hidden rounded-control border border-line bg-surface transition-colors hover:border-line-strong" }, k = { class: "flex h-[98px] items-center justify-center bg-surface-muted text-caption uppercase tracking-widest text-ink-subtle" }, y = { class: "flex flex-1 flex-col p-5" }, p = { class: "text-body-lg font-bold" }, v = {
  key: 0,
  class: "mt-1 text-body text-ink-muted"
}, C = {
  key: 1,
  class: "mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-body-sm"
}, w = {
  key: 0,
  class: "inline-flex items-center gap-1.5"
}, N = {
  key: 1,
  class: "text-ink-muted"
}, B = /* @__PURE__ */ d({
  __name: "ProductCard",
  props: {
    title: {},
    href: {},
    description: {},
    mediaLabel: {},
    rating: {},
    usage: {}
  },
  setup(e) {
    return (l, V) => (t(), s("article", b, [
      a("div", k, [
        f(l.$slots, "media", {}, () => [
          o(i(e.mediaLabel), 1)
        ])
      ]),
      a("div", y, [
        a("h3", p, [
          n(g, {
            href: e.href,
            class: m(c(h))
          }, {
            default: u(() => [
              o(i(e.title), 1)
            ]),
            _: 1
          }, 8, ["href", "class"])
        ]),
        e.description ? (t(), s("p", v, i(e.description), 1)) : r("", !0),
        e.rating || e.usage ? (t(), s("p", C, [
          e.rating ? (t(), s("span", w, [
            n(c(x), {
              class: "size-[18px]",
              "aria-hidden": "true"
            }),
            o(" " + i(e.rating), 1)
          ])) : r("", !0),
          e.usage ? (t(), s("span", N, i(e.usage), 1)) : r("", !0)
        ])) : r("", !0)
      ])
    ]));
  }
});
export {
  B as default
};
