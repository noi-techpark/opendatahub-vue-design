import { defineComponent as s, openBlock as r, createElementBlock as a, normalizeClass as o, renderSlot as i } from "vue";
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
    return (n, l) => (r(), a("span", {
      class: o([
        // `align-middle`: an inline-flex box takes its baseline from its first item, which for an icon is the icon's bottom edge, so
        // a tag with an icon would sit higher in a line than its neighbours.
        "inline-flex max-w-full items-center gap-1 align-middle uppercase [&>svg]:size-3 [&>svg]:shrink-0",
        e.tone === "plain" ? "text-eyebrow" : "min-h-[22px] rounded-control px-[7px] py-0.5 text-tag",
        t[e.tone]
      ])
    }, [
      i(n.$slots, "default")
    ], 2));
  }
});
export {
  u as default
};
