import { defineComponent as m, openBlock as s, createElementBlock as l, normalizeClass as c, unref as f, createVNode as r, withCtx as o, createElementVNode as n, toDisplayString as a, createTextVNode as d } from "vue";
import { container as p } from "../../../utils/classes.js";
import _ from "../Alert/Alert.vue.js";
import u from "../../actions/Button/Button.vue.js";
const y = { class: "mt-3" }, k = /* @__PURE__ */ m({
  __name: "SaveFailedNotice",
  props: {
    message: {},
    retryLabel: {}
  },
  emits: ["retry"],
  setup(e) {
    return (i, t) => (s(), l("div", {
      class: c([f(p), "pt-4"])
    }, [
      r(_, { tone: "warning" }, {
        default: o(() => [
          n("p", null, a(e.message), 1),
          n("div", y, [
            r(u, {
              size: "sm",
              onClick: t[0] || (t[0] = (g) => i.$emit("retry"))
            }, {
              default: o(() => [
                d(a(e.retryLabel), 1)
              ]),
              _: 1
            })
          ])
        ]),
        _: 1
      })
    ], 2));
  }
});
export {
  k as default
};
