import { defineComponent as u, useModel as r, computed as s, openBlock as c, createBlock as d, unref as i, mergeModels as p } from "vue";
import { Globe as b } from "@lucide/vue";
import f from "../../forms/Select/Select.vue.js";
const g = /* @__PURE__ */ u({
  __name: "LanguagePicker",
  props: /* @__PURE__ */ p({
    label: {},
    options: {},
    block: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const t = e, l = r(e, "modelValue"), n = s(
      () => t.options.map((o) => ({ ...o, short: o.short ?? o.value.toUpperCase() }))
    );
    return (o, a) => (c(), d(f, {
      modelValue: l.value,
      "onUpdate:modelValue": a[0] || (a[0] = (m) => l.value = m),
      label: e.label,
      options: n.value,
      icon: i(b),
      block: e.block
    }, null, 8, ["modelValue", "label", "options", "icon", "block"]));
  }
});
export {
  g as default
};
