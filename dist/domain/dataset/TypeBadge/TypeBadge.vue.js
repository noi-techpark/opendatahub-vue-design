import { defineComponent as s, computed as r, openBlock as a, createElementBlock as i, normalizeClass as c, toDisplayString as p } from "vue";
const m = /* @__PURE__ */ s({
  __name: "TypeBadge",
  props: {
    type: {}
  },
  setup(e) {
    const t = e, n = r(() => t.type.startsWith("string") ? "bg-success-soft text-success" : t.type.startsWith("number") || t.type.startsWith("integer") ? "bg-warning-soft text-warning" : "bg-surface-muted text-ink-muted");
    return (o, u) => (a(), i("span", {
      class: c(["inline-flex items-center rounded-inner px-1.5 py-px text-caption", n.value])
    }, p(e.type), 3));
  }
});
export {
  m as default
};
