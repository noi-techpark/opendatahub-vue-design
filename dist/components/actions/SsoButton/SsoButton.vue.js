import { defineComponent as l, openBlock as n, createBlock as a, normalizeClass as r, withCtx as i, renderSlot as o, createElementBlock as d } from "vue";
import { focusRing as c } from "../../../utils/classes.js";
import f from "../SmartLink/SmartLink.vue.js";
const u = ["type", "disabled"], y = /* @__PURE__ */ l({
  __name: "SsoButton",
  props: {
    href: {},
    type: { default: "button" },
    disabled: { type: Boolean }
  },
  setup(e) {
    const s = [
      "flex h-11 w-full items-center justify-center gap-2 rounded-control border border-line-strong bg-surface px-4 text-ui font-semibold text-ink transition-colors hover:bg-surface-muted pointer-coarse:min-h-touch",
      c
    ];
    return (t, m) => e.href && !e.disabled ? (n(), a(f, {
      key: 0,
      href: e.href,
      class: r(s)
    }, {
      default: i(() => [
        o(t.$slots, "icon"),
        o(t.$slots, "default")
      ]),
      _: 3
    }, 8, ["href"])) : (n(), d("button", {
      key: 1,
      type: e.type,
      disabled: e.disabled,
      class: r([s, e.disabled ? "pointer-events-none opacity-50" : ""])
    }, [
      o(t.$slots, "icon"),
      o(t.$slots, "default")
    ], 10, u));
  }
});
export {
  y as default
};
