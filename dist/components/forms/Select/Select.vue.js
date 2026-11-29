import { defineComponent as Q, useModel as Y, useAttrs as _, useId as G, computed as u, ref as B, onBeforeUnmount as H, openBlock as n, createElementBlock as d, normalizeClass as T, unref as t, createElementVNode as M, toDisplayString as v, createBlock as S, resolveDynamicComponent as J, createCommentVNode as f, withDirectives as K, mergeProps as U, Fragment as E, renderList as N, vModelSelect as W, withCtx as s, createVNode as o, createTextVNode as X, mergeModels as Z } from "vue";
import { ChevronUp as ee, Check as te, ChevronDown as L } from "@lucide/vue";
import { SelectRoot as ae, SelectTrigger as le, SelectPortal as ie, SelectContent as ne, SelectScrollUpButton as oe, SelectViewport as re, SelectItem as se, SelectItemText as de, SelectItemIndicator as ue, SelectScrollDownButton as ce } from "reka-ui";
import { useMediaQuery as ve } from "../../../utils/useMediaQuery.js";
const fe = ["for"], me = {
  key: 1,
  class: "mr-1 shrink-0",
  "aria-hidden": "true"
}, be = ["id", "aria-invalid"], he = ["value", "disabled"], pe = ["name", "value", "required", "disabled"], ge = {
  key: 0,
  class: "mr-1 shrink-0",
  "aria-hidden": "true"
}, xe = ["aria-hidden"], ke = {
  key: 1,
  class: "sr-only"
}, P = "\0empty", ye = "relative flex min-h-9 [@media(any-pointer:coarse)]:min-h-touch cursor-pointer select-none items-center gap-2 rounded-inner px-3 text-body text-ink outline-none data-[highlighted]:bg-surface-muted data-[state=checked]:font-bold data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-disabled", Ie = /* @__PURE__ */ Q({
  inheritAttrs: !1,
  __name: "Select",
  props: /* @__PURE__ */ Z({
    label: {},
    options: {},
    prefix: {},
    icon: {},
    size: { default: "md" },
    block: { type: Boolean },
    invalid: { type: Boolean },
    to: {}
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const h = e, c = Y(e, "modelValue"), i = _(), A = G(), p = u(() => typeof i.id == "string" ? i.id : A), g = u(() => h.invalid || i["aria-invalid"] === !0 || i["aria-invalid"] === "true"), x = ve("(pointer: coarse)"), z = u(() => i.disabled !== void 0 && i.disabled !== !1), m = u(() => h.options.find((a) => a.value === c.value)), C = u(() => m.value?.label ?? ""), D = (a) => a === "" ? P : a, O = (a) => a === P ? "" : a, $ = u(() => {
      const { id: a, disabled: r, name: l, required: we, ...R } = i;
      return R;
    }), I = u(() => typeof i.name == "string" && i.name ? i.name : void 0), k = u(() => i.required !== void 0 && i.required !== !1), y = B(null), V = B("body");
    let b = null;
    function q(a) {
      a.preventDefault(), a.stopImmediatePropagation();
    }
    function w() {
      b?.removeEventListener("cancel", q, { capture: !0 }), b = null;
    }
    function j(a) {
      if (a) {
        const r = y.value?.$el.closest("dialog") ?? null;
        V.value = h.to ?? r ?? "body", w(), r && (b = r, r.addEventListener("cancel", q, { capture: !0 }));
      } else b && setTimeout(w, 0);
    }
    H(w);
    function F() {
      y.value?.$el.focus();
    }
    return (a, r) => (n(), d("div", {
      class: T([
        "relative items-center rounded-control border bg-surface text-ink pointer-coarse:min-h-touch",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-surface-muted has-[:disabled]:text-ink-subtle",
        g.value ? "border-danger" : "border-line",
        "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
        e.size === "lg" ? "h-[46px] text-ui" : "h-10 text-body",
        t(x) ? e.size === "lg" ? "px-4" : "px-3" : "",
        e.block ? "flex w-full" : "inline-flex"
      ])
    }, [
      M("label", {
        for: p.value,
        class: "sr-only"
      }, v(e.label), 9, fe),
      e.icon ? (n(), S(J(e.icon), {
        key: 0,
        class: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted",
        "aria-hidden": "true"
      })) : f("", !0),
      e.prefix && t(x) ? (n(), d("span", me, v(e.prefix), 1)) : f("", !0),
      t(x) ? K((n(), d("select", U({
        key: 2,
        id: p.value,
        "onUpdate:modelValue": r[0] || (r[0] = (l) => c.value = l)
      }, a.$attrs, {
        "aria-invalid": g.value ? !0 : void 0,
        class: [
          "h-full min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent pr-6 outline-none disabled:cursor-not-allowed",
          e.icon ? "pl-6" : ""
        ]
      }), [
        (n(!0), d(E, null, N(e.options, (l) => (n(), d("option", {
          key: l.value,
          value: l.value,
          disabled: l.disabled
        }, v(l.label), 9, he))), 128))
      ], 16, be)), [
        [W, c.value]
      ]) : (n(), S(t(ae), {
        key: 3,
        "model-value": D(c.value),
        disabled: z.value,
        required: k.value,
        "onUpdate:modelValue": r[1] || (r[1] = (l) => c.value = O(l)),
        "onUpdate:open": j
      }, {
        default: s(() => [
          I.value || k.value ? (n(), d("input", {
            key: 0,
            type: "text",
            name: I.value,
            value: c.value ?? "",
            required: k.value,
            disabled: z.value,
            tabindex: "-1",
            autocomplete: "off",
            "aria-hidden": "true",
            class: "sr-only",
            onFocus: F
          }, null, 40, pe)) : f("", !0),
          o(t(le), U({
            id: p.value,
            ref_key: "trigger",
            ref: y
          }, $.value, {
            "data-value": c.value,
            "aria-invalid": g.value ? !0 : void 0,
            class: [
              "flex h-full min-w-0 flex-1 cursor-pointer items-center bg-transparent text-left outline-none disabled:cursor-not-allowed",
              e.size === "lg" ? e.icon ? "pl-10 pr-10" : "pl-4 pr-10" : e.icon ? "pl-9 pr-9" : "pl-3 pr-9"
            ]
          }), {
            default: s(() => [
              e.prefix ? (n(), d("span", ge, v(e.prefix), 1)) : f("", !0),
              M("span", {
                class: "truncate",
                "aria-hidden": m.value?.short ? !0 : void 0
              }, v(m.value?.short ?? C.value), 9, xe),
              m.value?.short ? (n(), d("span", ke, v(C.value), 1)) : f("", !0)
            ]),
            _: 1
          }, 16, ["id", "data-value", "aria-invalid", "class"]),
          o(t(ie), { to: V.value }, {
            default: s(() => [
              o(t(ne), {
                position: "popper",
                "side-offset": 4,
                "collision-padding": 16,
                class: "z-50 max-h-[min(320px,var(--reka-select-content-available-height))] min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
              }, {
                default: s(() => [
                  o(t(oe), { class: "flex h-6 items-center justify-center text-ink-muted" }, {
                    default: s(() => [
                      o(t(ee), {
                        class: "size-4",
                        "aria-hidden": "true"
                      })
                    ]),
                    _: 1
                  }),
                  o(t(re), { class: "p-1" }, {
                    default: s(() => [
                      (n(!0), d(E, null, N(e.options, (l) => (n(), S(t(se), {
                        key: l.value,
                        value: D(l.value),
                        "data-value": l.value,
                        disabled: l.disabled,
                        class: T(ye)
                      }, {
                        default: s(() => [
                          o(t(de), null, {
                            default: s(() => [
                              X(v(l.label), 1)
                            ]),
                            _: 2
                          }, 1024),
                          o(t(ue), { class: "ml-auto flex text-accent" }, {
                            default: s(() => [
                              o(t(te), {
                                class: "size-4",
                                "aria-hidden": "true"
                              })
                            ]),
                            _: 1
                          })
                        ]),
                        _: 2
                      }, 1032, ["value", "data-value", "disabled"]))), 128))
                    ]),
                    _: 1
                  }),
                  o(t(ce), { class: "flex h-6 items-center justify-center text-ink-muted" }, {
                    default: s(() => [
                      o(t(L), {
                        class: "size-4",
                        "aria-hidden": "true"
                      })
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              })
            ]),
            _: 1
          }, 8, ["to"])
        ]),
        _: 1
      }, 8, ["model-value", "disabled", "required"])),
      o(t(L), {
        class: "pointer-events-none absolute right-3 size-4 text-ink-muted",
        "aria-hidden": "true"
      })
    ], 2));
  }
});
export {
  Ie as default
};
