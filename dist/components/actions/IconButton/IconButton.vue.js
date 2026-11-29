import { defineComponent as i, openBlock as n, createElementBlock as r, normalizeClass as a, unref as o, renderSlot as c } from "vue";
import { focusRing as u, touchTarget as d } from "../../../utils/classes.js";
const m = ["aria-label", "title", "aria-pressed"], p = /* @__PURE__ */ i({
  __name: "IconButton",
  props: {
    label: {},
    size: { default: "sm" },
    pressed: { type: Boolean, default: void 0 }
  },
  emits: ["click"],
  setup(e) {
    return (t, l) => (n(), r("button", {
      type: "button",
      "aria-label": e.label,
      title: e.label,
      "aria-pressed": e.pressed,
      class: a([
        "inline-flex items-center justify-center rounded-control text-ink transition-colors hover:bg-surface-muted",
        e.size === "sm" ? "size-6" : "size-9",
        o(u),
        o(d)
      ]),
      onClick: l[0] || (l[0] = (s) => t.$emit("click", s))
    }, [
      c(t.$slots, "default")
    ], 10, m));
  }
});
export {
  p as default
};
