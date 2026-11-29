import { defineComponent as n, openBlock as e, createElementBlock as t, createElementVNode as o, toDisplayString as i, Fragment as l, renderList as a, createVNode as c, unref as d, createTextVNode as m } from "vue";
import { Check as p } from "@lucide/vue";
const u = { class: "text-body font-bold" }, h = { class: "mt-2.5 grid gap-x-6 gap-y-2 text-body sm:grid-cols-2" }, k = /* @__PURE__ */ n({
  __name: "PermissionChecklist",
  props: {
    title: {},
    items: {}
  },
  setup(s) {
    return (f, x) => (e(), t("section", null, [
      o("h3", u, i(s.title), 1),
      o("ul", h, [
        (e(!0), t(l, null, a(s.items, (r) => (e(), t("li", {
          key: r,
          class: "flex items-start gap-2"
        }, [
          c(d(p), {
            class: "mt-[3px] size-3.5 shrink-0",
            "stroke-width": 2.5,
            "aria-hidden": "true"
          }),
          m(" " + i(r), 1)
        ]))), 128))
      ])
    ]));
  }
});
export {
  k as default
};
