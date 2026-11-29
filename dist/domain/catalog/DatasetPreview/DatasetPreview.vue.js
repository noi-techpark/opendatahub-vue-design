import { defineComponent as v, useId as L, computed as w, openBlock as i, createElementBlock as l, unref as c, createElementVNode as a, createVNode as n, withCtx as o, createTextVNode as d, toDisplayString as t, createCommentVNode as u, Fragment as b, renderList as h } from "vue";
import { ChevronLeft as $, ChevronRight as C, X as p, TriangleAlert as z } from "@lucide/vue";
import f from "../../../components/actions/Button/Button.vue.js";
import g from "../../../components/data-display/Tag/Tag.vue.js";
const N = ["aria-labelledby"], P = { class: "flex items-center justify-between gap-3" }, B = { class: "flex items-center gap-2" }, V = {
  key: 0,
  class: "ml-1 text-body text-ink-muted"
}, D = { class: "text-eyebrow uppercase text-ink-muted" }, F = ["id"], I = {
  key: 0,
  class: "mt-3 flex flex-wrap gap-1.5"
}, O = {
  key: 1,
  class: "mt-3 text-ui text-ink-muted"
}, R = {
  key: 0,
  class: "grid grid-cols-2 gap-x-6 gap-y-3.5 border-y border-line py-4"
}, j = { class: "text-body-sm text-ink-muted" }, A = { class: "text-ui font-bold" }, E = { key: 1 }, Q = { class: "flex flex-wrap items-baseline justify-between gap-x-4" }, T = { class: "text-body-lg font-bold" }, q = {
  key: 0,
  class: "text-body-sm text-ink-muted"
}, S = { class: "mt-3 divide-y divide-line rounded-control border border-line" }, X = { class: "text-body font-bold" }, G = {
  key: 0,
  class: "col-span-2 inline-flex items-center gap-1 text-body-sm font-bold text-warning sm:col-span-1"
}, H = {
  key: 1,
  class: "col-span-2 text-body-sm text-ink-muted sm:col-span-1"
}, J = {
  key: 0,
  class: "mt-3 text-body-sm text-ink-muted"
}, Y = /* @__PURE__ */ v({
  __name: "DatasetPreview",
  props: {
    title: {},
    category: {},
    href: {},
    description: {},
    tags: { default: () => [] },
    facts: { default: () => [] },
    distributions: { default: () => [] },
    position: {},
    total: {},
    hasPrevious: { type: Boolean, default: !0 },
    hasNext: { type: Boolean, default: !0 },
    kindLabel: { default: "Dataset" },
    previousLabel: { default: "Previous" },
    nextLabel: { default: "Next" },
    closeLabel: { default: "Close" },
    openLabel: { default: "Open dataset" },
    positionOfLabel: { default: "of" },
    noQualityRuleLabel: { default: "No quality rule" },
    distributionsLabel: { type: Function, default: (e) => `${e} ${e === 1 ? "distribution" : "distributions"}` },
    issuesLabel: { type: Function, default: (e) => e === 1 ? "1 with a known issue" : `${e} with known issues` },
    note: { default: "API, embed and download are on the dataset page." }
  },
  emits: ["previous", "next", "close"],
  setup(e) {
    const k = e, x = L(), y = w(() => k.distributions.filter((m) => m.issue).length);
    return (m, r) => (i(), l("section", {
      "aria-labelledby": c(x),
      class: "flex flex-col gap-6 p-4 sm:p-6"
    }, [
      a("div", P, [
        a("div", B, [
          n(f, {
            size: "sm",
            disabled: !e.hasPrevious,
            onClick: r[0] || (r[0] = (s) => m.$emit("previous"))
          }, {
            leading: o(() => [
              n(c($), {
                class: "size-3.5",
                "aria-hidden": "true"
              })
            ]),
            default: o(() => [
              d(" " + t(e.previousLabel), 1)
            ]),
            _: 1
          }, 8, ["disabled"]),
          n(f, {
            size: "sm",
            disabled: !e.hasNext,
            onClick: r[1] || (r[1] = (s) => m.$emit("next"))
          }, {
            trailing: o(() => [
              n(c(C), {
                class: "size-3.5",
                "aria-hidden": "true"
              })
            ]),
            default: o(() => [
              d(t(e.nextLabel) + " ", 1)
            ]),
            _: 1
          }, 8, ["disabled"]),
          e.position !== void 0 && e.total !== void 0 ? (i(), l("p", V, t(e.position) + " " + t(e.positionOfLabel) + " " + t(e.total), 1)) : u("", !0)
        ]),
        n(f, {
          variant: "ghost",
          size: "sm",
          onClick: r[2] || (r[2] = (s) => m.$emit("close"))
        }, {
          trailing: o(() => [
            n(c(p), {
              class: "size-[18px]",
              "aria-hidden": "true"
            })
          ]),
          default: o(() => [
            d(t(e.closeLabel) + " ", 1)
          ]),
          _: 1
        })
      ]),
      a("header", null, [
        a("p", D, t(e.kindLabel) + " · " + t(e.category), 1),
        a("h2", {
          id: c(x),
          class: "mt-2 text-title md:text-title-lg"
        }, t(e.title), 9, F),
        e.tags.length ? (i(), l("ul", I, [
          (i(!0), l(b, null, h(e.tags, (s) => (i(), l("li", {
            key: s.label
          }, [
            n(g, {
              tone: s.tone
            }, {
              default: o(() => [
                d(t(s.label), 1)
              ]),
              _: 2
            }, 1032, ["tone"])
          ]))), 128))
        ])) : u("", !0),
        e.description ? (i(), l("p", O, t(e.description), 1)) : u("", !0)
      ]),
      e.facts.length ? (i(), l("dl", R, [
        (i(!0), l(b, null, h(e.facts, (s) => (i(), l("div", {
          key: s.label
        }, [
          a("dt", j, t(s.label), 1),
          a("dd", A, t(s.value), 1)
        ]))), 128))
      ])) : u("", !0),
      e.distributions.length ? (i(), l("div", E, [
        a("div", Q, [
          a("h3", T, t(e.distributionsLabel(e.distributions.length)), 1),
          y.value ? (i(), l("p", q, t(e.issuesLabel(y.value)), 1)) : u("", !0)
        ]),
        a("ul", S, [
          (i(!0), l(b, null, h(e.distributions, (s) => (i(), l("li", {
            key: s.id,
            class: "grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto_150px]"
          }, [
            a("span", X, t(s.name), 1),
            n(g, { tone: "muted" }, {
              default: o(() => [
                d(t(s.format), 1)
              ]),
              _: 2
            }, 1024),
            s.issue ? (i(), l("span", G, [
              n(c(z), {
                class: "size-3.5 shrink-0",
                "aria-hidden": "true"
              }),
              d(" " + t(s.issue), 1)
            ])) : (i(), l("span", H, t(e.noQualityRuleLabel), 1))
          ]))), 128))
        ])
      ])) : u("", !0),
      a("div", null, [
        n(f, {
          variant: "accent",
          size: "lg",
          href: e.href
        }, {
          default: o(() => [
            d(t(e.openLabel), 1)
          ]),
          _: 1
        }, 8, ["href"]),
        e.note ? (i(), l("p", J, t(e.note), 1)) : u("", !0)
      ])
    ], 8, N));
  }
});
export {
  Y as default
};
