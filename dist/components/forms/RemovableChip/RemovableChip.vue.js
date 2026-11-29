import { defineComponent as n, openBlock as r, createElementBlock as l, createTextVNode as a, toDisplayString as s, createElementVNode as m, normalizeClass as c, unref as o, createVNode as u } from "vue";
import { X as f } from "@lucide/vue";
import { touchTarget as b } from "../../../utils/classes.js";
const d = { class: "inline-flex h-7 items-center gap-1.5 rounded-control bg-ink pl-2.5 pr-1.5 text-body text-primary-on" }, p = ["aria-label"], g = /* @__PURE__ */ n({
  __name: "RemovableChip",
  props: {
    label: {},
    removeLabel: { default: "Remove filter" }
  },
  emits: ["remove"],
  setup(e) {
    return (i, t) => (r(), l("span", d, [
      a(s(e.label) + " ", 1),
      m("button", {
        type: "button",
        "aria-label": `${e.removeLabel}: ${e.label}`,
        class: c([
          "inline-flex size-4 items-center justify-center rounded-inner transition-colors hover:bg-primary-on/20",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-on",
          o(b)
        ]),
        onClick: t[0] || (t[0] = (v) => i.$emit("remove"))
      }, [
        u(o(f), {
          class: "size-3.5",
          "aria-hidden": "true"
        })
      ], 10, p)
    ]));
  }
});
export {
  g as default
};
