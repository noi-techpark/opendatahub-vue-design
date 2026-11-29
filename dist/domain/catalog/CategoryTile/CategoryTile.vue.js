import { defineComponent as s, computed as a, openBlock as r, createElementBlock as i, createElementVNode as t, toDisplayString as o, createVNode as c, normalizeClass as d, unref as u, withCtx as f, createTextVNode as m, createCommentVNode as b } from "vue";
import { stretchedLink as h } from "../../../utils/classes.js";
import x from "../../../components/actions/SmartLink/SmartLink.vue.js";
const p = { class: "relative flex h-full min-h-[120px] flex-col justify-between gap-6 rounded-control border border-line bg-surface p-5 transition-colors hover:border-line-strong" }, _ = {
  class: "inline-flex size-9 items-center justify-center rounded-control bg-surface-muted text-body-lg font-bold",
  "aria-hidden": "true"
}, g = { class: "text-title-sm" }, v = {
  key: 0,
  class: "text-body text-ink-muted"
}, V = /* @__PURE__ */ s({
  __name: "CategoryTile",
  props: {
    title: {},
    href: {},
    countLabel: {},
    abbreviation: {}
  },
  setup(e) {
    const n = e, l = a(() => n.abbreviation ?? n.title.slice(0, 2));
    return (y, k) => (r(), i("div", p, [
      t("span", _, o(l.value), 1),
      t("div", null, [
        t("h3", g, [
          c(x, {
            href: e.href,
            class: d(u(h))
          }, {
            default: f(() => [
              m(o(e.title), 1)
            ]),
            _: 1
          }, 8, ["href", "class"])
        ]),
        e.countLabel ? (r(), i("p", v, o(e.countLabel), 1)) : b("", !0)
      ])
    ]));
  }
});
export {
  V as default
};
