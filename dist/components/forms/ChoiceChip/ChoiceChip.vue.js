import { defineComponent as r, useModel as l, openBlock as d, createElementBlock as a, normalizeClass as i, unref as s, renderSlot as c, mergeModels as u } from "vue";
import { focusRing as p, touchTarget as b } from "../../../utils/classes.js";
const f = ["aria-pressed", "disabled"], y = /* @__PURE__ */ r({
  __name: "ChoiceChip",
  props: /* @__PURE__ */ u({
    disabled: { type: Boolean }
  }, {
    selected: { type: Boolean, default: !1 },
    selectedModifiers: {}
  }),
  emits: ["update:selected"],
  setup(t) {
    const e = l(t, "selected");
    return (n, o) => (d(), a("button", {
      type: "button",
      "aria-pressed": e.value,
      disabled: t.disabled,
      class: i([
        "inline-flex h-[28.5px] items-center justify-center whitespace-nowrap rounded-control border px-2.5 text-body-sm transition-colors disabled:pointer-events-none disabled:opacity-50",
        e.value ? "border-ink bg-ink text-primary-on" : "border-line bg-surface text-ink hover:bg-surface-muted",
        s(p),
        s(b)
      ]),
      onClick: o[0] || (o[0] = (m) => e.value = !e.value)
    }, [
      c(n.$slots, "default")
    ], 10, f));
  }
});
export {
  y as default
};
