import { defineComponent as g, openBlock as t, createElementBlock as s, renderSlot as u, createCommentVNode as a, createElementVNode as i, toDisplayString as l, normalizeClass as m, unref as o, createVNode as d, createTextVNode as f, createBlock as h, withCtx as c, Fragment as x, renderList as p } from "vue";
import { ArrowLeft as y, ChevronDown as k } from "@lucide/vue";
import { DropdownMenuRoot as w, DropdownMenuTrigger as v, DropdownMenuPortal as D, DropdownMenuContent as _, DropdownMenuItem as $ } from "reka-ui";
import { focusRing as b } from "../../../utils/classes.js";
import N from "../../../components/navigation/TabNav/TabNav.vue.js";
const C = {
  key: 0,
  class: "mb-4 text-caption text-ink-muted"
}, L = { class: "flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10" }, M = { class: "min-w-0 flex-1" }, z = {
  key: 0,
  class: "mb-3 flex flex-wrap items-center gap-x-3 gap-y-2"
}, T = { class: "text-title sm:text-display" }, V = {
  key: 1,
  class: "mt-3 max-w-measure text-body-lg text-ink-muted"
}, j = { class: "mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-body" }, B = ["href"], H = ["href", "aria-current"], E = {
  key: 0,
  class: "text-body-sm font-normal text-ink-muted"
}, R = {
  key: 1,
  class: "text-ink-muted"
}, S = {
  key: 0,
  class: "shrink-0 lg:text-right"
}, A = { class: "flex flex-wrap items-start gap-3 lg:justify-end" }, F = {
  key: 0,
  class: "mt-2 text-caption text-ink-muted"
}, O = /* @__PURE__ */ g({
  __name: "DistributionHeader",
  props: {
    title: {},
    description: {},
    datasetTitle: {},
    datasetHref: {},
    siblings: { default: () => [] },
    siblingsLabel: {},
    tabs: {},
    tabsLabel: { default: "Distribution sections" },
    actionsNote: {}
  },
  setup(e) {
    return (n, I) => (t(), s("header", null, [
      n.$slots.breadcrumb ? (t(), s("div", C, [
        u(n.$slots, "breadcrumb")
      ])) : a("", !0),
      i("div", L, [
        i("div", M, [
          n.$slots.badges ? (t(), s("div", z, [
            u(n.$slots, "badges")
          ])) : a("", !0),
          i("h1", T, l(e.title), 1),
          e.description ? (t(), s("p", V, l(e.description), 1)) : a("", !0),
          i("div", j, [
            i("a", {
              href: e.datasetHref,
              class: m(["inline-flex items-center gap-2 font-bold underline-offset-2 hover:underline", o(b)])
            }, [
              d(o(y), {
                class: "size-3.5",
                "aria-hidden": "true"
              }),
              f(" " + l(e.datasetTitle), 1)
            ], 10, B),
            e.siblings.length ? (t(), h(o(w), { key: 0 }, {
              default: c(() => [
                d(o(v), {
                  class: m([
                    "inline-flex h-[30px] items-center gap-2 rounded-control border border-line px-2.5 hover:bg-surface-muted pointer-coarse:min-h-touch",
                    o(b)
                  ])
                }, {
                  default: c(() => [
                    f(l(e.siblingsLabel) + " ", 1),
                    d(o(k), {
                      class: "size-3.5",
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["class"]),
                d(o(D), null, {
                  default: c(() => [
                    d(o(_), {
                      align: "start",
                      "side-offset": 6,
                      class: "z-50 min-w-[260px] rounded-control border border-line bg-surface p-1 shadow-lg"
                    }, {
                      default: c(() => [
                        (t(!0), s(x, null, p(e.siblings, (r) => (t(), h(o($), {
                          key: r.href,
                          "as-child": ""
                        }, {
                          default: c(() => [
                            i("a", {
                              href: r.href,
                              "aria-current": r.current ? "page" : void 0,
                              class: m([
                                "flex min-h-touch items-center justify-between gap-6 rounded-inner px-3 py-2 text-body outline-none data-[highlighted]:bg-surface-muted",
                                r.current ? "font-bold" : ""
                              ])
                            }, [
                              f(l(r.label) + " ", 1),
                              r.aside ? (t(), s("span", E, l(r.aside), 1)) : a("", !0)
                            ], 10, H)
                          ]),
                          _: 2
                        }, 1024))), 128))
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : a("", !0),
            n.$slots.meta ? (t(), s("span", R, [
              u(n.$slots, "meta")
            ])) : a("", !0)
          ])
        ]),
        n.$slots.actions ? (t(), s("div", S, [
          i("div", A, [
            u(n.$slots, "actions")
          ]),
          e.actionsNote ? (t(), s("p", F, l(e.actionsNote), 1)) : a("", !0)
        ])) : a("", !0)
      ]),
      e.tabs?.length ? (t(), h(N, {
        key: 1,
        class: "mt-6",
        items: e.tabs,
        label: e.tabsLabel
      }, null, 8, ["items", "label"])) : a("", !0)
    ]));
  }
});
export {
  O as default
};
