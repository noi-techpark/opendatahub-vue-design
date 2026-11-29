import { defineComponent as m, openBlock as f, createElementBlock as c, normalizeClass as s, unref as d, createVNode as t, createElementVNode as p, withCtx as i, createTextVNode as o, toDisplayString as l } from "vue";
import { container as u } from "../../../utils/classes.js";
import a from "../../actions/Button/Button.vue.js";
import h from "../PageHeader/PageHeader.vue.js";
const x = { class: "flex flex-wrap gap-3" }, L = /* @__PURE__ */ m({
  __name: "ErrorPage",
  props: {
    title: {},
    description: {},
    retryLabel: {},
    homeLabel: {},
    homeHref: { default: "/" }
  },
  emits: ["retry"],
  setup(e) {
    return (n, r) => (f(), c("div", {
      class: s([d(u), "flex flex-col gap-6 py-10"]),
      role: "alert"
    }, [
      t(h, {
        title: e.title,
        description: e.description
      }, null, 8, ["title", "description"]),
      p("div", x, [
        t(a, {
          variant: "primary",
          onClick: r[0] || (r[0] = (y) => n.$emit("retry"))
        }, {
          default: i(() => [
            o(l(e.retryLabel), 1)
          ]),
          _: 1
        }),
        t(a, { href: e.homeHref }, {
          default: i(() => [
            o(l(e.homeLabel), 1)
          ]),
          _: 1
        }, 8, ["href"])
      ])
    ], 2));
  }
});
export {
  L as default
};
