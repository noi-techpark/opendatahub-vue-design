import { defineComponent as O, ref as C, onMounted as V, watch as A, onBeforeUnmount as D, openBlock as l, createElementBlock as s, normalizeClass as k, unref as c, createElementVNode as a, toDisplayString as u, Fragment as y, renderList as m, createCommentVNode as r, renderSlot as d, createTextVNode as v, computed as E } from "vue";
import { focusRing as H, wrapAnywhere as M } from "../../../utils/classes.js";
import { useMediaQuery as T } from "../../../utils/useMediaQuery.js";
const j = ["role", "aria-label", "tabindex"], F = { class: "sr-only" }, Q = { class: "bg-surface-muted text-body-sm" }, U = { class: "sr-only" }, q = {
  key: 0,
  class: "px-2 py-2 text-right align-middle"
}, G = { key: 0 }, I = ["colspan"], J = ["aria-label"], P = { class: "flex items-start justify-between gap-3" }, X = ["aria-level"], Y = {
  key: 0,
  class: "-mr-2 -mt-1 shrink-0"
}, Z = {
  key: 0,
  class: "mt-1 break-words text-body-sm text-ink-muted"
}, _ = {
  key: 0,
  "aria-hidden": "true"
}, ee = {
  key: 1,
  class: "mt-3 flex flex-col gap-3 text-body"
}, te = { class: "text-caption text-ink-muted" }, le = { class: "mt-0.5 min-w-0 break-words" }, se = {
  key: 0,
  class: "px-4 py-8 text-center text-ink-muted"
}, ne = {
  key: 2,
  class: "border-t border-line px-4 py-3"
}, re = /* @__PURE__ */ O({
  __name: "DataTable",
  props: {
    columns: {},
    rows: {},
    rowKey: {},
    caption: {},
    actionsLabel: { default: "Actions" },
    actionsClass: { default: "w-14" },
    dense: { type: Boolean },
    minWidth: { default: "min-w-[720px]" },
    cardHeadingLevel: { default: 3 }
  },
  setup(n) {
    const p = n, S = T("(min-width: 768px)"), x = C(), g = C(), b = C(!1);
    let h;
    function w() {
      const e = x.value;
      b.value = !!e && e.scrollWidth > e.clientWidth;
    }
    function L() {
      h?.disconnect();
      for (const e of [x.value, g.value]) e && h?.observe(e);
      w();
    }
    V(() => {
      typeof ResizeObserver < "u" && (h = new ResizeObserver(w)), L();
    }), A(g, L, { flush: "post" }), D(() => h?.disconnect());
    function z(e) {
      const f = e.mobile ?? (e.primary ? "title" : void 0);
      return f || (!p.columns.some((i) => (i.mobile ?? (i.primary ? "title" : void 0)) === "title") && e === p.columns[0] ? "title" : "field");
    }
    const $ = (e) => E(() => p.columns.filter((f) => z(f) === e)), K = $("title"), W = $("meta"), B = $("field");
    function R(e, f) {
      const t = f[e.key];
      return t != null && t !== "";
    }
    return (e, f) => (l(), s("div", {
      ref_key: "frame",
      ref: x,
      class: k(["overflow-x-auto overflow-y-hidden rounded-control border border-line bg-surface", c(H)]),
      role: b.value ? "region" : void 0,
      "aria-label": b.value ? n.caption : void 0,
      tabindex: b.value ? 0 : void 0
    }, [
      c(S) ? (l(), s("table", {
        key: 0,
        ref_key: "table",
        ref: g,
        class: k(["w-full table-fixed border-collapse text-left", c(M), n.minWidth, n.dense ? "text-body-sm" : "text-body"])
      }, [
        a("caption", F, u(n.caption), 1),
        a("thead", Q, [
          a("tr", null, [
            (l(!0), s(y, null, m(n.columns, (t) => (l(), s("th", {
              key: t.key,
              scope: "col",
              class: k([n.dense ? "px-3" : "px-4", "py-2.5 font-bold", t.class])
            }, u(t.label), 3))), 128)),
            e.$slots.actions ? (l(), s("th", {
              key: 0,
              scope: "col",
              class: k([n.dense ? "px-3" : "px-4", "py-2.5", n.actionsClass])
            }, [
              a("span", U, u(n.actionsLabel), 1)
            ], 2)) : r("", !0)
          ])
        ]),
        a("tbody", null, [
          (l(!0), s(y, null, m(n.rows, (t) => (l(), s("tr", {
            key: String(t[n.rowKey]),
            class: "border-t border-line"
          }, [
            (l(!0), s(y, null, m(n.columns, (i) => (l(), s("td", {
              key: i.key,
              class: k([n.dense ? "px-3 py-3" : "px-4 py-3.5", "align-middle"])
            }, [
              d(e.$slots, `cell-${i.key}`, {
                row: t,
                value: t[i.key],
                placement: "cell"
              }, () => [
                v(u(t[i.key]), 1)
              ])
            ], 2))), 128)),
            e.$slots.actions ? (l(), s("td", q, [
              d(e.$slots, "actions", {
                row: t,
                placement: "row"
              })
            ])) : r("", !0)
          ]))), 128)),
          n.rows.length ? r("", !0) : (l(), s("tr", G, [
            a("td", {
              colspan: n.columns.length + (e.$slots.actions ? 1 : 0),
              class: "px-4 py-8 text-center text-ink-muted"
            }, [
              d(e.$slots, "empty")
            ], 8, I)
          ]))
        ])
      ], 2)) : (l(), s("ul", {
        key: 1,
        "aria-label": n.caption
      }, [
        (l(!0), s(y, null, m(n.rows, (t, i) => (l(), s("li", {
          key: String(t[n.rowKey]),
          class: k(["px-4 py-4", i > 0 ? "border-t border-line" : ""])
        }, [
          a("div", P, [
            a("div", {
              role: "heading",
              "aria-level": n.cardHeadingLevel,
              class: "min-w-0 flex-1 break-words font-bold"
            }, [
              (l(!0), s(y, null, m(c(K), (o) => d(e.$slots, `cell-${o.key}`, {
                row: t,
                value: t[o.key],
                placement: "title"
              }, () => [
                v(u(t[o.key]), 1)
              ], void 0, o.key)), 128))
            ], 8, X),
            e.$slots.actions ? (l(), s("div", Y, [
              d(e.$slots, "actions", {
                row: t,
                placement: "card"
              })
            ])) : r("", !0)
          ]),
          c(W).some((o) => R(o, t)) ? (l(), s("div", Z, [
            (l(!0), s(y, null, m(c(W).filter((o) => R(o, t)), (o, N) => (l(), s(y, {
              key: o.key
            }, [
              N > 0 ? (l(), s("span", _, " · ")) : r("", !0),
              a("span", null, [
                d(e.$slots, `cell-${o.key}`, {
                  row: t,
                  value: t[o.key],
                  placement: "meta"
                }, () => [
                  v(u(t[o.key]), 1)
                ])
              ])
            ], 64))), 128))
          ])) : r("", !0),
          c(B).length ? (l(), s("dl", ee, [
            (l(!0), s(y, null, m(c(B), (o) => (l(), s("div", {
              key: o.key,
              class: "min-w-0"
            }, [
              a("dt", te, u(o.label), 1),
              a("dd", le, [
                d(e.$slots, `cell-${o.key}`, {
                  row: t,
                  value: t[o.key],
                  placement: "field"
                }, () => [
                  v(u(t[o.key]), 1)
                ])
              ])
            ]))), 128))
          ])) : r("", !0)
        ], 2))), 128)),
        n.rows.length ? r("", !0) : (l(), s("li", se, [
          d(e.$slots, "empty")
        ]))
      ], 8, J)),
      e.$slots.footer ? (l(), s("div", ne, [
        d(e.$slots, "footer")
      ])) : r("", !0)
    ], 10, j));
  }
});
export {
  re as default
};
