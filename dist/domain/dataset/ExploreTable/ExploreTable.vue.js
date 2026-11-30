import { defineComponent as m, openBlock as t, createElementBlock as r, createElementVNode as o, normalizeClass as n, unref as b, toDisplayString as i, Fragment as c, renderList as y, createVNode as u, createCommentVNode as d, createBlock as x, renderSlot as p, createTextVNode as g } from "vue";
import { wrapAnywhere as h } from "../../../utils/classes.js";
import k from "../../../components/data-display/Histogram/Histogram.vue.js";
import w from "../TypeBadge/TypeBadge.vue.js";
const v = { class: "overflow-hidden rounded-control border border-line bg-surface" }, _ = ["aria-label"], $ = { class: "sr-only" }, N = { class: "align-top" }, V = {
  key: 0,
  class: "whitespace-nowrap"
}, z = { key: 0 }, B = ["colspan"], C = {
  key: 0,
  class: "flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-body text-ink-muted"
}, A = /* @__PURE__ */ m({
  __name: "ExploreTable",
  props: {
    columns: {},
    rows: {},
    rowKey: {},
    caption: {}
  },
  setup(s) {
    return (a, E) => (t(), r("div", v, [
      o("div", {
        class: "overflow-x-auto overflow-y-hidden",
        tabindex: "0",
        role: "region",
        "aria-label": s.caption
      }, [
        o("table", {
          class: n(["w-full min-w-[860px] border-collapse text-left", b(h)])
        }, [
          o("caption", $, i(s.caption), 1),
          o("thead", null, [
            o("tr", N, [
              (t(!0), r(c, null, y(s.columns, (e, l) => (t(), r("th", {
                key: e.key,
                scope: "col",
                class: n([
                  "bg-surface-muted px-4 pb-3 pt-3.5 font-normal",
                  l === 0 ? "sticky left-0 z-10 min-w-[120px] border-r border-line" : "min-w-[140px]"
                ])
              }, [
                o("span", {
                  class: n(["block font-mono text-body font-bold", e.align === "right" ? "text-right" : ""])
                }, i(e.label), 3),
                o("span", {
                  class: n(["mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-ink-muted", e.align === "right" ? "justify-end" : ""])
                }, [
                  u(w, {
                    type: e.type
                  }, null, 8, ["type"]),
                  e.summary ? (t(), r("span", V, i(e.summary), 1)) : d("", !0)
                ], 2),
                e.bars ? (t(), x(k, {
                  key: 0,
                  class: "mt-2",
                  values: e.bars
                }, null, 8, ["values"])) : d("", !0)
              ], 2))), 128))
            ])
          ]),
          o("tbody", null, [
            (t(!0), r(c, null, y(s.rows, (e) => (t(), r("tr", {
              key: String(e[s.rowKey]),
              class: "border-t border-line"
            }, [
              (t(!0), r(c, null, y(s.columns, (l, f) => (t(), r("td", {
                key: l.key,
                class: n([
                  "px-4 py-3.5 align-middle text-body",
                  l.mono ? "font-mono text-body-sm" : "",
                  l.align === "right" ? "text-right" : "",
                  f === 0 ? "sticky left-0 z-10 border-r border-line bg-surface" : ""
                ])
              }, [
                p(a.$slots, `cell-${l.key}`, {
                  row: e,
                  value: e[l.key]
                }, () => [
                  g(i(e[l.key]), 1)
                ])
              ], 2))), 128))
            ]))), 128)),
            s.rows.length ? d("", !0) : (t(), r("tr", z, [
              o("td", {
                colspan: s.columns.length,
                class: "px-4 py-8 text-center text-ink-muted"
              }, [
                p(a.$slots, "empty")
              ], 8, B)
            ]))
          ])
        ], 2)
      ], 8, _),
      a.$slots.footer ? (t(), r("div", C, [
        p(a.$slots, "footer")
      ])) : d("", !0)
    ]));
  }
});
export {
  A as default
};
