import { defineComponent as b, useModel as f, useId as v, useAttrs as x, computed as i, openBlock as n, createElementBlock as r, normalizeClass as y, toDisplayString as p, createCommentVNode as w, withDirectives as g, createElementVNode as h, mergeProps as k, unref as V, vModelText as B, mergeModels as I } from "vue";
import { focusRing as M } from "../../../utils/classes.js";
const C = { class: "w-full min-w-0" }, z = ["for"], A = ["id", "rows", "aria-invalid"], L = /* @__PURE__ */ b({
  inheritAttrs: !1,
  __name: "Textarea",
  props: /* @__PURE__ */ I({
    label: {},
    hideLabel: { type: Boolean },
    rows: { default: 3 },
    invalid: { type: Boolean },
    mono: { type: Boolean }
  }, {
    modelValue: { default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const s = e, o = f(e, "modelValue"), u = v(), t = x(), l = i(() => typeof t.id == "string" ? t.id : u), a = i(() => s.invalid || t["aria-invalid"] === !0 || t["aria-invalid"] === "true");
    return (m, d) => (n(), r("div", C, [
      e.label ? (n(), r("label", {
        key: 0,
        for: l.value,
        class: y(e.hideLabel ? "sr-only" : "mb-1 block text-body-sm font-semibold")
      }, p(e.label), 11, z)) : w("", !0),
      g(h("textarea", k({
        "onUpdate:modelValue": d[0] || (d[0] = (c) => o.value = c)
      }, m.$attrs, {
        id: l.value,
        rows: e.rows,
        "aria-invalid": a.value ? !0 : void 0,
        class: [
          "block min-h-[76px] w-full resize-y rounded-control border bg-surface px-2.5 py-2 text-body text-ink placeholder:text-ink-subtle",
          "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle read-only:bg-surface-muted",
          a.value ? "border-danger" : "border-line",
          e.mono ? "font-mono" : "",
          V(M)
        ]
      }), null, 16, A), [
        [B, o.value]
      ])
    ]));
  }
});
export {
  L as default
};
