import { defineComponent as h, useModel as y, useId as k, useAttrs as z, computed as s, openBlock as i, createElementBlock as a, normalizeClass as o, toDisplayString as x, createCommentVNode as n, createElementVNode as c, renderSlot as g, withDirectives as $, mergeProps as w, unref as I, vModelText as V, mergeModels as B } from "vue";
import { focusRing as M } from "../../../utils/classes.js";
const C = { class: "w-full min-w-0" }, A = ["for"], D = { class: "relative" }, E = ["id", "aria-invalid"], S = /* @__PURE__ */ h({
  inheritAttrs: !1,
  __name: "TextInput",
  props: /* @__PURE__ */ B({
    label: {},
    hideLabel: { type: Boolean },
    size: { default: "md" },
    invalid: { type: Boolean }
  }, {
    modelValue: { default: "" },
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const b = e, d = y(e, "modelValue"), v = k(), l = z(), r = s(() => typeof l.id == "string" ? l.id : v), u = s(() => b.invalid || l["aria-invalid"] === !0 || l["aria-invalid"] === "true"), f = s(() => u.value ? !0 : void 0);
    return (t, m) => (i(), a("div", C, [
      e.label ? (i(), a("label", {
        key: 0,
        for: r.value,
        class: o(e.hideLabel ? "sr-only" : "mb-1 block text-body-sm font-semibold")
      }, x(e.label), 11, A)) : n("", !0),
      c("div", D, [
        t.$slots.leading ? (i(), a("span", {
          key: 0,
          class: o([
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-muted",
            e.size === "lg" ? "left-3.5 [&>svg]:size-5" : "left-2.5 [&>svg]:size-4"
          ]),
          "aria-hidden": "true"
        }, [
          g(t.$slots, "leading")
        ], 2)) : n("", !0),
        $(c("input", w({
          "onUpdate:modelValue": m[0] || (m[0] = (p) => d.value = p),
          type: "text"
        }, t.$attrs, {
          id: r.value,
          "aria-invalid": f.value,
          class: [
            "block w-full rounded-control border bg-surface text-ink placeholder:text-ink-subtle pointer-coarse:min-h-touch",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle read-only:bg-surface-muted",
            u.value ? "border-danger" : "border-line",
            e.size === "lg" ? "h-[46px] text-ui" : "h-10 text-body",
            t.$slots.leading ? e.size === "lg" ? "pl-11" : "pl-[34px]" : e.size === "lg" ? "pl-3.5" : "pl-2.5",
            t.$slots.trailing ? e.size === "lg" ? "pr-12" : "pr-10" : e.size === "lg" ? "pr-3.5" : "pr-2.5",
            I(M)
          ]
        }), null, 16, E), [
          [V, d.value]
        ]),
        t.$slots.trailing ? (i(), a("span", {
          key: 1,
          class: o(["absolute top-1/2 -translate-y-1/2", e.size === "lg" ? "right-1.5" : "right-0.5"])
        }, [
          g(t.$slots, "trailing")
        ], 2)) : n("", !0)
      ])
    ]));
  }
});
export {
  S as default
};
