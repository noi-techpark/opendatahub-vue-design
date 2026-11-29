import { defineComponent as O, ref as C, onMounted as V, watch as D, onBeforeUnmount as E, openBlock as s, createElementBlock as l, normalizeClass as k, unref as f, createElementVNode as a, toDisplayString as c, Fragment as u, renderList as m, createCommentVNode as r, renderSlot as d, createTextVNode as v, computed as H } from "vue";
import { focusRing as M } from "../../../utils/classes.js";
import { useMediaQuery as T } from "../../../utils/useMediaQuery.js";
const j = ["role", "aria-label", "tabindex"], A = { class: "sr-only" }, F = { class: "bg-surface-muted text-body-sm" }, Q = { class: "sr-only" }, U = {
  key: 0,
  class: "px-2 py-2 text-right align-middle"
}, q = { key: 0 }, G = ["colspan"], I = ["aria-label"], J = { class: "flex items-start justify-between gap-3" }, P = ["aria-level"], X = {
  key: 0,
  class: "-mr-2 -mt-1 shrink-0"
}, Y = {
  key: 0,
  class: "mt-1 break-words text-body-sm text-ink-muted"
}, Z = {
  key: 0,
  "aria-hidden": "true"
}, _ = {
  key: 1,
  class: "mt-3 flex flex-col gap-3 text-body"
}, ee = { class: "text-caption text-ink-muted" }, te = { class: "mt-0.5 min-w-0 break-words" }, se = {
  key: 0,
  class: "px-4 py-8 text-center text-ink-muted"
}, le = {
  key: 2,
  class: "border-t border-line px-4 py-3"
}, ie = /* @__PURE__ */ O({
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
    }), D(g, L, { flush: "post" }), E(() => h?.disconnect());
    function z(e) {
      const y = e.mobile ?? (e.primary ? "title" : void 0);
      return y || (!p.columns.some((i) => (i.mobile ?? (i.primary ? "title" : void 0)) === "title") && e === p.columns[0] ? "title" : "field");
    }
    const $ = (e) => H(() => p.columns.filter((y) => z(y) === e)), K = $("title"), W = $("meta"), B = $("field");
    function R(e, y) {
      const t = y[e.key];
      return t != null && t !== "";
    }
    return (e, y) => (s(), l("div", {
      ref_key: "frame",
      ref: x,
      class: k(["overflow-x-auto rounded-control border border-line bg-surface", f(M)]),
      role: b.value ? "region" : void 0,
      "aria-label": b.value ? n.caption : void 0,
      tabindex: b.value ? 0 : void 0
    }, [
      f(S) ? (s(), l("table", {
        key: 0,
        ref_key: "table",
        ref: g,
        class: k(["w-full table-fixed border-collapse text-left", n.minWidth, n.dense ? "text-body-sm" : "text-body"])
      }, [
        a("caption", A, c(n.caption), 1),
        a("thead", F, [
          a("tr", null, [
            (s(!0), l(u, null, m(n.columns, (t) => (s(), l("th", {
              key: t.key,
              scope: "col",
              class: k([n.dense ? "px-3" : "px-4", "py-2.5 font-bold", t.class])
            }, c(t.label), 3))), 128)),
            e.$slots.actions ? (s(), l("th", {
              key: 0,
              scope: "col",
              class: k([n.dense ? "px-3" : "px-4", "py-2.5", n.actionsClass])
            }, [
              a("span", Q, c(n.actionsLabel), 1)
            ], 2)) : r("", !0)
          ])
        ]),
        a("tbody", null, [
          (s(!0), l(u, null, m(n.rows, (t) => (s(), l("tr", {
            key: String(t[n.rowKey]),
            class: "border-t border-line"
          }, [
            (s(!0), l(u, null, m(n.columns, (i) => (s(), l("td", {
              key: i.key,
              class: k([n.dense ? "px-3 py-3" : "px-4 py-3.5", "align-middle"])
            }, [
              d(e.$slots, `cell-${i.key}`, {
                row: t,
                value: t[i.key],
                placement: "cell"
              }, () => [
                v(c(t[i.key]), 1)
              ])
            ], 2))), 128)),
            e.$slots.actions ? (s(), l("td", U, [
              d(e.$slots, "actions", {
                row: t,
                placement: "row"
              })
            ])) : r("", !0)
          ]))), 128)),
          n.rows.length ? r("", !0) : (s(), l("tr", q, [
            a("td", {
              colspan: n.columns.length + (e.$slots.actions ? 1 : 0),
              class: "px-4 py-8 text-center text-ink-muted"
            }, [
              d(e.$slots, "empty")
            ], 8, G)
          ]))
        ])
      ], 2)) : (s(), l("ul", {
        key: 1,
        "aria-label": n.caption
      }, [
        (s(!0), l(u, null, m(n.rows, (t, i) => (s(), l("li", {
          key: String(t[n.rowKey]),
          class: k(["px-4 py-4", i > 0 ? "border-t border-line" : ""])
        }, [
          a("div", J, [
            a("div", {
              role: "heading",
              "aria-level": n.cardHeadingLevel,
              class: "min-w-0 flex-1 break-words font-bold"
            }, [
              (s(!0), l(u, null, m(f(K), (o) => d(e.$slots, `cell-${o.key}`, {
                row: t,
                value: t[o.key],
                placement: "title"
              }, () => [
                v(c(t[o.key]), 1)
              ], void 0, o.key)), 128))
            ], 8, P),
            e.$slots.actions ? (s(), l("div", X, [
              d(e.$slots, "actions", {
                row: t,
                placement: "card"
              })
            ])) : r("", !0)
          ]),
          f(W).some((o) => R(o, t)) ? (s(), l("div", Y, [
            (s(!0), l(u, null, m(f(W).filter((o) => R(o, t)), (o, N) => (s(), l(u, {
              key: o.key
            }, [
              N > 0 ? (s(), l("span", Z, " · ")) : r("", !0),
              a("span", null, [
                d(e.$slots, `cell-${o.key}`, {
                  row: t,
                  value: t[o.key],
                  placement: "meta"
                }, () => [
                  v(c(t[o.key]), 1)
                ])
              ])
            ], 64))), 128))
          ])) : r("", !0),
          f(B).length ? (s(), l("dl", _, [
            (s(!0), l(u, null, m(f(B), (o) => (s(), l("div", {
              key: o.key,
              class: "min-w-0"
            }, [
              a("dt", ee, c(o.label), 1),
              a("dd", te, [
                d(e.$slots, `cell-${o.key}`, {
                  row: t,
                  value: t[o.key],
                  placement: "field"
                }, () => [
                  v(c(t[o.key]), 1)
                ])
              ])
            ]))), 128))
          ])) : r("", !0)
        ], 2))), 128)),
        n.rows.length ? r("", !0) : (s(), l("li", se, [
          d(e.$slots, "empty")
        ]))
      ], 8, I)),
      e.$slots.footer ? (s(), l("div", le, [
        d(e.$slots, "footer")
      ])) : r("", !0)
    ], 10, j));
  }
});
export {
  ie as default
};
