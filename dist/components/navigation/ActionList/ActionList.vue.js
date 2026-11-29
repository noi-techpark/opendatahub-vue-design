import { defineComponent as p, openBlock as t, createElementBlock as o, Fragment as f, renderList as u, createBlock as n, resolveDynamicComponent as s, normalizeClass as h, withCtx as m, createCommentVNode as r, createElementVNode as i, toDisplayString as c, createVNode as _, unref as k } from "vue";
import { ArrowRight as y } from "@lucide/vue";
import { focusRing as b } from "../../../utils/classes.js";
import x from "../../actions/SmartLink/SmartLink.vue.js";
const C = { class: "divide-y divide-line border-y border-line" }, g = { class: "min-w-0 flex-1" }, v = { class: "block text-body-lg font-bold" }, w = {
  key: 0,
  class: "block text-body text-ink-muted"
}, D = /* @__PURE__ */ p({
  __name: "ActionList",
  props: {
    items: {}
  },
  emits: ["select"],
  setup(l) {
    const a = [
      "flex w-full items-center gap-3.5 px-1 py-4 text-left text-ink hover:bg-surface-sunken pointer-coarse:min-h-touch",
      b
    ];
    return (d, z) => (t(), o("ul", C, [
      (t(!0), o(f, null, u(l.items, (e) => (t(), o("li", {
        key: e.title
      }, [
        (t(), n(s(e.href ? x : "button"), {
          href: e.href,
          type: e.href ? void 0 : "button",
          class: h(a),
          onClick: (B) => d.$emit("select", e)
        }, {
          default: m(() => [
            e.icon ? (t(), n(s(e.icon), {
              key: 0,
              class: "size-5 shrink-0",
              "aria-hidden": "true"
            })) : r("", !0),
            i("span", g, [
              i("span", v, c(e.title), 1),
              e.description ? (t(), o("span", w, c(e.description), 1)) : r("", !0)
            ]),
            _(k(y), {
              class: "size-4 shrink-0",
              "aria-hidden": "true"
            })
          ]),
          _: 2
        }, 1032, ["href", "type", "onClick"]))
      ]))), 128))
    ]));
  }
});
export {
  D as default
};
