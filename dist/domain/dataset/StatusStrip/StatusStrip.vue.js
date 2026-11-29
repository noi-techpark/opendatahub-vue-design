import { defineComponent as d, computed as u, openBlock as t, createElementBlock as a, createElementVNode as l, Fragment as m, renderList as b, normalizeClass as f, toDisplayString as n, createCommentVNode as g } from "vue";
const k = { class: "m-0" }, x = ["aria-label"], h = {
  key: 0,
  class: "mt-2 grid grid-cols-[auto_1fr_auto] gap-x-3 text-caption text-ink-muted"
}, L = { class: "text-center" }, C = /* @__PURE__ */ d({
  __name: "StatusStrip",
  props: {
    blocks: {},
    label: {},
    startLabel: { default: "" },
    caption: { default: "" },
    endLabel: { default: "" }
  },
  setup(e) {
    const c = e, o = u(() => c.blocks.filter((s) => s === "missed").length);
    return (s, p) => (t(), a("figure", k, [
      l("div", {
        class: "flex gap-[3px]",
        role: "img",
        "aria-label": `${e.label} (${o.value} of ${e.blocks.length})`
      }, [
        (t(!0), a(m, null, b(e.blocks, (i, r) => (t(), a("span", {
          key: r,
          class: f(["h-8 min-w-0 flex-1 rounded-inner", i === "met" ? "bg-accent" : "bg-warning-dot"])
        }, null, 2))), 128))
      ], 8, x),
      e.startLabel || e.caption || e.endLabel ? (t(), a("figcaption", h, [
        l("span", null, n(e.startLabel), 1),
        l("span", L, n(e.caption), 1),
        l("span", null, n(e.endLabel), 1)
      ])) : g("", !0)
    ]));
  }
});
export {
  C as default
};
