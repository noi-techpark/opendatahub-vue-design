import { defineComponent as o, openBlock as t, createElementBlock as s, Fragment as a, renderList as c, createElementVNode as l, toDisplayString as r } from "vue";
const d = { class: "grid grid-cols-2 gap-x-4 gap-y-3.5" }, i = { class: "text-body-sm text-ink-muted" }, _ = { class: "text-kpi" }, x = /* @__PURE__ */ o({
  __name: "StatGrid",
  props: {
    items: {}
  },
  setup(n) {
    return (p, m) => (t(), s("dl", d, [
      (t(!0), s(a, null, c(n.items, (e) => (t(), s("div", {
        key: e.label,
        class: "flex flex-col-reverse justify-end"
      }, [
        l("dt", i, r(e.label), 1),
        l("dd", _, r(e.value), 1)
      ]))), 128))
    ]));
  }
});
export {
  x as default
};
