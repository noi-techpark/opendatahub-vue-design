import { defineComponent as n, openBlock as a, createElementBlock as i, createElementVNode as r, toDisplayString as t, createCommentVNode as l, createVNode as o, normalizeClass as c, unref as s, withCtx as d, createTextVNode as m } from "vue";
import { ArrowRight as f } from "@lucide/vue";
import { stretchedLink as p } from "../../../utils/classes.js";
import h from "../../actions/SmartLink/SmartLink.vue.js";
const x = { class: "relative flex h-full flex-col rounded-control bg-primary p-5 text-primary-on md:p-[21px]" }, u = { class: "text-tag uppercase tracking-widest" }, g = { class: "mt-3 text-title-md" }, k = {
  key: 0,
  class: "mt-4 text-body"
}, y = { class: "mt-auto pt-6 text-eyebrow-lg uppercase tracking-widest" }, B = /* @__PURE__ */ n({
  __name: "UseCaseCard",
  props: {
    eyebrow: {},
    title: {},
    description: {},
    href: {},
    linkLabel: {},
    external: { type: Boolean }
  },
  setup(e) {
    return (b, _) => (a(), i("article", x, [
      r("p", u, t(e.eyebrow), 1),
      r("h3", g, t(e.title), 1),
      e.description ? (a(), i("p", k, t(e.description), 1)) : l("", !0),
      r("p", y, [
        o(h, {
          href: e.href,
          target: e.external ? "_blank" : void 0,
          class: c([s(p), "inline-flex items-center gap-1.5"])
        }, {
          default: d(() => [
            m(t(e.linkLabel) + " ", 1),
            o(s(f), {
              class: "size-3.5",
              "aria-hidden": "true"
            })
          ]),
          _: 1
        }, 8, ["href", "target", "class"])
      ])
    ]));
  }
});
export {
  B as default
};
