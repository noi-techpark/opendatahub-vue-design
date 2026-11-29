import { defineComponent as o, openBlock as r, createElementBlock as i, normalizeClass as n, unref as a, createVNode as t, createElementVNode as l, withCtx as m, createTextVNode as c, toDisplayString as f } from "vue";
import { container as d } from "../../../utils/classes.js";
import s from "../../actions/Button/Button.vue.js";
import p from "../PageHeader/PageHeader.vue.js";
const v = /* @__PURE__ */ o({
  __name: "NotFoundPage",
  props: {
    title: {},
    description: {},
    homeLabel: {},
    homeHref: { default: "/" }
  },
  setup(e) {
    return (u, h) => (r(), i("div", {
      class: n([a(d), "flex flex-col gap-6 py-10"])
    }, [
      t(p, {
        title: e.title,
        description: e.description
      }, null, 8, ["title", "description"]),
      l("div", null, [
        t(s, {
          variant: "primary",
          href: e.homeHref
        }, {
          default: m(() => [
            c(f(e.homeLabel), 1)
          ]),
          _: 1
        }, 8, ["href"])
      ])
    ], 2));
  }
});
export {
  v as default
};
