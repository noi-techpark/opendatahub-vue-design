import { defineComponent as i, openBlock as s, createElementBlock as a, createElementVNode as n, toDisplayString as c, normalizeClass as o, renderSlot as u } from "vue";
const g = {
  key: 0,
  class: "text-ink-muted"
}, f = { class: "sr-only" }, m = {
  key: 1,
  class: "inline-flex items-baseline gap-2"
}, p = /* @__PURE__ */ i({
  __name: "StatusIndicator",
  props: {
    tone: { default: "muted" },
    strong: { type: Boolean },
    noneLabel: { default: "Not applicable" }
  },
  setup(e) {
    const l = {
      success: "rounded-full bg-accent",
      warning: "rounded-full bg-warning-dot",
      danger: "rounded-full bg-danger",
      muted: "rounded-inner bg-ink-disabled"
    }, d = {
      success: "text-success",
      warning: "text-warning",
      danger: "text-danger",
      muted: "text-ink"
    };
    return (r, t) => e.tone === "none" ? (s(), a("span", g, [
      t[0] || (t[0] = n("span", { "aria-hidden": "true" }, "—", -1)),
      n("span", f, c(e.noneLabel), 1)
    ])) : (s(), a("span", m, [
      n("span", {
        class: o(["size-2.5 shrink-0 self-center", l[e.tone]]),
        "aria-hidden": "true"
      }, null, 2),
      n("span", {
        class: o(e.strong ? ["font-bold", d[e.tone]] : "")
      }, [
        u(r.$slots, "default")
      ], 2)
    ]));
  }
});
export {
  p as default
};
