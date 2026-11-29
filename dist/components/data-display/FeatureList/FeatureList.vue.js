import { defineComponent as n, openBlock as e, createElementBlock as r, Fragment as l, renderList as c, createElementVNode as s, toDisplayString as o } from "vue";
const a = { class: "grid gap-x-3 gap-y-8 border-t border-ink pt-8 sm:grid-cols-2 lg:grid-cols-4" }, d = { class: "text-title-md" }, m = { class: "mt-2 max-w-measure text-ui text-ink-muted" }, g = /* @__PURE__ */ n({
  __name: "FeatureList",
  props: {
    items: {}
  },
  setup(i) {
    return (p, u) => (e(), r("ul", a, [
      (e(!0), r(l, null, c(i.items, (t) => (e(), r("li", {
        key: t.title
      }, [
        s("h3", d, o(t.title), 1),
        s("p", m, o(t.description), 1)
      ]))), 128))
    ]));
  }
});
export {
  g as default
};
