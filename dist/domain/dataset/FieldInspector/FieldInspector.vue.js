import { defineComponent as $, useModel as R, computed as p, openBlock as a, createElementBlock as c, createElementVNode as e, Fragment as h, renderList as b, createBlock as k, createVNode as d, unref as n, withCtx as u, normalizeClass as f, toDisplayString as l, createTextVNode as _, createCommentVNode as g, normalizeStyle as L, mergeModels as w } from "vue";
import { ChevronDown as N } from "@lucide/vue";
import { AccordionRoot as z, AccordionItem as F, AccordionHeader as M, AccordionTrigger as B, AccordionContent as D } from "reka-ui";
import { focusRing as C, wrapAnywhere as S } from "../../../utils/classes.js";
import T from "../../../components/data-display/Histogram/Histogram.vue.js";
import E from "../../../components/forms/RemovableChip/RemovableChip.vue.js";
import I from "../../../components/forms/Select/Select.vue.js";
import O from "../TypeBadge/TypeBadge.vue.js";
const H = { class: "flex flex-col gap-4" }, P = { class: "flex flex-wrap items-center gap-2" }, U = { class: "font-mono text-body font-bold" }, j = { class: "flex flex-wrap gap-x-4 text-caption text-ink-muted" }, q = { class: "text-ink" }, G = { class: "text-ink" }, J = { class: "text-ink" }, K = {
  key: 0,
  class: "mt-4"
}, Q = {
  key: 0,
  class: "mt-1 grid grid-cols-3 text-caption text-ink-muted"
}, W = { class: "text-center" }, X = { class: "text-right" }, Y = {
  key: 1,
  class: "mt-4 overflow-x-auto overflow-y-hidden"
}, Z = { class: "border-b border-line" }, ee = {
  scope: "col",
  class: "py-2 pr-4 font-bold"
}, te = {
  scope: "col",
  class: "w-24 py-2 pr-4 text-right font-bold"
}, le = {
  scope: "col",
  class: "w-48 py-2 font-bold"
}, se = { class: "py-2 pr-4 font-mono" }, oe = { class: "py-2 pr-4 text-right font-mono" }, ae = { class: "py-2" }, ne = { class: "flex items-center gap-3" }, ce = {
  class: "h-0.5 flex-1 bg-line",
  "aria-hidden": "true"
}, de = { class: "w-12 text-right text-caption" }, ie = ["onClick"], ge = /* @__PURE__ */ $({
  __name: "FieldInspector",
  props: /* @__PURE__ */ w({
    fields: {},
    defaultOpen: {},
    addLabel: { default: "Add field …" },
    addFieldLabel: { default: "Add field" },
    labels: { default: () => ({
      distinct: "Distinct",
      null: "Null",
      total: "Total",
      value: "Value",
      count: "Count",
      percentage: "Percentage",
      showAll: "Show all 100 values"
    }) }
  }, {
    selected: { default: () => [] },
    selectedModifiers: {}
  }),
  emits: /* @__PURE__ */ w(["show-all"], ["update:selected"]),
  setup(s) {
    const m = s, r = R(s, "selected"), v = p(() => m.fields.filter((o) => r.value.includes(o.id))), A = p(() => [
      { value: "", label: m.addLabel },
      ...m.fields.filter((o) => !r.value.includes(o.id)).map((o) => ({ value: o.id, label: o.id }))
    ]), x = p({
      get: () => "",
      set: (o) => {
        o && (r.value = [...r.value, o]);
      }
    });
    return (o, y) => (a(), c("div", H, [
      e("div", P, [
        (a(!0), c(h, null, b(v.value, (t) => (a(), k(E, {
          key: t.id,
          label: t.id,
          class: "font-mono !text-body-sm",
          onRemove: (i) => r.value = r.value.filter((V) => V !== t.id)
        }, null, 8, ["label", "onRemove"]))), 128)),
        d(I, {
          modelValue: x.value,
          "onUpdate:modelValue": y[0] || (y[0] = (t) => x.value = t),
          label: s.addFieldLabel,
          options: A.value
        }, null, 8, ["modelValue", "label", "options"])
      ]),
      d(n(z), {
        type: "multiple",
        "default-value": s.defaultOpen ?? [],
        class: "flex flex-col gap-3"
      }, {
        default: u(() => [
          (a(!0), c(h, null, b(v.value, (t) => (a(), k(n(F), {
            key: t.id,
            value: t.id,
            class: "group overflow-hidden rounded-control border border-line bg-surface"
          }, {
            default: u(() => [
              d(n(M), { as: "h3" }, {
                default: u(() => [
                  d(n(B), {
                    class: f(["flex min-h-touch w-full items-center gap-3 bg-surface-muted px-4 py-3 text-left", n(C)])
                  }, {
                    default: u(() => [
                      d(n(N), {
                        class: "size-4 shrink-0 -rotate-90 group-data-[state=open]:rotate-0",
                        "aria-hidden": "true"
                      }),
                      e("span", U, l(t.id), 1),
                      d(O, {
                        class: "ml-auto",
                        type: t.type
                      }, null, 8, ["type"])
                    ]),
                    _: 2
                  }, 1032, ["class"])
                ]),
                _: 2
              }, 1024),
              d(n(D), { class: "px-4 py-4" }, {
                default: u(() => [
                  e("p", j, [
                    e("span", null, [
                      _(l(s.labels.distinct) + ": ", 1),
                      e("b", q, l(t.distinct), 1)
                    ]),
                    e("span", null, [
                      _(l(s.labels.null) + ": ", 1),
                      e("b", G, l(t.nulls), 1)
                    ]),
                    e("span", null, [
                      _(l(s.labels.total) + ": ", 1),
                      e("b", J, l(t.total), 1)
                    ])
                  ]),
                  t.histogram ? (a(), c("div", K, [
                    d(T, {
                      values: t.histogram,
                      size: "lg",
                      label: t.histogramCaption
                    }, null, 8, ["values", "label"]),
                    t.histogramRange ? (a(), c("p", Q, [
                      e("span", null, l(t.histogramRange[0]), 1),
                      e("span", W, l(t.histogramCaption), 1),
                      e("span", X, l(t.histogramRange[1]), 1)
                    ])) : g("", !0)
                  ])) : g("", !0),
                  t.values?.length ? (a(), c("div", Y, [
                    e("table", {
                      class: f(["w-full min-w-[420px] border-collapse text-left text-body-sm", n(S)])
                    }, [
                      e("thead", null, [
                        e("tr", Z, [
                          e("th", ee, l(s.labels.value), 1),
                          e("th", te, l(s.labels.count), 1),
                          e("th", le, l(s.labels.percentage), 1)
                        ])
                      ]),
                      e("tbody", null, [
                        (a(!0), c(h, null, b(t.values, (i) => (a(), c("tr", {
                          key: i.value,
                          class: "border-b border-line last:border-b-0"
                        }, [
                          e("td", se, l(i.value), 1),
                          e("td", oe, l(i.count), 1),
                          e("td", ae, [
                            e("div", ne, [
                              e("span", ce, [
                                e("span", {
                                  class: "block h-full bg-accent",
                                  style: L({ width: `${Math.min(100, i.percent * 2.5)}%` })
                                }, null, 4)
                              ]),
                              e("span", de, l(i.percent) + "%", 1)
                            ])
                          ])
                        ]))), 128))
                      ])
                    ], 2),
                    e("button", {
                      type: "button",
                      class: f(["mt-3 text-body-sm font-bold underline underline-offset-2 hover:text-ink-muted", n(C)]),
                      onClick: (i) => o.$emit("show-all", t.id)
                    }, l(s.labels.showAll), 11, ie)
                  ])) : g("", !0)
                ]),
                _: 2
              }, 1024)
            ]),
            _: 2
          }, 1032, ["value"]))), 128))
        ]),
        _: 1
      }, 8, ["default-value"])
    ]));
  }
});
export {
  ge as default
};
