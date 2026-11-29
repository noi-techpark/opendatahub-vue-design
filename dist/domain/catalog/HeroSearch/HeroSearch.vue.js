import { defineComponent as x, useModel as y, useId as g, openBlock as a, createElementBlock as r, createElementVNode as t, normalizeClass as w, unref as s, toDisplayString as i, createCommentVNode as c, withModifiers as k, createVNode as d, withDirectives as v, vModelText as L, withCtx as m, createTextVNode as f, Fragment as S, renderList as q, mergeModels as h } from "vue";
import { Search as M } from "@lucide/vue";
import { container as V } from "../../../utils/classes.js";
import C from "../../../components/actions/Button/Button.vue.js";
import N from "../../../components/actions/PillLink/PillLink.vue.js";
const z = { class: "bg-primary text-primary-on" }, T = {
  key: 0,
  class: "text-eyebrow-lg uppercase tracking-widest"
}, $ = { class: "mt-6 whitespace-pre-line text-display md:text-hero" }, B = {
  key: 1,
  class: "mt-6 max-w-measure text-body-lg md:text-lead"
}, D = ["for"], E = ["id", "placeholder"], I = {
  key: 2,
  class: "mt-7 flex flex-wrap items-center gap-x-3 gap-y-2.5"
}, _ = { class: "text-body font-bold" }, F = ["aria-label"], K = /* @__PURE__ */ x({
  __name: "HeroSearch",
  props: /* @__PURE__ */ h({
    title: {},
    eyebrow: {},
    description: {},
    placeholder: {},
    inputLabel: { default: "Search" },
    submitLabel: { default: "Search" },
    topics: { default: () => [] },
    topicsLabel: { default: "Trending topics" }
  }, {
    query: { default: "" },
    queryModifiers: {}
  }),
  emits: /* @__PURE__ */ h(["submit"], ["update:query"]),
  setup(e, { emit: p }) {
    const n = y(e, "query"), b = p, u = g();
    return (H, o) => (a(), r("section", z, [
      t("div", {
        class: w([s(V), "py-12 md:py-16 lg:py-[72px]"])
      }, [
        e.eyebrow ? (a(), r("p", T, i(e.eyebrow), 1)) : c("", !0),
        t("h1", $, i(e.title), 1),
        e.description ? (a(), r("p", B, i(e.description), 1)) : c("", !0),
        t("form", {
          role: "search",
          class: "mt-8 flex max-w-search items-center gap-2 rounded-control border border-line bg-surface p-1.5 text-ink focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus md:mt-10",
          onSubmit: o[1] || (o[1] = k((l) => b("submit", n.value), ["prevent"]))
        }, [
          t("label", {
            for: s(u),
            class: "sr-only"
          }, i(e.inputLabel), 9, D),
          d(s(M), {
            class: "ml-2 size-6 shrink-0 text-ink-muted",
            "aria-hidden": "true"
          }),
          v(t("input", {
            id: s(u),
            "onUpdate:modelValue": o[0] || (o[0] = (l) => n.value = l),
            type: "search",
            enterkeyhint: "search",
            placeholder: e.placeholder,
            class: "min-h-11 min-w-0 flex-1 appearance-none border-0 bg-transparent px-1 text-body-lg text-ink outline-none placeholder:text-ink-subtle focus:ring-0 md:text-lead"
          }, null, 8, E), [
            [L, n.value]
          ]),
          d(C, {
            type: "submit",
            variant: "accent",
            size: "lg"
          }, {
            default: m(() => [
              f(i(e.submitLabel), 1)
            ]),
            _: 1
          })
        ], 32),
        e.topics.length ? (a(), r("div", I, [
          t("p", _, i(e.topicsLabel), 1),
          t("ul", {
            class: "flex flex-wrap gap-2.5",
            "aria-label": e.topicsLabel
          }, [
            (a(!0), r(S, null, q(e.topics, (l) => (a(), r("li", {
              key: l.label
            }, [
              d(N, {
                href: l.href
              }, {
                default: m(() => [
                  f(i(l.label), 1)
                ]),
                _: 2
              }, 1032, ["href"])
            ]))), 128))
          ], 8, F)
        ])) : c("", !0)
      ], 2)
    ]));
  }
});
export {
  K as default
};
