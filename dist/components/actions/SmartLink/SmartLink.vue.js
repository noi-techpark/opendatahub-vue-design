import { defineComponent as c, useAttrs as d, computed as a, openBlock as s, createBlock as u, resolveDynamicComponent as h, unref as p, mergeProps as l, withCtx as k, renderSlot as f, createElementBlock as g } from "vue";
import { useLinkComponent as v, isInternalPath as C } from "../../../utils/link.js";
const $ = ["href", "target", "rel"], A = /* @__PURE__ */ c({
  inheritAttrs: !1,
  __name: "SmartLink",
  props: {
    href: {},
    target: {}
  },
  setup(e) {
    const t = e, o = v(), n = d(), i = a(
      () => o !== void 0 && C(t.href) && (!t.target || t.target === "_self") && n.download === void 0
    ), m = a(() => n.rel ?? (t.target === "_blank" ? "noopener noreferrer" : void 0));
    return (r, y) => i.value ? (s(), u(h(p(o)), l({ key: 0 }, r.$attrs, { to: e.href }), {
      default: k(() => [
        f(r.$slots, "default")
      ]),
      _: 3
    }, 16, ["to"])) : (s(), g("a", l({ key: 1 }, r.$attrs, {
      href: e.href,
      target: e.target,
      rel: m.value
    }), [
      f(r.$slots, "default")
    ], 16, $));
  }
});
export {
  A as default
};
