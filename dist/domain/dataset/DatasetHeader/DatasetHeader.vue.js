import { defineComponent as d, openBlock as s, createElementBlock as a, normalizeClass as r, renderSlot as o, createCommentVNode as l, createElementVNode as i, toDisplayString as n, createBlock as m } from "vue";
import c from "../../../components/navigation/TabNav/TabNav.vue.js";
const b = {
  key: 0,
  class: "mb-4 text-caption text-ink-muted"
}, f = { class: "flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10" }, u = { class: "min-w-0 flex-1" }, g = {
  key: 0,
  class: "mb-3 flex flex-wrap items-center gap-x-3 gap-y-2"
}, h = { class: "text-title sm:text-display" }, x = {
  key: 1,
  class: "mt-3 max-w-measure text-body-lg text-ink-muted sm:text-heading sm:font-normal"
}, k = {
  key: 2,
  class: "mt-4 flex flex-col gap-3 text-body text-ink-muted"
}, p = {
  key: 0,
  class: "flex shrink-0 flex-wrap items-start gap-3"
}, w = /* @__PURE__ */ d({
  __name: "DatasetHeader",
  props: {
    title: {},
    description: {},
    tabs: { default: () => [] },
    tabsLabel: { default: "Dataset sections" }
  },
  setup(t) {
    return (e, y) => (s(), a("header", {
      class: r(t.tabs.length ? "" : "border-b border-line pb-6 sm:pb-8")
    }, [
      e.$slots.breadcrumb ? (s(), a("div", b, [
        o(e.$slots, "breadcrumb")
      ])) : l("", !0),
      i("div", f, [
        i("div", u, [
          e.$slots.badges ? (s(), a("div", g, [
            o(e.$slots, "badges")
          ])) : l("", !0),
          i("h1", h, n(t.title), 1),
          t.description ? (s(), a("p", x, n(t.description), 1)) : l("", !0),
          e.$slots.default ? (s(), a("div", k, [
            o(e.$slots, "default")
          ])) : l("", !0)
        ]),
        e.$slots.actions ? (s(), a("div", p, [
          o(e.$slots, "actions")
        ])) : l("", !0)
      ]),
      t.tabs.length ? (s(), m(c, {
        key: 1,
        class: "mt-6",
        items: t.tabs,
        label: t.tabsLabel
      }, null, 8, ["items", "label"])) : l("", !0)
    ], 2));
  }
});
export {
  w as default
};
