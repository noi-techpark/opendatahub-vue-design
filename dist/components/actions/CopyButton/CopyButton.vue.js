import { defineComponent as v, ref as p, onBeforeUnmount as k, openBlock as l, createElementBlock as b, createVNode as h, withCtx as c, createBlock as i, unref as t, createElementVNode as s, toDisplayString as u, createSlots as C } from "vue";
import { Check as f, X as m, Copy as z } from "@lucide/vue";
import B from "../Button/Button.vue.js";
import L from "../IconButton/IconButton.vue.js";
const x = {
  key: 0,
  class: "inline-flex"
}, T = {
  class: "sr-only",
  role: "status",
  "aria-live": "polite"
}, g = { "aria-live": "polite" }, _ = /* @__PURE__ */ v({
  __name: "CopyButton",
  props: {
    value: {},
    label: { default: "Copy" },
    copiedLabel: { default: "Copied" },
    failedLabel: { default: "Copy failed" },
    variant: { default: "primary" },
    iconOnly: { type: Boolean, default: !1 }
  },
  emits: ["copy", "copy-failed"],
  setup(a, { emit: y }) {
    const o = a, d = y, e = p();
    let n;
    async function r() {
      try {
        await navigator.clipboard.writeText(o.value), e.value = "copied", d("copy", o.value);
      } catch {
        e.value = "failed", d("copy-failed", o.value);
      }
      clearTimeout(n), n = setTimeout(() => {
        e.value = void 0;
      }, 2e3);
    }
    return k(() => clearTimeout(n)), (w, E) => a.iconOnly ? (l(), b("span", x, [
      h(L, {
        label: a.label,
        size: "md",
        onClick: r
      }, {
        default: c(() => [
          e.value === "copied" ? (l(), i(t(f), {
            key: 0,
            class: "size-4",
            "aria-hidden": "true"
          })) : e.value === "failed" ? (l(), i(t(m), {
            key: 1,
            class: "size-4",
            "aria-hidden": "true"
          })) : (l(), i(t(z), {
            key: 2,
            class: "size-4",
            "aria-hidden": "true"
          }))
        ]),
        _: 1
      }, 8, ["label"]),
      s("span", T, u(e.value === "copied" ? a.copiedLabel : e.value === "failed" ? a.failedLabel : ""), 1)
    ])) : (l(), i(B, {
      key: 1,
      variant: a.variant,
      onClick: r
    }, C({
      default: c(() => [
        s("span", g, u(e.value === "copied" ? a.copiedLabel : e.value === "failed" ? a.failedLabel : a.label), 1)
      ]),
      _: 2
    }, [
      e.value ? {
        name: "leading",
        fn: c(() => [
          e.value === "copied" ? (l(), i(t(f), {
            key: 0,
            class: "size-4",
            "aria-hidden": "true"
          })) : (l(), i(t(m), {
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
  _ as default
};
