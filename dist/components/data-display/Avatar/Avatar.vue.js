import { defineComponent as a, openBlock as n, createElementBlock as i, normalizeClass as l, toDisplayString as o } from "vue";
const r = ["role", "aria-label", "aria-hidden"], b = /* @__PURE__ */ a({
  __name: "Avatar",
  props: {
    initials: {},
    size: { default: "md" },
    tone: { default: "success" },
    label: {}
  },
  setup(e) {
    const t = {
      sm: "size-[34px] text-body-sm",
      md: "size-[38px] text-body",
      lg: "size-10 text-body-sm"
    }, s = {
      success: "bg-success-soft text-accent-strong",
      dark: "bg-ink text-surface",
      outline: "border-1.5 border-ink bg-surface text-ink"
    };
    return (c, d) => (n(), i("span", {
      role: e.label ? "img" : void 0,
      "aria-label": e.label,
      "aria-hidden": e.label ? void 0 : !0,
      class: l([
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold uppercase",
        t[e.size],
        s[e.tone]
      ])
    }, o(e.initials), 11, r));
  }
});
export {
  b as default
};
