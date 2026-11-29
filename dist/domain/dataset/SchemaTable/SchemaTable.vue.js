import { defineComponent as M, useModel as N, ref as C, computed as m, watch as P, openBlock as a, createElementBlock as c, createElementVNode as t, toDisplayString as o, createTextVNode as $, renderSlot as V, createCommentVNode as d, Fragment as y, renderList as I, normalizeStyle as x, normalizeClass as v, unref as f, createBlock as S, createVNode as z, withCtx as T, mergeModels as A } from "vue";
import { ChevronRight as E, ChevronDown as R } from "@lucide/vue";
import { focusRing as j } from "../../../utils/classes.js";
import q from "../../../components/actions/Button/Button.vue.js";
import G from "../TypeBadge/TypeBadge.vue.js";
const H = { class: "overflow-hidden rounded-control border border-line bg-surface" }, J = ["aria-label"], K = { class: "w-full min-w-[760px] table-fixed border-collapse text-left" }, O = { class: "sr-only" }, Q = { class: "bg-surface-muted text-body-sm" }, U = {
  scope: "col",
  class: "w-[34%] px-4 py-3 font-bold"
}, W = {
  scope: "col",
  class: "w-[14%] px-4 py-3 font-bold"
}, X = {
  scope: "col",
  class: "px-4 py-3 font-bold"
}, Y = {
  scope: "col",
  class: "w-[10%] px-4 py-3 text-right font-bold"
}, Z = {
  key: 0,
  scope: "col",
  class: "w-[11%] px-4 py-3 text-center font-bold"
}, ee = {
  key: 0,
  class: "border-t border-line bg-surface-sunken"
}, te = ["colspan"], ne = ["aria-expanded", "aria-label", "onClick"], se = { class: "font-mono text-body-sm font-bold" }, le = {
  key: 0,
  class: "mt-0.5 block pl-5 text-caption text-ink-muted"
}, oe = {
  key: 1,
  class: "border-t border-line"
}, ae = {
  key: 0,
  class: "mt-0.5 block text-caption text-ink-muted"
}, ce = { class: "px-4 py-2.5" }, ie = {
  key: 0,
  class: "mt-0.5 block text-caption text-ink-muted"
}, de = { class: "px-4 py-2.5" }, re = { class: "flex items-center gap-3" }, pe = {
  class: "h-0.5 flex-1 bg-line",
  "aria-hidden": "true"
}, ue = { class: "w-10 text-right text-caption" }, he = { class: "mt-0.5 block text-caption text-ink-muted" }, be = { class: "px-4 py-2.5 text-right font-mono text-body-sm" }, me = {
  key: 0,
  class: "px-4 py-2.5 text-center"
}, ye = ["checked", "aria-label", "onChange"], xe = {
  key: 0,
  class: "border-t border-line p-3"
}, we = /* @__PURE__ */ M({
  __name: "SchemaTable",
  props: /* @__PURE__ */ A({
    fields: {},
    showDeprecated: { type: Boolean },
    caption: { default: "Fields of the distribution" },
    inspectable: { type: Boolean, default: !0 },
    limit: { default: void 0 },
    showAllLabel: { type: Function, default: (s) => `Show all ${s} fields` },
    showFewerLabel: { default: "Show fewer fields" },
    labels: { default: () => ({
      field: "Field",
      type: "Type",
      completeness: "Completeness",
      distinct: "Distinct",
      inspect: "Inspect",
      null: "null"
    }) }
  }, {
    inspected: { default: () => [] },
    inspectedModifiers: {}
  }),
  emits: ["update:inspected"],
  setup(s) {
    const i = s, u = N(s, "inspected"), p = C(/* @__PURE__ */ new Set()), h = m(() => new Map(i.fields.map((n) => [n.id, n])));
    function g(n) {
      let l = 0, e = n.parent ? h.value.get(n.parent) : void 0;
      for (; e; )
        l += 1, e = e.parent ? h.value.get(e.parent) : void 0;
      return l;
    }
    function F(n) {
      if (n.deprecated && !i.showDeprecated) return !0;
      let l = n.parent ? h.value.get(n.parent) : void 0;
      for (; l; ) {
        if (p.value.has(l.id)) return !0;
        l = l.parent ? h.value.get(l.parent) : void 0;
      }
      return !1;
    }
    const b = m(() => i.fields.filter((n) => !F(n))), r = C(!1);
    P(() => i.fields, () => r.value = !1);
    const k = m(() => i.limit !== void 0 && b.value.length > i.limit), L = m(() => k.value && !r.value ? b.value.slice(0, i.limit) : b.value), _ = (n) => Math.round((100 - n) * 10) / 10;
    function B(n) {
      const l = new Set(p.value);
      l.has(n) ? l.delete(n) : l.add(n), p.value = l;
    }
    function D(n, l) {
      u.value = l ? [...u.value, n] : u.value.filter((e) => e !== n);
    }
    return (n, l) => (a(), c("div", H, [
      t("div", {
        class: "overflow-x-auto",
        role: "region",
        tabindex: "0",
        "aria-label": s.caption
      }, [
        t("table", K, [
          t("caption", O, o(s.caption), 1),
          t("thead", Q, [
            t("tr", null, [
              t("th", U, [
                $(o(s.labels.field) + " ", 1),
                V(n.$slots, "field-help")
              ]),
              t("th", W, o(s.labels.type), 1),
              t("th", X, o(s.labels.completeness), 1),
              t("th", Y, o(s.labels.distinct), 1),
              s.inspectable ? (a(), c("th", Z, o(s.labels.inspect), 1)) : d("", !0)
            ])
          ]),
          t("tbody", null, [
            (a(!0), c(y, null, I(L.value, (e) => (a(), c(y, {
              key: e.id
            }, [
              e.group ? (a(), c("tr", ee, [
                t("td", {
                  colspan: s.inspectable ? 5 : 4,
                  class: "py-2.5 pr-4",
                  style: x({ paddingLeft: `${16 + g(e) * 20}px` })
                }, [
                  t("button", {
                    type: "button",
                    "aria-expanded": !p.value.has(e.id),
                    "aria-label": e.name,
                    class: v(["-ml-1 mr-1 inline-flex size-5 items-center justify-center rounded-inner align-middle", f(j)]),
                    onClick: (w) => B(e.id)
                  }, [
                    p.value.has(e.id) ? (a(), S(f(E), {
                      key: 0,
                      class: "size-3.5",
                      "aria-hidden": "true"
                    })) : (a(), S(f(R), {
                      key: 1,
                      class: "size-3.5",
                      "aria-hidden": "true"
                    }))
                  ], 10, ne),
                  t("span", se, o(e.name), 1),
                  t("span", {
                    class: v([
                      "ml-2 rounded-inner px-1.5 py-px align-middle text-caption font-bold text-primary-on",
                      e.group === "array" ? "bg-danger" : "bg-ink"
                    ])
                  }, o(e.group), 3),
                  e.description ? (a(), c("span", le, o(e.description), 1)) : d("", !0)
                ], 12, te)
              ])) : (a(), c("tr", oe, [
                t("td", {
                  class: "py-2.5 pr-4",
                  style: x({ paddingLeft: `${16 + g(e) * 20}px` })
                }, [
                  t("span", {
                    class: v(["font-mono text-body-sm", e.deprecated ? "line-through" : ""])
                  }, o(e.name), 3),
                  e.description ? (a(), c("span", ae, o(e.description), 1)) : d("", !0)
                ], 4),
                t("td", ce, [
                  z(G, {
                    type: e.type
                  }, null, 8, ["type"]),
                  e.subtype ? (a(), c("span", ie, o(e.subtype), 1)) : d("", !0)
                ]),
                t("td", de, [
                  e.nullPercent !== void 0 ? (a(), c(y, { key: 0 }, [
                    t("div", re, [
                      t("span", pe, [
                        t("span", {
                          class: "block h-full bg-accent",
                          style: x({ width: `${_(e.nullPercent)}%` })
                        }, null, 4)
                      ]),
                      t("span", ue, o(_(e.nullPercent)) + "%", 1)
                    ]),
                    t("span", he, o(e.nullPercent) + "% " + o(s.labels.null), 1)
                  ], 64)) : d("", !0)
                ]),
                t("td", be, o(e.distinct), 1),
                s.inspectable ? (a(), c("td", me, [
                  t("input", {
                    type: "checkbox",
                    class: "size-4 cursor-pointer accent-ink",
                    checked: u.value.includes(e.id),
                    "aria-label": `${s.labels.inspect} ${e.id}`,
                    onChange: (w) => D(e.id, w.target.checked)
                  }, null, 40, ye)
                ])) : d("", !0)
              ]))
            ], 64))), 128))
          ])
        ])
      ], 8, J),
      k.value ? (a(), c("div", xe, [
        z(q, {
          size: "sm",
          "aria-expanded": r.value,
          onClick: l[0] || (l[0] = (e) => r.value = !r.value)
        }, {
          default: T(() => [
            $(o(r.value ? s.showFewerLabel : s.showAllLabel(b.value.length)), 1)
          ]),
          _: 1
        }, 8, ["aria-expanded"])
      ])) : d("", !0)
    ]));
  }
});
export {
  we as default
};
