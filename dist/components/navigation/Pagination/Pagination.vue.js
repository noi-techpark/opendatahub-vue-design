import { defineComponent as f, useModel as v, computed as m, openBlock as s, createElementBlock as r, createElementVNode as o, renderSlot as y, normalizeClass as u, createVNode as b, unref as p, Fragment as h, renderList as k, toDisplayString as x, mergeModels as C } from "vue";
import { ChevronLeft as L, ChevronRight as $ } from "@lucide/vue";
import { focusRing as z, touchTarget as M } from "../../../utils/classes.js";
const P = ["aria-label"], j = { class: "text-body-sm text-ink-muted" }, N = { class: "flex items-center gap-1.5" }, S = ["aria-label", "disabled"], _ = {
  key: 0,
  class: "inline-flex size-7 items-center justify-center text-body-sm text-ink-muted",
  "aria-hidden": "true"
}, w = ["aria-current", "aria-label", "onClick"], B = ["aria-label", "disabled"], D = /* @__PURE__ */ f({
  __name: "Pagination",
  props: /* @__PURE__ */ C({
    pageCount: {},
    label: { default: "Pagination" },
    previousLabel: { default: "Previous page" },
    nextLabel: { default: "Next page" },
    pageLabel: { type: Function, default: (a) => `Page ${a}` }
  }, {
    page: { default: 1 },
    pageModifiers: {}
  }),
  emits: ["update:page"],
  setup(a) {
    const d = a, t = v(a, "page"), g = m(() => {
      const l = [.../* @__PURE__ */ new Set([1, d.pageCount, t.value - 1, t.value, t.value + 1])].filter((e) => e >= 1 && e <= d.pageCount).sort((e, n) => e - n);
      return l.flatMap((e, n) => n > 0 && e - (l[n - 1] ?? e) > 1 ? ["gap", e] : [e]);
    }), i = [
      "inline-flex size-7 items-center justify-center rounded-control border text-body-sm transition-colors disabled:pointer-events-none disabled:opacity-40",
      z,
      M
    ];
    return (c, l) => (s(), r("nav", {
      "aria-label": a.label,
      class: "flex items-center justify-between gap-4"
    }, [
      o("p", j, [
        y(c.$slots, "default")
      ]),
      o("ul", N, [
        o("li", null, [
          o("button", {
            type: "button",
            "aria-label": a.previousLabel,
            disabled: t.value <= 1,
            class: u([i, "border-line hover:bg-surface-muted"]),
            onClick: l[0] || (l[0] = (e) => t.value -= 1)
          }, [
            b(p(L), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ], 10, S)
        ]),
        (s(!0), r(h, null, k(g.value, (e, n) => (s(), r("li", {
          key: e === "gap" ? `gap-${n}` : e
        }, [
          e === "gap" ? (s(), r("span", _, "…")) : (s(), r("button", {
            key: 1,
            type: "button",
            "aria-current": e === t.value ? "page" : void 0,
            "aria-label": a.pageLabel(e),
            class: u([
              i,
              e === t.value ? "border-ink font-bold" : "border-line hover:bg-surface-muted"
            ]),
            onClick: (E) => t.value = e
          }, x(e), 11, w))
        ]))), 128)),
        o("li", null, [
          o("button", {
            type: "button",
            "aria-label": a.nextLabel,
            disabled: t.value >= a.pageCount,
            class: u([i, "border-line hover:bg-surface-muted"]),
            onClick: l[1] || (l[1] = (e) => t.value += 1)
          }, [
            b(p($), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ], 10, B)
        ])
      ])
    ], 8, P));
  }
});
export {
  D as default
};
