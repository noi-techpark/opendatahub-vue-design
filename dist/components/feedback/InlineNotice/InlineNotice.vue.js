import { defineComponent as u, openBlock as n, createElementBlock as o, normalizeClass as a, toDisplayString as l, createCommentVNode as r, renderSlot as c, Fragment as f, createTextVNode as d, createBlock as k, withCtx as b } from "vue";
import { focusRing as y, touchTarget as C } from "../../../utils/classes.js";
import $ from "../../actions/SmartLink/SmartLink.vue.js";
const g = {
  key: 0,
  class: "font-bold text-ink"
}, v = {
  key: 1,
  class: "mt-3"
}, h = /* @__PURE__ */ u({
  __name: "InlineNotice",
  props: {
    actionLabel: {},
    actionHref: {},
    title: {},
    tone: { default: "muted" }
  },
  emits: ["action"],
  setup(t) {
    const s = ["whitespace-nowrap font-bold text-ink underline underline-offset-2 hover:text-ink-muted", y, C];
    return (i, e) => (n(), o("div", {
      role: "status",
      class: a([
        "rounded-control border border-line px-3.5 py-3 text-body-sm text-ink-muted",
        t.tone === "sunken" ? "bg-surface-sunken" : "bg-surface-muted"
      ])
    }, [
      t.title ? (n(), o("p", g, l(t.title), 1)) : r("", !0),
      t.title ? (n(), o("p", v, [
        c(i.$slots, "default")
      ])) : c(i.$slots, "default", {}, void 0, void 0, 2),
      t.actionLabel ? (n(), o(f, { key: 3 }, [
        e[2] || (e[2] = d(l(" ") + " ", -1)),
        t.actionHref ? (n(), k($, {
          key: 0,
          href: t.actionHref,
          class: a([s, t.title ? "mt-3 block w-fit" : ""]),
          onClick: e[0] || (e[0] = (m) => i.$emit("action"))
        }, {
          default: b(() => [
            d(l(t.actionLabel), 1)
          ]),
          _: 1
        }, 8, ["href", "class"])) : (n(), o("button", {
          key: 1,
          type: "button",
          class: a([s, t.title ? "mt-3 block w-fit" : ""]),
          onClick: e[1] || (e[1] = (m) => i.$emit("action"))
        }, l(t.actionLabel), 3))
      ], 64)) : r("", !0)
    ], 2));
  }
});
export {
  h as default
};
