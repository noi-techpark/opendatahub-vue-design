import { defineComponent as f, openBlock as t, createElementBlock as o, Fragment as a, renderList as d, createElementVNode as l, createVNode as b, normalizeClass as p, unref as _, withCtx as u, createTextVNode as c, toDisplayString as n, createCommentVNode as r, createBlock as x } from "vue";
import { focusRing as m } from "../../../utils/classes.js";
import h from "../../../components/actions/SmartLink/SmartLink.vue.js";
import y from "../../../components/data-display/Tag/Tag.vue.js";
const k = ["aria-label"], g = { class: "flex flex-wrap items-baseline justify-between gap-x-4" }, v = { class: "text-ui font-bold" }, C = {
  key: 0,
  class: "text-body-sm text-ink-muted"
}, w = { class: "mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-caption" }, D = { key: 0 }, I = {
  key: 1,
  class: "text-ink-muted"
}, L = {
  key: 2,
  class: "rounded-control border border-line-strong/40 px-1.5 py-px text-ink-muted"
}, $ = /* @__PURE__ */ f({
  __name: "DatasetRowList",
  props: {
    items: {},
    label: {},
    alsoInLabel: { default: "Also in" },
    singularDistribution: { default: "distribution" },
    pluralDistribution: { default: "distributions" }
  },
  setup(s) {
    return (N, V) => (t(), o("ul", {
      "aria-label": s.label,
      class: "divide-y divide-line overflow-hidden rounded-control border border-line bg-surface"
    }, [
      (t(!0), o(a, null, d(s.items, (e) => (t(), o("li", {
        key: e.id,
        class: "px-3.5 py-3"
      }, [
        l("div", g, [
          l("h3", v, [
            b(h, {
              href: e.href,
              class: p(["rounded-inner hover:underline", _(m)])
            }, {
              default: u(() => [
                c(n(e.title), 1)
              ]),
              _: 2
            }, 1032, ["href", "class"])
          ]),
          e.updated ? (t(), o("p", C, n(e.updated), 1)) : r("", !0)
        ]),
        l("div", w, [
          (t(!0), o(a, null, d(e.tags, (i) => (t(), x(y, {
            key: i.label,
            tone: i.tone
          }, {
            default: u(() => [
              c(n(i.label), 1)
            ]),
            _: 2
          }, 1032, ["tone"]))), 128)),
          e.distributionCount !== void 0 ? (t(), o("strong", D, n(e.distributionCount) + " " + n(e.distributionCount === 1 ? s.singularDistribution : s.pluralDistribution), 1)) : r("", !0),
          e.formats?.length ? (t(), o("span", I, n(e.formats.join(" · ")), 1)) : r("", !0),
          e.alsoIn ? (t(), o("span", L, n(s.alsoInLabel) + " " + n(e.alsoIn), 1)) : r("", !0)
        ])
      ]))), 128))
    ], 8, k));
  }
});
export {
  $ as default
};
