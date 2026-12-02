import { defineComponent as c, openBlock as i, createElementBlock as o, createElementVNode as r, toDisplayString as t, createCommentVNode as n, createVNode as s, normalizeClass as l, unref as a, withCtx as d, createTextVNode as m } from "vue";
import { ArrowRight as f } from "@lucide/vue";
import { stretchedLink as p } from "../../../utils/classes.js";
import h from "../../actions/SmartLink/SmartLink.vue.js";
const u = { class: "relative flex h-full flex-col rounded-control bg-primary p-5 text-primary-on md:p-[21px]" }, x = { class: "text-tag uppercase tracking-widest" }, _ = { class: "mt-3 text-title-md" }, g = {
  key: 0,
  class: "mt-4 text-body"
}, k = { class: "mt-auto pt-6 text-eyebrow-lg uppercase tracking-widest" }, L = /* @__PURE__ */ c({
  __name: "UseCaseCard",
  props: {
    eyebrow: {},
    title: {},
    description: {},
    href: {},
    linkLabel: {}
  },
  setup(e) {
    return (y, b) => (i(), o("article", u, [
      r("p", x, t(e.eyebrow), 1),
      r("h3", _, t(e.title), 1),
      e.description ? (i(), o("p", g, t(e.description), 1)) : n("", !0),
      r("p", k, [
        s(h, {
          href: e.href,
          class: l([a(p), "inline-flex items-center gap-1.5"])
        }, {
          default: d(() => [
            m(t(e.linkLabel) + " ", 1),
            s(a(f), {
              class: "size-3.5",
              "aria-hidden": "true"
            })
          ]),
          _: 1
        }, 8, ["href", "class"])
      ])
    ]));
  }
});
export {
  L as default
};
