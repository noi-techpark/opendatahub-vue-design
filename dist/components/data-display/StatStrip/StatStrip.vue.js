import { defineComponent as i, openBlock as r, createElementBlock as s, createElementVNode as e, normalizeClass as o, unref as n, toDisplayString as a, Fragment as c, renderList as d } from "vue";
import { container as p } from "../../../utils/classes.js";
const g = ["aria-label"], m = { class: "whitespace-pre-line text-title-md leading-6 lg:w-[282px] lg:shrink-0" }, x = { class: "grid flex-1 grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4 lg:gap-x-0" }, f = { class: "mt-1 text-ui" }, _ = { class: "text-stat" }, k = /* @__PURE__ */ i({
  __name: "StatStrip",
  props: {
    title: {},
    stats: {}
  },
  setup(t) {
    return (u, h) => (r(), s("section", {
      "aria-label": t.title,
      class: "bg-primary text-primary-on"
    }, [
      e("div", {
        class: o([n(p), "flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:gap-0 lg:py-10"])
      }, [
        e("h2", m, a(t.title), 1),
        e("dl", x, [
          (r(!0), s(c, null, d(t.stats, (l) => (r(), s("div", {
            key: l.label,
            class: "flex flex-col-reverse border-l-2 border-primary-on pl-4 lg:pl-[27px]"
          }, [
            e("dt", f, a(l.label), 1),
            e("dd", _, a(l.value), 1)
          ]))), 128))
        ])
      ], 2)
    ], 8, g));
  }
});
export {
  k as default
};
