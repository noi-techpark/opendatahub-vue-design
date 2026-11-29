import { defineComponent as s, openBlock as l, createElementBlock as r, Fragment as d, renderList as u, createElementVNode as n, normalizeClass as o, createCommentVNode as m, toDisplayString as c } from "vue";
const i = ["aria-label"], b = ["aria-current"], f = { class: "mt-1 block text-body-sm text-ink-muted" }, h = /* @__PURE__ */ s({
  __name: "Stepper",
  props: {
    steps: {},
    current: {},
    label: {},
    placeholder: { default: "—" }
  },
  setup(e) {
    return (k, p) => (l(), r("ol", {
      "aria-label": e.label,
      class: "flex flex-col md:flex-row"
    }, [
      (l(!0), r(d, null, u(e.steps, (a, t) => (l(), r("li", {
        key: a.label,
        "aria-current": t === e.current ? "step" : void 0,
        class: "relative pb-6 pl-8 last:pb-0 md:flex-1 md:pb-0 md:pl-0 md:pt-8"
      }, [
        n("span", {
          "aria-hidden": "true",
          class: o([
            "absolute left-0 top-0.5 size-4 rounded-full border-2 md:top-0",
            t <= e.current ? "border-ink bg-ink" : "border-line-strong/30 bg-surface",
            t === e.current ? "ring-2 ring-ink/20" : ""
          ])
        }, null, 2),
        t < e.steps.length - 1 ? (l(), r("span", {
          key: 0,
          "aria-hidden": "true",
          class: o([
            "absolute left-[7px] top-5 bottom-0 w-0.5 md:bottom-auto md:left-4 md:right-0 md:top-[7px] md:h-0.5 md:w-auto",
            t < e.current ? "bg-ink" : "bg-line"
          ])
        }, null, 2)) : m("", !0),
        n("span", {
          class: o(["block text-body font-bold", t > e.current ? "text-ink-muted" : ""])
        }, c(a.label), 3),
        n("span", f, c(t <= e.current ? a.date : e.placeholder), 1)
      ], 8, b))), 128))
    ], 8, i));
  }
});
export {
  h as default
};
