import { defineComponent as f, useModel as p, useId as k, openBlock as s, createElementBlock as i, normalizeClass as a, withDirectives as h, createElementVNode as o, unref as d, vModelCheckbox as y, createBlock as x, createCommentVNode as n, renderSlot as m, createTextVNode as v, toDisplayString as r, mergeModels as C } from "vue";
import { Check as g } from "@lucide/vue";
const z = ["disabled", "aria-describedby"], V = {
  key: 0,
  class: "flex size-5 shrink-0 items-center justify-center text-ink-muted [&>svg]:size-5",
  "aria-hidden": "true"
}, B = { class: "min-w-0 flex-1" }, w = { class: "flex items-baseline justify-between gap-2" }, M = {
  key: 0,
  class: "shrink-0 text-body-sm text-ink-muted"
}, j = ["id"], D = /* @__PURE__ */ f({
  __name: "Checkbox",
  props: /* @__PURE__ */ C({
    label: {},
    count: {},
    description: {},
    disabled: { type: Boolean },
    emphasizeChecked: { type: Boolean, default: !0 }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = p(e, "modelValue"), c = k();
    return (l, u) => (s(), i("label", {
      class: a([
        "flex items-start gap-2.5 text-body pointer-coarse:min-h-touch pointer-coarse:py-2.5",
        e.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      ])
    }, [
      h(o("input", {
        "onUpdate:modelValue": u[0] || (u[0] = (b) => t.value = b),
        type: "checkbox",
        class: "peer sr-only",
        disabled: e.disabled,
        "aria-describedby": e.description ? d(c) : void 0
      }, null, 8, z), [
        [y, t.value]
      ]),
      o("span", {
        class: a([
          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-inner border-1.5 transition-colors",
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
          t.value ? "border-ink bg-ink text-primary-on" : "border-ink-subtle bg-surface"
        ]),
        "aria-hidden": "true"
      }, [
        t.value ? (s(), x(d(g), {
          key: 0,
          class: "size-3",
          "stroke-width": 3
        })) : n("", !0)
      ], 2),
      l.$slots.icon ? (s(), i("span", V, [
        m(l.$slots, "icon")
      ])) : n("", !0),
      o("span", B, [
        o("span", w, [
          o("span", {
            class: a(e.emphasizeChecked && t.value ? "font-bold" : "")
          }, [
            m(l.$slots, "default", {}, () => [
              v(r(e.label), 1)
            ])
          ], 2),
          e.count !== void 0 ? (s(), i("span", M, r(e.count), 1)) : n("", !0)
        ]),
        e.description ? (s(), i("span", {
          key: 0,
          id: d(c),
          class: "mt-0.5 block text-caption text-ink-muted"
        }, r(e.description), 9, j)) : n("", !0)
      ])
    ], 2));
  }
});
export {
  D as default
};
