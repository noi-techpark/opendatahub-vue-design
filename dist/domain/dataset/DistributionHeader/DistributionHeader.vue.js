import { defineComponent as x, openBlock as t, createElementBlock as s, renderSlot as u, createCommentVNode as a, createElementVNode as c, toDisplayString as l, createVNode as i, normalizeClass as m, unref as n, withCtx as d, createTextVNode as f, createBlock as h, Fragment as p, renderList as y } from "vue";
import { ArrowLeft as k, ChevronDown as w } from "@lucide/vue";
import { DropdownMenuRoot as v, DropdownMenuTrigger as $, DropdownMenuPortal as D, DropdownMenuContent as _, DropdownMenuItem as N } from "reka-ui";
import { focusRing as b } from "../../../utils/classes.js";
import g from "../../../components/actions/SmartLink/SmartLink.vue.js";
import C from "../../../components/navigation/TabNav/TabNav.vue.js";
const L = {
  key: 0,
  class: "mb-4 text-caption text-ink-muted"
}, M = { class: "flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10" }, z = { class: "min-w-0 flex-1" }, T = {
  key: 0,
  class: "mb-3 flex flex-wrap items-center gap-x-3 gap-y-2"
}, V = { class: "text-title sm:text-display" }, j = {
  key: 1,
  class: "mt-3 max-w-measure text-body-lg text-ink-muted"
}, B = { class: "mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-body" }, H = {
  key: 0,
  class: "text-body-sm font-normal text-ink-muted"
}, E = {
  key: 1,
  class: "text-ink-muted"
}, R = {
  key: 0,
  class: "shrink-0 lg:text-right"
}, S = { class: "flex flex-wrap items-start gap-3 lg:justify-end" }, A = {
  key: 0,
  class: "mt-2 text-caption text-ink-muted"
}, O = /* @__PURE__ */ x({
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
    return (o, F) => (t(), s("header", null, [
      o.$slots.breadcrumb ? (t(), s("div", L, [
        u(o.$slots, "breadcrumb")
      ])) : a("", !0),
      c("div", M, [
        c("div", z, [
          o.$slots.badges ? (t(), s("div", T, [
            u(o.$slots, "badges")
          ])) : a("", !0),
          c("h1", V, l(e.title), 1),
          e.description ? (t(), s("p", j, l(e.description), 1)) : a("", !0),
          c("div", B, [
            i(g, {
              href: e.datasetHref,
              class: m(["inline-flex items-center gap-2 font-bold underline-offset-2 hover:underline", n(b)])
            }, {
              default: d(() => [
                i(n(k), {
                  class: "size-3.5",
                  "aria-hidden": "true"
                }),
                f(" " + l(e.datasetTitle), 1)
              ]),
              _: 1
            }, 8, ["href", "class"]),
            e.siblings.length ? (t(), h(n(v), { key: 0 }, {
              default: d(() => [
                i(n($), {
                  class: m([
                    "inline-flex h-[30px] items-center gap-2 rounded-control border border-line px-2.5 hover:bg-surface-muted pointer-coarse:min-h-touch",
                    n(b)
                  ])
                }, {
                  default: d(() => [
                    f(l(e.siblingsLabel) + " ", 1),
                    i(n(w), {
                      class: "size-3.5",
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 1
                }, 8, ["class"]),
                i(n(D), null, {
                  default: d(() => [
                    i(n(_), {
                      align: "start",
                      "side-offset": 6,
                      class: "z-50 min-w-[260px] rounded-control border border-line bg-surface p-1 shadow-lg"
                    }, {
                      default: d(() => [
                        (t(!0), s(p, null, y(e.siblings, (r) => (t(), h(n(N), {
                          key: r.href,
                          "as-child": ""
                        }, {
                          default: d(() => [
                            i(g, {
                              href: r.href,
                              "aria-current": r.current ? "page" : void 0,
                              class: m([
                                "flex min-h-touch items-center justify-between gap-6 rounded-inner px-3 py-2 text-body outline-none data-[highlighted]:bg-surface-muted",
                                r.current ? "font-bold" : ""
                              ])
                            }, {
                              default: d(() => [
                                f(l(r.label) + " ", 1),
                                r.aside ? (t(), s("span", H, l(r.aside), 1)) : a("", !0)
                              ]),
                              _: 2
                            }, 1032, ["href", "aria-current", "class"])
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
            o.$slots.meta ? (t(), s("span", E, [
              u(o.$slots, "meta")
            ])) : a("", !0)
          ])
        ]),
        o.$slots.actions ? (t(), s("div", R, [
          c("div", S, [
            u(o.$slots, "actions")
          ]),
          e.actionsNote ? (t(), s("p", A, l(e.actionsNote), 1)) : a("", !0)
        ])) : a("", !0)
      ]),
      e.tabs?.length ? (t(), h(C, {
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
