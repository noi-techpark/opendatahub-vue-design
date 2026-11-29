import { defineComponent as s, openBlock as r, createElementBlock as o, normalizeClass as a, renderSlot as l } from "vue";
const u = /* @__PURE__ */ s({
  __name: "Tag",
  props: {
    tone: { default: "outline" }
  },
  setup(e) {
    const t = {
      success: "bg-success-soft text-success",
      warning: "bg-warning-soft text-warning",
      danger: "bg-danger-soft text-danger",
      outline: "border border-line-strong text-ink",
      dark: "bg-ink text-surface",
      muted: "bg-surface-muted text-ink-muted",
      plain: "text-ink-muted"
    };
    return (n, c) => (r(), o("span", {
      class: a([
        "inline-flex max-w-full items-center uppercase",
        e.tone === "plain" ? "text-eyebrow" : "min-h-[22px] rounded-control px-[7px] py-0.5 text-tag",
        t[e.tone]
      ])
    }, [
      l(n.$slots, "default")
    ], 2));
  }
});
export {
  u as default
};
