import { defineComponent as f, computed as i, openBlock as s, createBlock as l, normalizeClass as d, withCtx as b, renderSlot as o, createElementBlock as g, unref as m } from "vue";
import { Loader2 as p } from "@lucide/vue";
import { focusRing as h, touchTarget as v } from "../../../utils/classes.js";
import y from "../SmartLink/SmartLink.vue.js";
const x = ["type", "disabled", "aria-busy"], w = /* @__PURE__ */ f({
  __name: "Button",
  props: {
    variant: { default: "secondary" },
    size: { default: "md" },
    href: {},
    type: { default: "button" },
    disabled: { type: Boolean },
    loading: { type: Boolean },
    block: { type: Boolean }
  },
  setup(t) {
    const e = t, c = {
      primary: "bg-primary text-primary-on font-bold hover:bg-ink",
      secondary: "border border-line-strong bg-surface text-ink font-bold hover:bg-surface-muted",
      accent: "bg-accent text-accent-on font-bold hover:bg-accent-strong",
      "accent-outline": "border-1.5 border-accent bg-surface text-ink font-bold hover:bg-surface-muted",
      ghost: "text-ink font-semibold hover:bg-surface-muted",
      link: "text-ink underline underline-offset-2 hover:text-ink-muted",
      danger: "bg-danger-soft text-danger font-bold hover:brightness-95"
    }, u = {
      xs: "h-[23px] gap-1 px-2 text-body-sm",
      sm: "h-[29px] gap-1.5 px-2.5 text-body-sm",
      md: "h-10 gap-2 px-3.5 text-ui",
      lg: "h-[46px] gap-2 px-5 text-body-lg"
    }, a = i(() => e.disabled || e.loading), r = i(() => [
      "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-control transition-colors",
      h,
      // A host that underlines every link must not underline a button drawn as one.
      e.variant === "link" ? "gap-1 text-[inherit]" : ["no-underline", u[e.size]],
      c[e.variant],
      (e.size === "xs" || e.size === "sm") && e.variant !== "link" ? v : "",
      e.block ? "w-full" : "",
      a.value ? "pointer-events-none opacity-50" : ""
    ]);
    return (n, k) => t.href && !a.value ? (s(), l(y, {
      key: 0,
      href: t.href,
      class: d(r.value)
    }, {
      default: b(() => [
        o(n.$slots, "leading"),
        o(n.$slots, "default"),
        o(n.$slots, "trailing")
      ]),
      _: 3
    }, 8, ["href", "class"])) : (s(), g("button", {
      key: 1,
      type: t.type,
      class: d(r.value),
      disabled: a.value,
      "aria-busy": t.loading || void 0
    }, [
      t.loading ? (s(), l(m(p), {
        key: 0,
        class: "size-4 animate-spin",
        "aria-hidden": "true"
      })) : o(n.$slots, "leading", {}, void 0, void 0, 1),
      o(n.$slots, "default"),
      o(n.$slots, "trailing")
    ], 10, x));
  }
});
export {
  w as default
};
