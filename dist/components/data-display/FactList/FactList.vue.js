import { defineComponent as m, openBlock as a, createElementBlock as n, normalizeClass as o, Fragment as l, renderList as c, createElementVNode as r, toDisplayString as s, renderSlot as i, createCommentVNode as u } from "vue";
const x = {
  key: 0,
  class: "mt-1 block text-caption font-normal text-ink-muted"
}, f = /* @__PURE__ */ m({
  __name: "FactList",
  props: {
    items: {},
    variant: { default: "compact" }
  },
  setup(e) {
    return (d, p) => (a(), n("dl", {
      class: o(["grid gap-x-4", e.variant === "wide" ? "gap-y-2.5 sm:grid-cols-[168px_minmax(0,1fr)]" : "grid-cols-[104px_minmax(0,1fr)] gap-y-2.5"])
    }, [
      (a(!0), n(l, null, c(e.items, (t) => (a(), n(l, {
        key: t.label
      }, [
        r("dt", {
          class: o(["text-ink-muted", e.variant === "wide" ? "text-ui" : "text-body"])
        }, s(t.label), 3),
        r("dd", {
          class: o(["min-w-0 break-words", e.variant === "wide" ? "mb-2 text-ui sm:mb-0" : "text-body", t.strong ? "font-bold" : ""])
        }, [
          i(d.$slots, "value", { item: t }, () => [
            r("span", {
              class: o(t.mono ? "font-mono text-body-sm" : "")
            }, s(t.value), 3)
          ]),
          t.note ? (a(), n("span", x, s(t.note), 1)) : u("", !0)
        ], 2)
      ], 64))), 128))
    ], 2));
  }
});
export {
  f as default
};
