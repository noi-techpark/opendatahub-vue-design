import { defineComponent as K, useModel as W, useAttrs as Y, useId as Z, computed as r, ref as z, openBlock as t, createElementBlock as n, normalizeClass as b, unref as l, createElementVNode as M, toDisplayString as v, createBlock as S, resolveDynamicComponent as _, createCommentVNode as m, withDirectives as ee, mergeProps as V, Fragment as F, renderList as P, vModelSelect as le, withCtx as u, createVNode as s, createTextVNode as ae, mergeModels as $ } from "vue";
import { ChevronUp as te, Check as se, ChevronDown as A, X as ie } from "@lucide/vue";
import { SelectRoot as oe, SelectTrigger as re, SelectPortal as ne, SelectContent as ue, SelectScrollUpButton as de, SelectViewport as ce, SelectItem as ve, SelectItemText as me, SelectItemIndicator as fe, SelectScrollDownButton as be } from "reka-ui";
import { useMediaQuery as he } from "../../../utils/useMediaQuery.js";
import pe from "../../actions/IconButton/IconButton.vue.js";
import { valueStart as ye, valueEnd as xe, controlClasses as ke, listClasses as ge, itemClasses as Ce, descriptionClasses as Se, indicatorClasses as we } from "./classes.js";
import { fromItem as ze, toItem as E } from "./option.js";
import Ve from "./SelectSearchable.vue.js";
import { useListPortal as qe } from "./useListPortal.js";
const Be = ["for"], Ie = {
  key: 1,
  class: "mr-1 shrink-0",
  "aria-hidden": "true"
}, Le = ["id", "aria-invalid"], Ue = ["value", "disabled"], De = {
  key: 0,
  class: "mr-1 shrink-0",
  "aria-hidden": "true"
}, Ne = ["aria-hidden"], Te = {
  key: 1,
  class: "sr-only"
}, Me = ["name", "value", "required", "disabled"], Fe = {
  key: 6,
  class: "absolute right-8 top-1/2 flex -translate-y-1/2"
}, He = /* @__PURE__ */ K({
  inheritAttrs: !1,
  __name: "Select",
  props: /* @__PURE__ */ $({
    label: {},
    options: {},
    prefix: {},
    icon: {},
    size: { default: "md" },
    block: { type: Boolean },
    invalid: { type: Boolean },
    to: {},
    searchable: { type: Boolean },
    allowCustom: { type: Boolean },
    emptyText: { default: "No matches" },
    customLabel: { default: "Use “{text}”" },
    moreLabel: { default: "{count} more, keep typing to narrow the list" },
    clearable: { type: Boolean },
    clearLabel: { default: "Clear" }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ $(["search"], ["update:modelValue"]),
  setup(e, { emit: j }) {
    const d = e, i = W(e, "modelValue"), O = j, o = Y(), R = Z(), h = r(() => typeof o.id == "string" ? o.id : R), p = r(() => d.invalid || o["aria-invalid"] === !0 || o["aria-invalid"] === "true"), Q = he("(pointer: coarse)"), f = r(() => Q.value && !d.searchable), y = r(() => o.disabled !== void 0 && o.disabled !== !1), x = r(() => d.options.find((C) => C.value === i.value)), q = r(() => x.value?.label ?? ""), B = r(() => {
      const { id: C, disabled: c, name: a, required: Pe, ...J } = o;
      return J;
    }), w = r(() => d.clearable && !y.value && i.value !== void 0 && i.value !== ""), I = r(() => ye(d.size, !!d.icon)), L = r(() => xe(d.size, w.value)), U = r(() => typeof o.name == "string" && o.name ? o.name : void 0), k = r(() => o.required !== void 0 && o.required !== !1), g = z(null), D = z(null), N = z(null), { portalTarget: X, onOpenChange: G } = qe(
      () => g.value,
      () => d.to
    );
    function T() {
      d.searchable ? N.value?.focus() : f.value ? g.value?.querySelector("select")?.focus() : D.value?.$el.focus();
    }
    function H() {
      i.value = void 0, T();
    }
    return (C, c) => (t(), n("div", {
      ref_key: "control",
      ref: g,
      class: b([...l(ke)({ size: e.size, block: e.block, invalid: p.value }), f.value ? e.size === "lg" ? "px-4" : "px-3" : ""])
    }, [
      M("label", {
        for: h.value,
        class: "sr-only"
      }, v(e.label), 9, Be),
      e.icon ? (t(), S(_(e.icon), {
        key: 0,
        class: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted",
        "aria-hidden": "true"
      })) : m("", !0),
      e.prefix && f.value ? (t(), n("span", Ie, v(e.prefix), 1)) : m("", !0),
      f.value ? ee((t(), n("select", V({
        key: 2,
        id: h.value,
        "onUpdate:modelValue": c[0] || (c[0] = (a) => i.value = a)
      }, C.$attrs, {
        "aria-invalid": p.value ? !0 : void 0,
        class: [
          "h-full min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent outline-none disabled:cursor-not-allowed",
          e.icon ? "pl-6" : "",
          w.value ? "pr-12" : "pr-6"
        ]
      }), [
        (t(!0), n(F, null, P(e.options, (a) => (t(), n("option", {
          key: a.value,
          value: a.value,
          disabled: a.disabled
        }, v(a.label), 9, Ue))), 128))
      ], 16, Le)), [
        [le, i.value]
      ]) : e.searchable ? (t(), S(Ve, V({
        key: 3,
        id: h.value,
        ref_key: "searchField",
        ref: N,
        modelValue: i.value,
        "onUpdate:modelValue": c[1] || (c[1] = (a) => i.value = a)
      }, B.value, {
        "aria-invalid": p.value ? !0 : void 0,
        label: e.label,
        options: e.options,
        control: g.value,
        to: e.to,
        prefix: e.prefix,
        disabled: y.value,
        required: k.value,
        "start-class": I.value,
        "end-class": L.value,
        "allow-custom": e.allowCustom,
        "empty-text": e.emptyText,
        "custom-label": e.customLabel,
        "more-label": e.moreLabel,
        onSearch: c[2] || (c[2] = (a) => O("search", a))
      }), null, 16, ["id", "modelValue", "aria-invalid", "label", "options", "control", "to", "prefix", "disabled", "required", "start-class", "end-class", "allow-custom", "empty-text", "custom-label", "more-label"])) : (t(), S(l(oe), {
        key: 4,
        "model-value": i.value === void 0 ? void 0 : l(E)(i.value),
        disabled: y.value,
        required: k.value,
        "onUpdate:modelValue": c[3] || (c[3] = (a) => i.value = l(ze)(a)),
        "onUpdate:open": l(G)
      }, {
        default: u(() => [
          s(l(re), V({
            id: h.value,
            ref_key: "trigger",
            ref: D
          }, B.value, {
            "data-value": i.value,
            "aria-invalid": p.value ? !0 : void 0,
            class: [
              "flex h-full min-w-0 flex-1 cursor-pointer items-center bg-transparent text-left outline-none disabled:cursor-not-allowed",
              I.value,
              L.value
            ]
          }), {
            default: u(() => [
              e.prefix ? (t(), n("span", De, v(e.prefix), 1)) : m("", !0),
              M("span", {
                class: "truncate",
                "aria-hidden": x.value?.short ? !0 : void 0
              }, v(x.value?.short ?? q.value), 9, Ne),
              x.value?.short ? (t(), n("span", Te, v(q.value), 1)) : m("", !0)
            ]),
            _: 1
          }, 16, ["id", "data-value", "aria-invalid", "class"]),
          s(l(ne), { to: l(X) }, {
            default: u(() => [
              s(l(ue), {
                position: "popper",
                "side-offset": 4,
                "collision-padding": 16,
                class: b([
                  l(ge),
                  "max-h-[min(320px,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)]"
                ])
              }, {
                default: u(() => [
                  s(l(de), { class: "flex h-6 items-center justify-center text-ink-muted" }, {
                    default: u(() => [
                      s(l(te), {
                        class: "size-4",
                        "aria-hidden": "true"
                      })
                    ]),
                    _: 1
                  }),
                  s(l(ce), { class: "p-1" }, {
                    default: u(() => [
                      (t(!0), n(F, null, P(e.options, (a) => (t(), S(l(ve), {
                        key: a.value,
                        value: l(E)(a.value),
                        "data-value": a.value,
                        disabled: a.disabled,
                        class: b(l(Ce))
                      }, {
                        default: u(() => [
                          s(l(me), null, {
                            default: u(() => [
                              ae(v(a.label), 1)
                            ]),
                            _: 2
                          }, 1024),
                          a.description ? (t(), n("span", {
                            key: 0,
                            class: b(l(Se))
                          }, v(a.description), 3)) : m("", !0),
                          s(l(fe), {
                            class: b(l(we))
                          }, {
                            default: u(() => [
                              s(l(se), {
                                class: "size-4",
                                "aria-hidden": "true"
                              })
                            ]),
                            _: 1
                          }, 8, ["class"])
                        ]),
                        _: 2
                      }, 1032, ["value", "data-value", "disabled", "class"]))), 128))
                    ]),
                    _: 1
                  }),
                  s(l(be), { class: "flex h-6 items-center justify-center text-ink-muted" }, {
                    default: u(() => [
                      s(l(A), {
                        class: "size-4",
                        "aria-hidden": "true"
                      })
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }, 8, ["class"])
            ]),
            _: 1
          }, 8, ["to"])
        ]),
        _: 1
      }, 8, ["model-value", "disabled", "required", "onUpdate:open"])),
      !f.value && (U.value || k.value) ? (t(), n("input", {
        key: 5,
        type: "text",
        name: U.value,
        value: i.value ?? "",
        required: k.value,
        disabled: y.value,
        tabindex: "-1",
        autocomplete: "off",
        "aria-hidden": "true",
        class: "sr-only",
        onFocus: T
      }, null, 40, Me)) : m("", !0),
      w.value ? (t(), n("span", Fe, [
        s(pe, {
          label: e.clearLabel,
          onClick: H
        }, {
          default: u(() => [
            s(l(ie), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ]),
          _: 1
        }, 8, ["label"])
      ])) : m("", !0),
      s(l(A), {
        class: "pointer-events-none absolute right-3 size-4 text-ink-muted",
        "aria-hidden": "true"
      })
    ], 2));
  }
});
export {
  He as default
};
