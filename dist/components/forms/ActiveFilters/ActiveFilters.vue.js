import { defineComponent as d, useId as c, openBlock as r, createElementBlock as i, unref as l, createElementVNode as m, toDisplayString as s, Fragment as u, renderList as f, createBlock as b, normalizeClass as v, createCommentVNode as g } from "vue";
import { focusRing as k, touchTarget as h } from "../../../utils/classes.js";
import p from "../RemovableChip/RemovableChip.vue.js";
const y = ["aria-labelledby"], x = ["id"], B = /* @__PURE__ */ d({
  __name: "ActiveFilters",
  props: {
    filters: {},
    heading: { default: "Active filters" },
    clearLabel: { default: "Clear all" },
    removeLabel: { default: "Remove filter" }
  },
  emits: ["remove", "clear"],
  setup(e) {
    const a = c();
    return (n, o) => e.filters.length ? (r(), i("div", {
      key: 0,
      role: "group",
      "aria-labelledby": l(a),
      class: "flex flex-wrap items-center gap-2 text-body"
    }, [
      m("span", {
        id: l(a),
        class: "text-ink-muted"
      }, s(e.heading), 9, x),
      (r(!0), i(u, null, f(e.filters, (t) => (r(), b(p, {
        key: t.id,
        label: t.label,
        "remove-label": e.removeLabel,
        onRemove: (C) => n.$emit("remove", t.id)
      }, null, 8, ["label", "remove-label", "onRemove"]))), 128)),
      m("button", {
        type: "button",
        class: v(["underline underline-offset-2 hover:text-ink-muted", l(k), l(h)]),
        onClick: o[0] || (o[0] = (t) => n.$emit("clear"))
      }, s(e.clearLabel), 3)
    ], 8, y)) : g("", !0);
  }
});
export {
  B as default
};
