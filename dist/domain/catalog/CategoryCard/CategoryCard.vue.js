import { defineComponent as b, computed as m, openBlock as a, createElementBlock as l, createElementVNode as o, toDisplayString as t, createVNode as i, normalizeClass as f, unref as c, withCtx as x, createTextVNode as d, createCommentVNode as n, Fragment as h, renderList as p } from "vue";
import { ArrowRight as g } from "@lucide/vue";
import { stretchedLink as y } from "../../../utils/classes.js";
import k from "../../../components/actions/SmartLink/SmartLink.vue.js";
const L = { class: "relative flex h-full flex-col rounded-control border border-line bg-surface p-5 transition-colors hover:border-line-strong" }, _ = { class: "flex items-center justify-between gap-3" }, v = {
  class: "inline-flex size-9 items-center justify-center rounded-control bg-surface-muted text-body-lg font-bold",
  "aria-hidden": "true"
}, w = { class: "text-eyebrow uppercase text-ink-muted" }, C = { class: "mt-3.5 text-title-md" }, I = {
  key: 0,
  class: "text-body text-ink-muted"
}, N = ["aria-label"], V = { class: "min-w-0" }, j = {
  key: 0,
  class: "shrink-0 rounded-control border border-line-strong/40 px-1.5 py-px text-caption text-ink-muted"
}, z = {
  class: "mt-auto inline-flex items-center gap-1.5 pt-5 text-body font-bold",
  "aria-hidden": "true"
}, R = /* @__PURE__ */ b({
  __name: "CategoryCard",
  props: {
    title: {},
    href: {},
    dataspace: {},
    countLabel: {},
    examples: { default: () => [] },
    abbreviation: {},
    openLabel: { default: "Open category" },
    alsoInLabel: { default: "Also in" },
    examplesLabel: { default: "Example datasets" }
  },
  setup(e) {
    const r = e, u = m(() => r.abbreviation ?? r.title.slice(0, 2));
    return (E, A) => (a(), l("article", L, [
      o("div", _, [
        o("span", v, t(u.value), 1),
        o("p", w, t(e.dataspace), 1)
      ]),
      o("h3", C, [
        i(k, {
          href: e.href,
          class: f(c(y))
        }, {
          default: x(() => [
            d(t(e.title), 1)
          ]),
          _: 1
        }, 8, ["href", "class"])
      ]),
      e.countLabel ? (a(), l("p", I, t(e.countLabel), 1)) : n("", !0),
      e.examples.length ? (a(), l("ul", {
        key: 1,
        "aria-label": e.examplesLabel,
        class: "mt-3.5 flex flex-col gap-1.5 border-t border-line pt-3.5 text-body"
      }, [
        (a(!0), l(h, null, p(e.examples, (s) => (a(), l("li", {
          key: s.label,
          class: "flex min-h-[21.5px] items-center justify-between gap-3"
        }, [
          o("span", V, t(s.label), 1),
          s.alsoIn ? (a(), l("span", j, t(e.alsoInLabel) + " " + t(s.alsoIn), 1)) : n("", !0)
        ]))), 128))
      ], 8, N)) : n("", !0),
      o("p", z, [
        d(t(e.openLabel) + " ", 1),
        i(c(g), { class: "size-3.5" })
      ])
    ]));
  }
});
export {
  R as default
};
