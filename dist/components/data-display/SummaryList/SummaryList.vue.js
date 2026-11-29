import { defineComponent as d, openBlock as a, createElementBlock as l, normalizeClass as n, Fragment as o, renderList as c, createElementVNode as r, toDisplayString as s, renderSlot as m, createTextVNode as u } from "vue";
const p = { class: "min-w-0 text-ui text-ink" }, f = /* @__PURE__ */ d({
  __name: "SummaryList",
  props: {
    items: {},
    variant: { default: "panel" },
    stacked: { type: Boolean }
  },
  setup(e) {
    return (i, x) => (a(), l("dl", {
      class: n([
        "flex flex-col",
        e.variant === "panel" ? "gap-4 rounded-control bg-surface-muted p-4 sm:gap-3 sm:p-5" : "gap-2.5"
      ])
    }, [
      (a(!0), l(o, null, c(e.items, (t) => (a(), l("div", {
        key: t.label,
        class: n([
          "grid grid-cols-1 gap-x-6 gap-y-1",
          e.stacked ? "" : e.variant === "panel" ? "sm:grid-cols-[158px_minmax(0,1fr)]" : "sm:grid-cols-[150px_minmax(0,1fr)]"
        ])
      }, [
        r("dt", {
          class: n(
            e.variant === "panel" ? "text-eyebrow-lg uppercase text-ink-muted sm:pt-0.5" : "text-ui text-ink-muted"
          )
        }, s(t.label), 3),
        r("dd", p, [
          m(i.$slots, "value", { item: t }, () => [
            u(s(t.value), 1)
          ])
        ])
      ], 2))), 128))
    ], 2));
  }
});
export {
  f as default
};
