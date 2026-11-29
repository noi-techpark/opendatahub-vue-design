import { defineComponent as m, useModel as b, useId as f, computed as v, openBlock as s, createElementBlock as d, normalizeClass as i, createElementVNode as t, unref as c, toDisplayString as r, createCommentVNode as h, mergeModels as k } from "vue";
const p = ["name", "value", "checked", "disabled", "aria-describedby"], x = { class: "min-w-0" }, y = ["id"], B = /* @__PURE__ */ m({
  __name: "ChoiceCard",
  props: /* @__PURE__ */ k({
    name: {},
    value: {},
    title: {},
    description: {},
    compact: { type: Boolean },
    disabled: { type: Boolean }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(e) {
    const u = e, n = b(e, "modelValue"), a = f(), o = v(() => n.value === u.value);
    return (g, l) => (s(), d("label", {
      class: i([
        "flex rounded-control border bg-surface text-ink pointer-coarse:min-h-touch",
        "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
        e.compact ? "items-center gap-2.5 px-3.5 py-3" : "items-start gap-3 p-4",
        o.value ? "border-ink ring-1 ring-inset ring-ink" : "border-line",
        e.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-ink-subtle"
      ])
    }, [
      t("input", {
        type: "radio",
        class: "sr-only",
        name: e.name,
        value: e.value,
        checked: o.value,
        disabled: e.disabled,
        "aria-describedby": e.description ? c(a) : void 0,
        onChange: l[0] || (l[0] = (C) => n.value = e.value)
      }, null, 40, p),
      t("span", {
        class: i([
          "size-[18px] shrink-0 rounded-full bg-surface",
          e.compact ? "" : "mt-px",
          o.value ? "border-[5px] border-ink" : "border-1.5 border-ink-subtle"
        ]),
        "aria-hidden": "true"
      }, null, 2),
      t("span", x, [
        t("span", {
          class: i(["block text-ui", e.compact ? "" : "font-bold"])
        }, r(e.title), 3),
        e.description ? (s(), d("span", {
          key: 0,
          id: c(a),
          class: "mt-0.5 block text-body text-ink-muted"
        }, r(e.description), 9, y)) : h("", !0)
      ])
    ], 2));
  }
});
export {
  B as default
};
