import { defineComponent as T, ref as $, onMounted as V, watch as A, onBeforeUnmount as D, openBlock as s, createElementBlock as n, normalizeClass as k, unref as u, createElementVNode as r, toDisplayString as y, Fragment as f, renderList as m, createCommentVNode as d, renderSlot as c, createTextVNode as v, computed as E } from "vue";
import { focusRing as H, wrapAnywhere as M } from "../../../utils/classes.js";
import { useMediaQuery as j } from "../../../utils/useMediaQuery.js";
const q = ["role", "aria-label", "tabindex"], F = { class: "sr-only" }, Q = { class: "bg-surface-muted text-body-sm" }, U = { class: "sr-only" }, G = {
  key: 0,
  class: "px-2 py-2 text-right align-middle"
}, I = { key: 0 }, J = ["colspan"], P = ["aria-label"], X = { class: "flex items-start justify-between gap-3" }, Y = ["aria-level"], Z = {
  key: 0,
  class: "-mr-2 -mt-1 shrink-0"
}, _ = {
  key: 0,
  class: "mt-1 break-words text-body-sm text-ink-muted"
}, ee = {
  key: 0,
  "aria-hidden": "true"
}, te = {
  key: 1,
  class: "mt-3 flex flex-col gap-3 text-body"
}, le = { class: "text-caption text-ink-muted" }, se = { class: "mt-0.5 min-w-0 break-words" }, ne = {
  key: 0,
  class: "px-4 py-8 text-center text-ink-muted"
}, oe = {
  key: 2,
  class: "border-t border-line px-4 py-3"
}, ie = 'a, button, input, select, textarea, summary, label, [role="button"], [role="link"], [role="checkbox"]', ce = /* @__PURE__ */ T({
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
    linkedRows: { type: Boolean },
    cardHeadingLevel: { default: 3 }
  },
  setup(l) {
    const g = l, W = j("(min-width: 768px)"), x = $(), p = $(), b = $(!1);
    let h;
    function C() {
      const e = x.value;
      b.value = !!e && e.scrollWidth > e.clientWidth;
    }
    function R() {
      h?.disconnect();
      for (const e of [x.value, p.value]) e && h?.observe(e);
      C();
    }
    V(() => {
      typeof ResizeObserver < "u" && (h = new ResizeObserver(C)), R();
    }), A(p, R, { flush: "post" }), D(() => h?.disconnect());
    function z(e) {
      const i = e.mobile ?? (e.primary ? "title" : void 0);
      return i || (!g.columns.some((a) => (a.mobile ?? (a.primary ? "title" : void 0)) === "title") && e === g.columns[0] ? "title" : "field");
    }
    const w = (e) => E(() => g.columns.filter((i) => z(i) === e)), N = w("title"), K = w("meta"), S = w("field");
    function B(e) {
      const i = e.currentTarget, a = e.target?.closest(ie);
      a && i.contains(a) || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || window.getSelection()?.toString() || i.querySelector("[data-row-link]")?.click();
    }
    function L(e, i) {
      const t = i[e.key];
      return t != null && t !== "";
    }
    return (e, i) => (s(), n("div", {
      ref_key: "frame",
      ref: x,
      class: k(["overflow-x-auto overflow-y-hidden rounded-control border border-line bg-surface", u(H)]),
      role: b.value ? "region" : void 0,
      "aria-label": b.value ? l.caption : void 0,
      tabindex: b.value ? 0 : void 0
    }, [
      u(W) ? (s(), n("table", {
        key: 0,
        ref_key: "table",
        ref: p,
        class: k(["w-full table-fixed border-collapse text-left", u(M), l.minWidth, l.dense ? "text-body-sm" : "text-body"])
      }, [
        r("caption", F, y(l.caption), 1),
        r("thead", Q, [
          r("tr", null, [
            (s(!0), n(f, null, m(l.columns, (t) => (s(), n("th", {
              key: t.key,
              scope: "col",
              class: k([l.dense ? "px-3" : "px-4", "py-2.5 font-bold", t.class])
            }, y(t.label), 3))), 128)),
            e.$slots.actions ? (s(), n("th", {
              key: 0,
              scope: "col",
              class: k([l.dense ? "px-3" : "px-4", "py-2.5", l.actionsClass])
            }, [
              r("span", U, y(l.actionsLabel), 1)
            ], 2)) : d("", !0)
          ])
        ]),
        r("tbody", null, [
          (s(!0), n(f, null, m(l.rows, (t) => (s(), n("tr", {
            key: String(t[l.rowKey]),
            class: k(["border-t border-line", l.linkedRows ? "cursor-pointer hover:bg-surface-sunken" : ""]),
            onClick: i[0] || (i[0] = (a) => l.linkedRows && B(a))
          }, [
            (s(!0), n(f, null, m(l.columns, (a) => (s(), n("td", {
              key: a.key,
              class: k([l.dense ? "px-3 py-3" : "px-4 py-3.5", "align-middle"])
            }, [
              c(e.$slots, `cell-${a.key}`, {
                row: t,
                value: t[a.key],
                placement: "cell"
              }, () => [
                v(y(t[a.key]), 1)
              ])
            ], 2))), 128)),
            e.$slots.actions ? (s(), n("td", G, [
              c(e.$slots, "actions", {
                row: t,
                placement: "row"
              })
            ])) : d("", !0)
          ], 2))), 128)),
          l.rows.length ? d("", !0) : (s(), n("tr", I, [
            r("td", {
              colspan: l.columns.length + (e.$slots.actions ? 1 : 0),
              class: "px-4 py-8 text-center text-ink-muted"
            }, [
              c(e.$slots, "empty")
            ], 8, J)
          ]))
        ])
      ], 2)) : (s(), n("ul", {
        key: 1,
        "aria-label": l.caption
      }, [
        (s(!0), n(f, null, m(l.rows, (t, a) => (s(), n("li", {
          key: String(t[l.rowKey]),
          class: k(["px-4 py-4", a > 0 ? "border-t border-line" : "", l.linkedRows ? "cursor-pointer hover:bg-surface-sunken" : ""]),
          onClick: i[1] || (i[1] = (o) => l.linkedRows && B(o))
        }, [
          r("div", X, [
            r("div", {
              role: "heading",
              "aria-level": l.cardHeadingLevel,
              class: "min-w-0 flex-1 break-words font-bold"
            }, [
              (s(!0), n(f, null, m(u(N), (o) => c(e.$slots, `cell-${o.key}`, {
                row: t,
                value: t[o.key],
                placement: "title"
              }, () => [
                v(y(t[o.key]), 1)
              ], void 0, o.key)), 128))
            ], 8, Y),
            e.$slots.actions ? (s(), n("div", Z, [
              c(e.$slots, "actions", {
                row: t,
                placement: "card"
              })
            ])) : d("", !0)
          ]),
          u(K).some((o) => L(o, t)) ? (s(), n("div", _, [
            (s(!0), n(f, null, m(u(K).filter((o) => L(o, t)), (o, O) => (s(), n(f, {
              key: o.key
            }, [
              O > 0 ? (s(), n("span", ee, " · ")) : d("", !0),
              r("span", null, [
                c(e.$slots, `cell-${o.key}`, {
                  row: t,
                  value: t[o.key],
                  placement: "meta"
                }, () => [
                  v(y(t[o.key]), 1)
                ])
              ])
            ], 64))), 128))
          ])) : d("", !0),
          u(S).length ? (s(), n("dl", te, [
            (s(!0), n(f, null, m(u(S), (o) => (s(), n("div", {
              key: o.key,
              class: "min-w-0"
            }, [
              r("dt", le, y(o.label), 1),
              r("dd", se, [
                c(e.$slots, `cell-${o.key}`, {
                  row: t,
                  value: t[o.key],
                  placement: "field"
                }, () => [
                  v(y(t[o.key]), 1)
                ])
              ])
            ]))), 128))
          ])) : d("", !0)
        ], 2))), 128)),
        l.rows.length ? d("", !0) : (s(), n("li", ne, [
          c(e.$slots, "empty")
        ]))
      ], 8, P)),
      e.$slots.footer ? (s(), n("div", oe, [
        c(e.$slots, "footer")
      ])) : d("", !0)
    ], 10, q));
  }
});
export {
  ce as default
};
