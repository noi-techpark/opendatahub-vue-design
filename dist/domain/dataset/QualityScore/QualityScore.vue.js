import { defineComponent as u, computed as m, openBlock as t, createElementBlock as a, normalizeClass as d, Fragment as x, renderList as f, createElementVNode as n, toDisplayString as s, createVNode as b, withCtx as y, createTextVNode as g, createCommentVNode as o } from "vue";
import k from "../../../components/data-display/Tag/Tag.vue.js";
const v = { class: "text-body text-ink-muted" }, h = {
  key: 0,
  class: "rounded-control border border-line px-4 py-4"
}, L = { class: "sr-only" }, N = {
  key: 0,
  class: "mt-2.5 block text-body text-ink-muted"
}, B = /* @__PURE__ */ u({
  __name: "QualityScore",
  props: {
    figures: {},
    variant: { default: "tiles" },
    state: {},
    metLabel: { default: "Meets the rule" },
    missedLabel: { default: "Rule not met" },
    stateLabel: { default: "Status" },
    stateNote: {}
  },
  setup(e) {
    const r = e, c = {
      default: "text-ink",
      success: "text-success",
      warning: "text-warning",
      danger: "text-danger",
      muted: "text-ink-muted"
    }, i = m(() => r.state === "met" ? "success" : "danger");
    return (C, w) => (t(), a("dl", {
      class: d(
        e.variant === "tiles" ? "grid gap-3 sm:grid-cols-3" : "flex flex-wrap gap-x-8 gap-y-4"
      )
    }, [
      (t(!0), a(x, null, f(e.figures, (l) => (t(), a("div", {
        key: l.label,
        class: d([
          "flex flex-col-reverse justify-end",
          e.variant === "tiles" ? "rounded-control border border-line px-4 py-4" : ""
        ])
      }, [
        n("dt", v, s(l.label), 1),
        n("dd", {
          class: d(["text-title", c[l.tone ?? "default"]])
        }, s(l.value), 3)
      ], 2))), 128)),
      e.state ? (t(), a("div", h, [
        n("dt", L, s(e.stateLabel), 1),
        n("dd", null, [
          b(k, { tone: i.value }, {
            default: y(() => [
              g(s(e.state === "met" ? e.metLabel : e.missedLabel), 1)
            ]),
            _: 1
          }, 8, ["tone"]),
          e.stateNote ? (t(), a("span", N, s(e.stateNote), 1)) : o("", !0)
        ])
      ])) : o("", !0)
    ], 2));
  }
});
export {
  B as default
};
