import { defineComponent as t, openBlock as a, createElementBlock as i, normalizeClass as n, unref as r, createVNode as o } from "vue";
import { GripVertical as l } from "@lucide/vue";
import { focusRing as s } from "../../../utils/classes.js";
const c = ["aria-label", "aria-pressed", "title"], f = /* @__PURE__ */ t({
  __name: "WidgetHandle",
  props: {
    label: {},
    grabbed: { type: Boolean }
  },
  setup(e) {
    return (d, b) => (a(), i("button", {
      type: "button",
      "aria-label": e.label,
      "aria-pressed": e.grabbed,
      title: e.label,
      class: n([
        "widget-handle inline-flex size-9 shrink-0 cursor-grab items-center justify-center rounded-control text-ink-muted hover:bg-surface-muted pointer-coarse:size-11",
        e.grabbed ? "bg-primary text-on-primary hover:bg-primary" : "",
        r(s)
      ])
    }, [
      o(r(l), {
        class: "size-4",
        "aria-hidden": "true"
      })
    ], 10, c));
  }
});
export {
  f as default
};
