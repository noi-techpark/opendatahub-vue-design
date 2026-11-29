import { defineComponent as p, useId as g, computed as u, openBlock as t, createBlock as v, resolveDynamicComponent as B, withCtx as C, createElementBlock as o, normalizeClass as f, createTextVNode as s, toDisplayString as a, createCommentVNode as n, createElementVNode as $, unref as y, renderSlot as h, normalizeProps as I, guardReactiveProps as N, createVNode as V } from "vue";
import { CircleAlert as w } from "@lucide/vue";
const z = {
  key: 0,
  class: "font-normal text-ink-muted"
}, L = {
  key: 1,
  class: "mb-1.5 flex items-baseline justify-between gap-3"
}, j = ["for"], D = {
  key: 0,
  class: "font-normal text-ink-muted"
}, k = "text-body font-bold text-ink", S = /* @__PURE__ */ p({
  __name: "FormField",
  props: {
    label: {},
    hint: {},
    error: {},
    optional: { type: Boolean },
    optionalLabel: { default: "optional" },
    group: { type: Boolean }
  },
  setup(e) {
    const i = e, l = g(), r = `${l}-label`, d = `${l}-hint`, c = `${l}-error`, m = u(
      () => [i.hint && d, i.error && c].filter(Boolean).join(" ") || void 0
    ), x = u(() => ({
      id: l,
      "aria-describedby": m.value,
      "aria-invalid": i.error ? !0 : void 0,
      "aria-labelledby": r
    }));
    return (b, E) => (t(), v(B(e.group ? "fieldset" : "div"), {
      "aria-describedby": e.group ? m.value : void 0,
      class: "m-0 min-w-0 border-0 p-0"
    }, {
      default: C(() => [
        e.group ? (t(), o("legend", {
          key: 0,
          id: r,
          class: f(["mb-1.5 p-0", k])
        }, [
          s(a(e.label), 1),
          e.optional ? (t(), o("span", z, " · " + a(e.optionalLabel), 1)) : n("", !0)
        ], 2)) : (t(), o("div", L, [
          $("label", {
            id: r,
            for: y(l),
            class: f(k)
          }, [
            s(a(e.label), 1),
            e.optional ? (t(), o("span", D, " · " + a(e.optionalLabel), 1)) : n("", !0)
          ], 8, j),
          h(b.$slots, "action")
        ])),
        h(b.$slots, "default", I(N(x.value))),
        e.hint ? (t(), o("p", {
          key: 2,
          id: d,
          class: "mt-1.5 text-caption text-ink-muted"
        }, a(e.hint), 1)) : n("", !0),
        e.error ? (t(), o("p", {
          key: 3,
          id: c,
          role: "alert",
          class: "mt-1.5 flex items-start gap-1.5 text-body-sm font-semibold text-danger"
        }, [
          V(y(w), {
            class: "mt-px size-4 shrink-0",
            "aria-hidden": "true"
          }),
          s(" " + a(e.error), 1)
        ])) : n("", !0)
      ]),
      _: 3
    }, 8, ["aria-describedby"]));
  }
});
export {
  S as default
};
