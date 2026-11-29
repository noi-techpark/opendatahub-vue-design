import { defineComponent as r, useModel as m, ref as u, openBlock as s, createElementBlock as f, createVNode as d, mergeProps as p, createElementVNode as v, withCtx as c, createBlock as w, resolveDynamicComponent as h, unref as i, mergeModels as V } from "vue";
import { EyeOff as b, Eye as y } from "@lucide/vue";
import k from "../TextInput/TextInput.vue.js";
import g from "../../actions/IconButton/IconButton.vue.js";
const x = { class: "relative w-full min-w-0" }, B = { class: "absolute right-1.5 top-1/2 -translate-y-1/2 text-ink-muted" }, $ = /* @__PURE__ */ r({
  inheritAttrs: !1,
  __name: "PasswordInput",
  props: /* @__PURE__ */ V({
    invalid: { type: Boolean },
    showLabel: { default: "Show password" },
    hideLabel: { default: "Hide password" }
  }, {
    modelValue: { default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(l) {
    const t = m(l, "modelValue"), e = u(!1);
    return (n, a) => (s(), f("div", x, [
      d(k, p({
        modelValue: t.value,
        "onUpdate:modelValue": a[0] || (a[0] = (o) => t.value = o)
      }, n.$attrs, {
        type: e.value ? "text" : "password",
        size: "lg",
        invalid: l.invalid,
        class: "pr-12"
      }), null, 16, ["modelValue", "type", "invalid"]),
      v("span", B, [
        d(g, {
          label: e.value ? l.hideLabel : l.showLabel,
          size: "md",
          onClick: a[1] || (a[1] = (o) => e.value = !e.value)
        }, {
          default: c(() => [
            (s(), w(h(e.value ? i(b) : i(y)), {
              class: "size-5",
              "aria-hidden": "true"
            }))
          ]),
          _: 1
        }, 8, ["label"])
      ])
    ]));
  }
});
export {
  $ as default
};
