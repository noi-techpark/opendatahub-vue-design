import { defineComponent as x, useModel as h, computed as r, openBlock as a, createBlock as d, unref as u, normalizeClass as i, withCtx as c, createElementBlock as g, Fragment as b, renderList as v, createTextVNode as k, toDisplayString as y, mergeModels as w } from "vue";
import { ToggleGroupRoot as z, ToggleGroupItem as C } from "reka-ui";
import { focusRing as B } from "../../../utils/classes.js";
const M = /* @__PURE__ */ x({
  __name: "SegmentedControl",
  props: /* @__PURE__ */ w({
    options: {},
    shape: { default: "square" },
    size: { default: "md" },
    block: { type: Boolean },
    allowDeselect: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(t) {
    const e = t, s = h(t, "modelValue");
    function p(o) {
      const n = typeof o == "string" ? o : void 0;
      n === void 0 && !e.allowDeselect || (s.value = n);
    }
    const m = r(() => e.shape === "plain" ? ["inline-flex items-center gap-1", e.block ? "flex w-full" : ""] : [
      "inline-flex items-stretch border border-ink bg-surface text-ink pointer-coarse:min-h-touch",
      e.shape === "pill" ? e.size === "lg" ? "h-9 rounded-full p-0.5" : e.size === "md" ? "h-[30.5px] rounded-full" : "h-[26px] rounded-full" : [e.size === "md" ? "h-[34.5px]" : "h-[30.5px]", "rounded-control p-0.5"],
      e.block ? "flex w-full" : ""
    ]), f = r(() => [
      "inline-flex items-center justify-center whitespace-nowrap transition-colors hover:bg-surface-muted data-[state=on]:bg-ink data-[state=on]:text-primary-on",
      B,
      e.shape === "plain" ? "h-8 rounded-control px-3 text-body pointer-coarse:min-h-touch" : [
        "data-[state=on]:font-bold",
        e.size === "lg" ? "text-body" : "text-body-sm",
        e.shape === "pill" ? e.size === "lg" ? "rounded-full px-4" : "rounded-full px-3" : "rounded-inner px-2"
      ],
      e.block ? "flex-1" : ""
    ]);
    return (o, n) => (a(), d(u(z), {
      type: "single",
      "model-value": s.value,
      class: i(m.value),
      "onUpdate:modelValue": p
    }, {
      default: c(() => [
        (a(!0), g(b, null, v(t.options, (l) => (a(), d(u(C), {
          key: l.value,
          value: l.value,
          disabled: l.disabled,
          class: i(f.value)
        }, {
          default: c(() => [
            k(y(l.label), 1)
          ]),
          _: 2
        }, 1032, ["value", "disabled", "class"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value", "class"]));
  }
});
export {
  M as default
};
