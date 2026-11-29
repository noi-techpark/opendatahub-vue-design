import { defineComponent as o, openBlock as s, createElementBlock as r, normalizeClass as a, toDisplayString as c, createCommentVNode as n, createElementVNode as i, renderSlot as l, createVNode as d, unref as m } from "vue";
import { Check as u } from "@lucide/vue";
const f = {
  key: 0,
  class: "mb-5 text-eyebrow-lg uppercase text-ink-muted"
}, k = {
  key: 1,
  class: "mt-5 flex flex-wrap items-center gap-3"
}, b = /* @__PURE__ */ o({
  __name: "ConfirmationPanel",
  props: {
    title: {},
    variant: { default: "card" },
    eyebrow: {}
  },
  setup(e) {
    return (t, v) => (s(), r("section", {
      class: a([
        e.variant === "card" ? "rounded-control border border-line bg-surface p-6 sm:p-8" : ""
      ])
    }, [
      e.eyebrow ? (s(), r("p", f, c(e.eyebrow), 1)) : n("", !0),
      i("div", {
        class: a(e.variant === "card" ? "flex items-center gap-3" : "flex flex-col items-start gap-4")
      }, [
        t.$slots.icon || e.variant === "card" ? (s(), r("span", {
          key: 0,
          class: a([
            "flex shrink-0 items-center justify-center",
            e.variant === "card" ? "size-10 rounded-full bg-success-soft text-success" : "text-ink [&>svg]:size-8"
          ]),
          "aria-hidden": "true"
        }, [
          l(t.$slots, "icon", {}, () => [
            d(m(u), {
              class: "size-5",
              "stroke-width": 2.5
            })
          ])
        ], 2)) : n("", !0),
        i("h2", {
          class: a(e.variant === "card" ? "text-title-lg" : "mt-1 text-kpi")
        }, c(e.title), 3)
      ], 2),
      i("div", {
        class: a(["text-ui", e.variant === "card" ? "mt-5" : "mt-3 leading-normal text-ink-muted"])
      }, [
        l(t.$slots, "default")
      ], 2),
      t.$slots.actions ? (s(), r("div", k, [
        l(t.$slots, "actions")
      ])) : n("", !0)
    ], 2));
  }
});
export {
  b as default
};
