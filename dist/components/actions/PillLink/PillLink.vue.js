import { defineComponent as o, openBlock as n, createBlock as s, normalizeClass as i, unref as r, withCtx as a, renderSlot as f } from "vue";
import { focusRing as l, touchTarget as c } from "../../../utils/classes.js";
import m from "../SmartLink/SmartLink.vue.js";
const x = /* @__PURE__ */ o({
  __name: "PillLink",
  props: {
    href: {},
    size: { default: "md" }
  },
  setup(e) {
    return (t, d) => (n(), s(m, {
      href: e.href,
      class: i([
        "inline-flex items-center whitespace-nowrap rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-muted",
        e.size === "md" ? "h-8 px-[15px] text-body" : "h-[26.5px] px-3 text-body-sm",
        r(l),
        r(c)
      ])
    }, {
      default: a(() => [
        f(t.$slots, "default")
      ]),
      _: 3
    }, 8, ["href", "class"]));
  }
});
export {
  x as default
};
