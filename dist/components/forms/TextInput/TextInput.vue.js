import { defineComponent as g, useModel as h, useId as x, useAttrs as y, computed as a, openBlock as i, createElementBlock as o, normalizeClass as u, toDisplayString as k, createCommentVNode as c, createElementVNode as m, renderSlot as z, withDirectives as w, mergeProps as I, unref as V, vModelText as B, mergeModels as M } from "vue";
import { focusRing as $ } from "../../../utils/classes.js";
const C = { class: "w-full min-w-0" }, A = ["for"], D = { class: "relative" }, E = ["id", "aria-invalid"], S = /* @__PURE__ */ g({
  inheritAttrs: !1,
  __name: "TextInput",
  props: /* @__PURE__ */ M({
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
    const b = e, s = h(e, "modelValue"), v = x(), t = y(), d = a(() => typeof t.id == "string" ? t.id : v), n = a(() => b.invalid || t["aria-invalid"] === !0 || t["aria-invalid"] === "true"), f = a(() => n.value ? !0 : void 0);
    return (l, r) => (i(), o("div", C, [
      e.label ? (i(), o("label", {
        key: 0,
        for: d.value,
        class: u(e.hideLabel ? "sr-only" : "mb-1 block text-body-sm font-semibold")
      }, k(e.label), 11, A)) : c("", !0),
      m("div", D, [
        l.$slots.leading ? (i(), o("span", {
          key: 0,
          class: u([
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-muted",
            e.size === "lg" ? "left-3.5 [&>svg]:size-5" : "left-2.5 [&>svg]:size-4"
          ]),
          "aria-hidden": "true"
        }, [
          z(l.$slots, "leading")
        ], 2)) : c("", !0),
        w(m("input", I({
          "onUpdate:modelValue": r[0] || (r[0] = (p) => s.value = p),
          type: "text"
        }, l.$attrs, {
          id: d.value,
          "aria-invalid": f.value,
          class: [
            "block w-full rounded-control border bg-surface text-ink placeholder:text-ink-subtle pointer-coarse:min-h-touch",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle read-only:bg-surface-muted",
            n.value ? "border-danger" : "border-line",
            e.size === "lg" ? "h-[46px] text-ui" : "h-10 text-body",
            l.$slots.leading ? e.size === "lg" ? "pl-11 pr-3" : "pl-[34px] pr-2.5" : e.size === "lg" ? "px-3.5" : "px-2.5",
            V($)
          ]
        }), null, 16, E), [
          [B, s.value]
        ])
      ])
    ]));
  }
});
export {
  S as default
};
