import { defineComponent as d, useModel as s, openBlock as n, createBlock as r, unref as e, normalizeClass as i, withCtx as c, createVNode as u, mergeModels as m } from "vue";
import { SwitchRoot as b, SwitchThumb as f } from "reka-ui";
import { focusRing as p, touchTarget as h } from "../../../utils/classes.js";
const V = /* @__PURE__ */ d({
  __name: "Toggle",
  props: /* @__PURE__ */ m({
    label: {},
    disabled: { type: Boolean }
  }, {
    modelValue: { type: Boolean, default: !1 },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(a) {
    const l = s(a, "modelValue");
    return (g, o) => (n(), r(e(b), {
      modelValue: l.value,
      "onUpdate:modelValue": o[0] || (o[0] = (t) => l.value = t),
      "aria-label": a.label,
      disabled: a.disabled,
      class: i([
        "inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-line px-0.5 transition-colors data-[state=checked]:bg-accent disabled:cursor-not-allowed disabled:opacity-50",
        e(p),
        e(h)
      ])
    }, {
      default: c(() => [
        u(e(f), { class: "pointer-events-none block size-4 translate-x-0 rounded-full bg-surface shadow-[0_0_0_1px_rgb(var(--color-ink-subtle)/0.4)] transition-transform data-[state=checked]:translate-x-4 data-[state=checked]:shadow-none" })
      ]),
      _: 1
    }, 8, ["modelValue", "aria-label", "disabled", "class"]));
  }
});
export {
  V as default
};
