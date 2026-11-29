import { defineComponent as m, openBlock as t, createElementBlock as r, createElementVNode as s, toDisplayString as a, Fragment as c, renderList as y, normalizeClass as i, createVNode as f, createCommentVNode as d, createBlock as u, renderSlot as p, createTextVNode as x } from "vue";
import g from "../../../components/data-display/Histogram/Histogram.vue.js";
import h from "../TypeBadge/TypeBadge.vue.js";
const k = { class: "overflow-hidden rounded-control border border-line bg-surface" }, w = ["aria-label"], _ = { class: "w-full min-w-[860px] border-collapse text-left" }, v = { class: "sr-only" }, $ = { class: "align-top" }, N = {
  key: 0,
  class: "whitespace-nowrap"
}, V = { key: 0 }, z = ["colspan"], B = {
  key: 0,
  class: "flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-body text-ink-muted"
}, K = /* @__PURE__ */ m({
  __name: "ExploreTable",
  props: {
    columns: {},
    rows: {},
    rowKey: {},
    caption: {}
  },
  setup(o) {
    return (n, C) => (t(), r("div", k, [
      s("div", {
        class: "overflow-x-auto",
        tabindex: "0",
        role: "region",
        "aria-label": o.caption
      }, [
        s("table", _, [
          s("caption", v, a(o.caption), 1),
          s("thead", null, [
            s("tr", $, [
              (t(!0), r(c, null, y(o.columns, (e, l) => (t(), r("th", {
                key: e.key,
                scope: "col",
                class: i([
                  "bg-surface-muted px-4 pb-3 pt-3.5 font-normal",
                  l === 0 ? "sticky left-0 z-10 min-w-[120px] border-r border-line" : "min-w-[140px]"
                ])
              }, [
                s("span", {
                  class: i(["block font-mono text-body font-bold", e.align === "right" ? "text-right" : ""])
                }, a(e.label), 3),
                s("span", {
                  class: i(["mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption text-ink-muted", e.align === "right" ? "justify-end" : ""])
                }, [
                  f(h, {
                    type: e.type
                  }, null, 8, ["type"]),
                  e.summary ? (t(), r("span", N, a(e.summary), 1)) : d("", !0)
                ], 2),
                e.bars ? (t(), u(g, {
                  key: 0,
                  class: "mt-2",
                  values: e.bars
                }, null, 8, ["values"])) : d("", !0)
              ], 2))), 128))
            ])
          ]),
          s("tbody", null, [
            (t(!0), r(c, null, y(o.rows, (e) => (t(), r("tr", {
              key: String(e[o.rowKey]),
              class: "border-t border-line"
            }, [
              (t(!0), r(c, null, y(o.columns, (l, b) => (t(), r("td", {
                key: l.key,
                class: i([
                  "px-4 py-3.5 align-middle text-body",
                  l.mono ? "font-mono text-body-sm" : "",
                  l.align === "right" ? "text-right" : "",
                  b === 0 ? "sticky left-0 z-10 border-r border-line bg-surface" : ""
                ])
              }, [
                p(n.$slots, `cell-${l.key}`, {
                  row: e,
                  value: e[l.key]
                }, () => [
                  x(a(e[l.key]), 1)
                ])
              ], 2))), 128))
            ]))), 128)),
            o.rows.length ? d("", !0) : (t(), r("tr", V, [
              s("td", {
                colspan: o.columns.length,
                class: "px-4 py-8 text-center text-ink-muted"
              }, [
                p(n.$slots, "empty")
              ], 8, z)
            ]))
          ])
        ])
      ], 8, w),
      n.$slots.footer ? (t(), r("div", B, [
        p(n.$slots, "footer")
      ])) : d("", !0)
    ]));
  }
});
export {
  K as default
};
