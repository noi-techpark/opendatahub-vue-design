import { defineComponent as G, useModel as H, useAttrs as J, useId as K, computed as r, ref as z, openBlock as t, createElementBlock as n, normalizeClass as b, unref as l, createElementVNode as M, toDisplayString as c, createBlock as w, resolveDynamicComponent as W, createCommentVNode as m, withDirectives as Y, mergeProps as V, Fragment as F, renderList as P, vModelSelect as Z, withCtx as u, createVNode as s, createTextVNode as _, mergeModels as ee } from "vue";
import { ChevronUp as le, Check as ae, ChevronDown as $, X as te } from "@lucide/vue";
import { SelectRoot as se, SelectTrigger as ie, SelectPortal as oe, SelectContent as re, SelectScrollUpButton as ne, SelectViewport as ue, SelectItem as de, SelectItemText as ce, SelectItemIndicator as ve, SelectScrollDownButton as me } from "reka-ui";
import { useMediaQuery as fe } from "../../../utils/useMediaQuery.js";
import be from "../../actions/IconButton/IconButton.vue.js";
import { valueStart as he, valueEnd as pe, controlClasses as ye, listClasses as xe, itemClasses as ke, descriptionClasses as ge, indicatorClasses as Ce } from "./classes.js";
import { fromItem as we, toItem as A } from "./option.js";
import Se from "./SelectSearchable.vue.js";
import { useListPortal as ze } from "./useListPortal.js";
const Ve = ["for"], qe = {
  key: 1,
  class: "mr-1 shrink-0",
  "aria-hidden": "true"
}, Be = ["id", "aria-invalid"], Ie = ["value", "disabled"], Le = {
  key: 0,
  class: "mr-1 shrink-0",
  "aria-hidden": "true"
}, Ue = ["aria-hidden"], De = {
  key: 1,
  class: "sr-only"
}, Ne = ["name", "value", "required", "disabled"], Te = {
  key: 6,
  class: "absolute right-8 top-1/2 flex -translate-y-1/2"
}, Xe = /* @__PURE__ */ G({
  inheritAttrs: !1,
  __name: "Select",
  props: /* @__PURE__ */ ee({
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
  emits: ["update:modelValue"],
  setup(e) {
    const d = e, i = H(e, "modelValue"), o = J(), E = K(), h = r(() => typeof o.id == "string" ? o.id : E), p = r(() => d.invalid || o["aria-invalid"] === !0 || o["aria-invalid"] === "true"), j = fe("(pointer: coarse)"), f = r(() => j.value && !d.searchable), y = r(() => o.disabled !== void 0 && o.disabled !== !1), x = r(() => d.options.find((C) => C.value === i.value)), q = r(() => x.value?.label ?? ""), B = r(() => {
      const { id: C, disabled: v, name: a, required: Me, ...X } = o;
      return X;
    }), S = r(() => d.clearable && !y.value && i.value !== void 0 && i.value !== ""), I = r(() => he(d.size, !!d.icon)), L = r(() => pe(d.size, S.value)), U = r(() => typeof o.name == "string" && o.name ? o.name : void 0), k = r(() => o.required !== void 0 && o.required !== !1), g = z(null), D = z(null), N = z(null), { portalTarget: O, onOpenChange: R } = ze(
      () => g.value,
      () => d.to
    );
    function T() {
      d.searchable ? N.value?.focus() : f.value ? g.value?.querySelector("select")?.focus() : D.value?.$el.focus();
    }
    function Q() {
      i.value = void 0, T();
    }
    return (C, v) => (t(), n("div", {
      ref_key: "control",
      ref: g,
      class: b([...l(ye)({ size: e.size, block: e.block, invalid: p.value }), f.value ? e.size === "lg" ? "px-4" : "px-3" : ""])
    }, [
      M("label", {
        for: h.value,
        class: "sr-only"
      }, c(e.label), 9, Ve),
      e.icon ? (t(), w(W(e.icon), {
        key: 0,
        class: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted",
        "aria-hidden": "true"
      })) : m("", !0),
      e.prefix && f.value ? (t(), n("span", qe, c(e.prefix), 1)) : m("", !0),
      f.value ? Y((t(), n("select", V({
        key: 2,
        id: h.value,
        "onUpdate:modelValue": v[0] || (v[0] = (a) => i.value = a)
      }, C.$attrs, {
        "aria-invalid": p.value ? !0 : void 0,
        class: [
          "h-full min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent outline-none disabled:cursor-not-allowed",
          e.icon ? "pl-6" : "",
          S.value ? "pr-12" : "pr-6"
        ]
      }), [
        (t(!0), n(F, null, P(e.options, (a) => (t(), n("option", {
          key: a.value,
          value: a.value,
          disabled: a.disabled
        }, c(a.label), 9, Ie))), 128))
      ], 16, Be)), [
        [Z, i.value]
      ]) : e.searchable ? (t(), w(Se, V({
        key: 3,
        id: h.value,
        ref_key: "searchField",
        ref: N,
        modelValue: i.value,
        "onUpdate:modelValue": v[1] || (v[1] = (a) => i.value = a)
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
        "more-label": e.moreLabel
      }), null, 16, ["id", "modelValue", "aria-invalid", "label", "options", "control", "to", "prefix", "disabled", "required", "start-class", "end-class", "allow-custom", "empty-text", "custom-label", "more-label"])) : (t(), w(l(se), {
        key: 4,
        "model-value": i.value === void 0 ? void 0 : l(A)(i.value),
        disabled: y.value,
        required: k.value,
        "onUpdate:modelValue": v[2] || (v[2] = (a) => i.value = l(we)(a)),
        "onUpdate:open": l(R)
      }, {
        default: u(() => [
          s(l(ie), V({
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
              e.prefix ? (t(), n("span", Le, c(e.prefix), 1)) : m("", !0),
              M("span", {
                class: "truncate",
                "aria-hidden": x.value?.short ? !0 : void 0
              }, c(x.value?.short ?? q.value), 9, Ue),
              x.value?.short ? (t(), n("span", De, c(q.value), 1)) : m("", !0)
            ]),
            _: 1
          }, 16, ["id", "data-value", "aria-invalid", "class"]),
          s(l(oe), { to: l(O) }, {
            default: u(() => [
              s(l(re), {
                position: "popper",
                "side-offset": 4,
                "collision-padding": 16,
                class: b([
                  l(xe),
                  "max-h-[min(320px,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)]"
                ])
              }, {
                default: u(() => [
                  s(l(ne), { class: "flex h-6 items-center justify-center text-ink-muted" }, {
                    default: u(() => [
                      s(l(le), {
                        class: "size-4",
                        "aria-hidden": "true"
                      })
                    ]),
                    _: 1
                  }),
                  s(l(ue), { class: "p-1" }, {
                    default: u(() => [
                      (t(!0), n(F, null, P(e.options, (a) => (t(), w(l(de), {
                        key: a.value,
                        value: l(A)(a.value),
                        "data-value": a.value,
                        disabled: a.disabled,
                        class: b(l(ke))
                      }, {
                        default: u(() => [
                          s(l(ce), null, {
                            default: u(() => [
                              _(c(a.label), 1)
                            ]),
                            _: 2
                          }, 1024),
                          a.description ? (t(), n("span", {
                            key: 0,
                            class: b(l(ge))
                          }, c(a.description), 3)) : m("", !0),
                          s(l(ve), {
                            class: b(l(Ce))
                          }, {
                            default: u(() => [
                              s(l(ae), {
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
                  s(l(me), { class: "flex h-6 items-center justify-center text-ink-muted" }, {
                    default: u(() => [
                      s(l($), {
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
      }, null, 40, Ne)) : m("", !0),
      S.value ? (t(), n("span", Te, [
        s(be, {
          label: e.clearLabel,
          onClick: Q
        }, {
          default: u(() => [
            s(l(te), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ]),
          _: 1
        }, 8, ["label"])
      ])) : m("", !0),
      s(l($), {
        class: "pointer-events-none absolute right-3 size-4 text-ink-muted",
        "aria-hidden": "true"
      })
    ], 2));
  }
});
export {
  Xe as default
};
