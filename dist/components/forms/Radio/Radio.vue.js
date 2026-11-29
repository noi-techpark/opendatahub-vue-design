import { defineComponent as b, useModel as f, useId as p, computed as v, openBlock as n, createElementBlock as d, normalizeClass as t, createElementVNode as o, unref as r, renderSlot as k, createTextVNode as h, toDisplayString as c, createCommentVNode as y, mergeModels as x } from "vue";
const V = ["name", "value", "checked", "disabled", "aria-describedby"], g = { class: "min-w-0 flex-1" }, C = ["id"], N = /* @__PURE__ */ b({
  __name: "Radio",
  props: /* @__PURE__ */ x({
    name: {},
    value: {},
    label: {},
    description: {},
    disabled: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const u = e, a = f(e, "modelValue"), s = p(), l = v(() => a.value === u.value);
    return (m, i) => (n(), d("label", {
      class: t([
        "flex items-start gap-2.5 text-body pointer-coarse:min-h-touch pointer-coarse:py-2.5",
        e.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      ])
    }, [
      o("input", {
        type: "radio",
        class: "peer sr-only",
        name: e.name,
        value: e.value,
        checked: l.value,
        disabled: e.disabled,
        "aria-describedby": e.description ? r(s) : void 0,
        onChange: i[0] || (i[0] = (B) => a.value = e.value)
      }, null, 40, V),
      o("span", {
        class: t([
          "mt-0.5 size-4 shrink-0 rounded-full bg-surface transition-colors",
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
          l.value ? "border-[5px] border-ink" : "border-1.5 border-ink-subtle"
        ]),
        "aria-hidden": "true"
      }, null, 2),
      o("span", g, [
        o("span", {
          class: t(l.value ? "font-bold" : "")
        }, [
          k(m.$slots, "default", {}, () => [
            h(c(e.label), 1)
          ])
        ], 2),
        e.description ? (n(), d("span", {
          key: 0,
          id: r(s),
          class: "mt-0.5 block text-caption text-ink-muted"
        }, c(e.description), 9, C)) : y("", !0)
      ])
    ], 2));
  }
});
export {
  N as default
};
