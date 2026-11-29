import { defineComponent as f, ref as p, onBeforeUnmount as m, openBlock as l, createBlock as o, createSlots as s, withCtx as n, createElementVNode as v, toDisplayString as y, unref as r } from "vue";
import { Check as C, X as b } from "@lucide/vue";
import h from "../Button/Button.vue.js";
const k = { "aria-live": "polite" }, w = /* @__PURE__ */ f({
  __name: "CopyButton",
  props: {
    value: {},
    label: { default: "Copy" },
    copiedLabel: { default: "Copied" },
    failedLabel: { default: "Copy failed" },
    variant: { default: "primary" }
  },
  emits: ["copy", "copy-failed"],
  setup(a, { emit: d }) {
    const t = a, c = d, e = p();
    let i;
    async function u() {
      try {
        await navigator.clipboard.writeText(t.value), e.value = "copied", c("copy", t.value);
      } catch {
        e.value = "failed", c("copy-failed", t.value);
      }
      clearTimeout(i), i = setTimeout(() => {
        e.value = void 0;
      }, 2e3);
    }
    return m(() => clearTimeout(i)), (x, B) => (l(), o(h, {
      variant: a.variant,
      onClick: u
    }, s({
      default: n(() => [
        v("span", k, y(e.value === "copied" ? a.copiedLabel : e.value === "failed" ? a.failedLabel : a.label), 1)
      ]),
      _: 2
    }, [
      e.value ? {
        name: "leading",
        fn: n(() => [
          e.value === "copied" ? (l(), o(r(C), {
            key: 0,
            class: "size-4",
            "aria-hidden": "true"
          })) : (l(), o(r(b), {
            key: 1,
            class: "size-4",
            "aria-hidden": "true"
          }))
        ]),
        key: "0"
      } : void 0
    ]), 1032, ["variant"]));
  }
});
export {
  w as default
};
