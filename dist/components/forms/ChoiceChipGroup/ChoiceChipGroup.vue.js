import { defineComponent as s, useModel as n, openBlock as t, createBlock as r, unref as l, withCtx as i, createElementBlock as u, Fragment as c, renderList as b, normalizeClass as m, createTextVNode as f, toDisplayString as p, mergeModels as x } from "vue";
import { RadioGroupRoot as h, RadioGroupItem as k } from "reka-ui";
import { focusRing as y, touchTarget as g } from "../../../utils/classes.js";
const B = /* @__PURE__ */ s({
  __name: "ChoiceChipGroup",
  props: /* @__PURE__ */ x({
    options: {},
    label: {},
    labelledby: {},
    disabled: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(a) {
    const d = n(a, "modelValue");
    return (v, o) => (t(), r(l(h), {
      modelValue: d.value,
      "onUpdate:modelValue": o[0] || (o[0] = (e) => d.value = e),
      "aria-label": a.label,
      "aria-labelledby": a.labelledby,
      disabled: a.disabled,
      class: "flex flex-wrap gap-2"
    }, {
      default: i(() => [
        (t(!0), u(c, null, b(a.options, (e) => (t(), r(l(k), {
          key: e.value,
          value: e.value,
          disabled: e.disabled,
          class: m([
            "inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full bg-surface px-[15px] text-body text-ink transition-colors disabled:pointer-events-none disabled:opacity-50",
            "border border-line data-[state=unchecked]:hover:bg-surface-muted",
            "data-[state=checked]:border-2 data-[state=checked]:border-ink data-[state=checked]:px-3.5 data-[state=checked]:font-bold",
            l(y),
            l(g)
          ])
        }, {
          default: i(() => [
            f(p(e.label), 1)
          ]),
          _: 2
        }, 1032, ["value", "disabled", "class"]))), 128))
      ]),
      _: 1
    }, 8, ["modelValue", "aria-label", "aria-labelledby", "disabled"]));
  }
});
export {
  B as default
};
