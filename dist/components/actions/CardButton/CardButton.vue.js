import { defineComponent as u, useId as m, openBlock as o, createElementBlock as s, normalizeClass as c, createElementVNode as i, unref as r, toDisplayString as a, renderSlot as b, createCommentVNode as l, createTextVNode as f, createVNode as h } from "vue";
import { ChevronRight as p } from "@lucide/vue";
import { stretchedLink as x } from "../../../utils/classes.js";
const y = { class: "flex flex-wrap items-center gap-2" }, g = { class: "text-body-lg font-bold" }, k = ["aria-label", "aria-describedby", "disabled"], v = ["id"], C = {
  key: 1,
  class: "flex flex-wrap items-center justify-between gap-2 text-body-sm"
}, $ = { class: "text-ink-muted" }, w = {
  key: 0,
  class: "inline-flex items-center gap-0.5 font-bold",
  "aria-hidden": "true"
}, E = /* @__PURE__ */ u({
  __name: "CardButton",
  props: {
    title: {},
    description: {},
    label: {},
    cue: {},
    disabled: { type: Boolean }
  },
  emits: ["select"],
  setup(e) {
    const n = m();
    return (t, d) => (o(), s("article", {
      class: c([
        "group relative flex flex-col gap-2 rounded-control border border-line bg-surface p-4 transition-colors",
        "has-[:focus-visible]:border-ink",
        e.disabled ? "opacity-50" : "hover:border-ink hover:bg-surface-muted"
      ])
    }, [
      i("div", y, [
        i("h3", g, [
          i("button", {
            type: "button",
            "aria-label": e.label,
            "aria-describedby": e.description ? r(n) : void 0,
            disabled: e.disabled,
            class: c(["cursor-pointer text-left disabled:cursor-not-allowed", r(x)]),
            onClick: d[0] || (d[0] = (B) => t.$emit("select"))
          }, a(e.title), 11, k)
        ]),
        b(t.$slots, "meta")
      ]),
      e.description ? (o(), s("p", {
        key: 0,
        id: r(n),
        class: "text-body text-ink-muted"
      }, a(e.description), 9, v)) : l("", !0),
      e.cue || t.$slots.footer ? (o(), s("div", C, [
        i("span", $, [
          b(t.$slots, "footer")
        ]),
        e.cue ? (o(), s("span", w, [
          f(a(e.cue) + " ", 1),
          h(r(p), { class: "size-4 transition-transform group-hover:translate-x-0.5" })
        ])) : l("", !0)
      ])) : l("", !0)
    ], 2));
  }
});
export {
  E as default
};
