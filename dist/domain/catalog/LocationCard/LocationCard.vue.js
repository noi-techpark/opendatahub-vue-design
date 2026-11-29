import { defineComponent as c, openBlock as n, createElementBlock as o, createElementVNode as r, toDisplayString as t, createCommentVNode as s, createTextVNode as i, createBlock as a, normalizeClass as l, unref as d, withCtx as u } from "vue";
import { focusRing as m } from "../../../utils/classes.js";
import f from "../../../components/actions/SmartLink/SmartLink.vue.js";
const h = { class: "flex gap-3 rounded-control border border-line bg-surface p-3.5" }, x = {
  class: "inline-flex size-10 shrink-0 items-center justify-center rounded-full border-1.5 border-ink text-title-sm",
  "aria-hidden": "true"
}, k = { class: "min-w-0" }, b = { class: "text-ui font-bold" }, y = {
  key: 0,
  class: "text-body-sm text-ink-muted"
}, C = {
  key: 1,
  class: "mt-1 text-caption text-ink-muted"
}, _ = {
  key: 1,
  class: "text-ink"
}, V = /* @__PURE__ */ c({
  __name: "LocationCard",
  props: {
    title: {},
    initial: {},
    meta: {},
    source: {},
    sourceHref: {},
    sourceLabel: {}
  },
  setup(e) {
    return (g, B) => (n(), o("article", h, [
      r("span", x, t(e.initial), 1),
      r("div", k, [
        r("h3", b, t(e.title), 1),
        e.meta ? (n(), o("p", y, t(e.meta), 1)) : s("", !0),
        e.source ? (n(), o("p", C, [
          i(t(e.sourceLabel ?? "From") + " ", 1),
          e.sourceHref ? (n(), a(f, {
            key: 0,
            href: e.sourceHref,
            class: l(["rounded-inner text-ink underline-offset-2 hover:underline", d(m)])
          }, {
            default: u(() => [
              i(t(e.source), 1)
            ]),
            _: 1
          }, 8, ["href", "class"])) : (n(), o("span", _, t(e.source), 1))
        ])) : s("", !0)
      ])
    ]));
  }
});
export {
  V as default
};
