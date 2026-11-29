import { defineComponent as d, openBlock as t, createElementBlock as a, createElementVNode as i, renderSlot as f, createTextVNode as n, toDisplayString as r, createVNode as o, normalizeClass as m, unref as l, withCtx as u, createCommentVNode as s } from "vue";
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
}, z = /* @__PURE__ */ d({
  __name: "ProductCard",
  props: {
    title: {},
    href: {},
    description: {},
    mediaLabel: {},
    rating: {},
    usage: {},
    external: { type: Boolean }
  },
  setup(e) {
    return (c, V) => (t(), a("article", b, [
      i("div", k, [
        f(c.$slots, "media", {}, () => [
          n(r(e.mediaLabel), 1)
        ])
      ]),
      i("div", y, [
        i("h3", p, [
          o(g, {
            href: e.href,
            target: e.external ? "_blank" : void 0,
            class: m(l(h))
          }, {
            default: u(() => [
              n(r(e.title), 1)
            ]),
            _: 1
          }, 8, ["href", "target", "class"])
        ]),
        e.description ? (t(), a("p", v, r(e.description), 1)) : s("", !0),
        e.rating || e.usage ? (t(), a("p", C, [
          e.rating ? (t(), a("span", w, [
            o(l(x), {
              class: "size-[18px]",
              "aria-hidden": "true"
            }),
            n(" " + r(e.rating), 1)
          ])) : s("", !0),
          e.usage ? (t(), a("span", N, r(e.usage), 1)) : s("", !0)
        ])) : s("", !0)
      ])
    ]));
  }
});
export {
  z as default
};
