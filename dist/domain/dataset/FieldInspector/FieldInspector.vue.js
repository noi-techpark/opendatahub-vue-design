import { defineComponent as $, useModel as R, computed as p, openBlock as a, createElementBlock as n, createElementVNode as e, Fragment as h, renderList as b, createBlock as y, createVNode as c, unref as d, withCtx as u, normalizeClass as k, toDisplayString as l, createTextVNode as f, createCommentVNode as _, normalizeStyle as L, mergeModels as w } from "vue";
import { ChevronDown as N } from "@lucide/vue";
import { AccordionRoot as z, AccordionItem as F, AccordionHeader as M, AccordionTrigger as B, AccordionContent as D } from "reka-ui";
import { focusRing as C } from "../../../utils/classes.js";
import S from "../../../components/data-display/Histogram/Histogram.vue.js";
import T from "../../../components/forms/RemovableChip/RemovableChip.vue.js";
import E from "../../../components/forms/Select/Select.vue.js";
import I from "../TypeBadge/TypeBadge.vue.js";
const O = { class: "flex flex-col gap-4" }, H = { class: "flex flex-wrap items-center gap-2" }, P = { class: "font-mono text-body font-bold" }, U = { class: "flex flex-wrap gap-x-4 text-caption text-ink-muted" }, j = { class: "text-ink" }, q = { class: "text-ink" }, G = { class: "text-ink" }, J = {
  key: 0,
  class: "mt-4"
}, K = {
  key: 0,
  class: "mt-1 grid grid-cols-3 text-caption text-ink-muted"
}, Q = { class: "text-center" }, W = { class: "text-right" }, X = {
  key: 1,
  class: "mt-4 overflow-x-auto"
}, Y = { class: "w-full min-w-[420px] border-collapse text-left text-body-sm" }, Z = { class: "border-b border-line" }, ee = {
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
    const m = s, r = R(s, "selected"), g = p(() => m.fields.filter((o) => r.value.includes(o.id))), A = p(() => [
      { value: "", label: m.addLabel },
      ...m.fields.filter((o) => !r.value.includes(o.id)).map((o) => ({ value: o.id, label: o.id }))
    ]), v = p({
      get: () => "",
      set: (o) => {
        o && (r.value = [...r.value, o]);
      }
    });
    return (o, x) => (a(), n("div", O, [
      e("div", H, [
        (a(!0), n(h, null, b(g.value, (t) => (a(), y(T, {
          key: t.id,
          label: t.id,
          class: "font-mono !text-body-sm",
          onRemove: (i) => r.value = r.value.filter((V) => V !== t.id)
        }, null, 8, ["label", "onRemove"]))), 128)),
        c(E, {
          modelValue: v.value,
          "onUpdate:modelValue": x[0] || (x[0] = (t) => v.value = t),
          label: s.addFieldLabel,
          options: A.value
        }, null, 8, ["modelValue", "label", "options"])
      ]),
      c(d(z), {
        type: "multiple",
        "default-value": s.defaultOpen ?? [],
        class: "flex flex-col gap-3"
      }, {
        default: u(() => [
          (a(!0), n(h, null, b(g.value, (t) => (a(), y(d(F), {
            key: t.id,
            value: t.id,
            class: "group overflow-hidden rounded-control border border-line bg-surface"
          }, {
            default: u(() => [
              c(d(M), { as: "h3" }, {
                default: u(() => [
                  c(d(B), {
                    class: k(["flex min-h-touch w-full items-center gap-3 bg-surface-muted px-4 py-3 text-left", d(C)])
                  }, {
                    default: u(() => [
                      c(d(N), {
                        class: "size-4 shrink-0 -rotate-90 group-data-[state=open]:rotate-0",
                        "aria-hidden": "true"
                      }),
                      e("span", P, l(t.id), 1),
                      c(I, {
                        class: "ml-auto",
                        type: t.type
                      }, null, 8, ["type"])
                    ]),
                    _: 2
                  }, 1032, ["class"])
                ]),
                _: 2
              }, 1024),
              c(d(D), { class: "px-4 py-4" }, {
                default: u(() => [
                  e("p", U, [
                    e("span", null, [
                      f(l(s.labels.distinct) + ": ", 1),
                      e("b", j, l(t.distinct), 1)
                    ]),
                    e("span", null, [
                      f(l(s.labels.null) + ": ", 1),
                      e("b", q, l(t.nulls), 1)
                    ]),
                    e("span", null, [
                      f(l(s.labels.total) + ": ", 1),
                      e("b", G, l(t.total), 1)
                    ])
                  ]),
                  t.histogram ? (a(), n("div", J, [
                    c(S, {
                      values: t.histogram,
                      size: "lg",
                      label: t.histogramCaption
                    }, null, 8, ["values", "label"]),
                    t.histogramRange ? (a(), n("p", K, [
                      e("span", null, l(t.histogramRange[0]), 1),
                      e("span", Q, l(t.histogramCaption), 1),
                      e("span", W, l(t.histogramRange[1]), 1)
                    ])) : _("", !0)
                  ])) : _("", !0),
                  t.values?.length ? (a(), n("div", X, [
                    e("table", Y, [
                      e("thead", null, [
                        e("tr", Z, [
                          e("th", ee, l(s.labels.value), 1),
                          e("th", te, l(s.labels.count), 1),
                          e("th", le, l(s.labels.percentage), 1)
                        ])
                      ]),
                      e("tbody", null, [
                        (a(!0), n(h, null, b(t.values, (i) => (a(), n("tr", {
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
                    ]),
                    e("button", {
                      type: "button",
                      class: k(["mt-3 text-body-sm font-bold underline underline-offset-2 hover:text-ink-muted", d(C)]),
                      onClick: (i) => o.$emit("show-all", t.id)
                    }, l(s.labels.showAll), 11, ie)
                  ])) : _("", !0)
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
