import { defineComponent as p, useModel as b, openBlock as a, createElementBlock as i, createElementVNode as d, toDisplayString as l, Fragment as y, renderList as g, normalizeClass as _, createVNode as c, withCtx as r, createTextVNode as u, renderSlot as $, createCommentVNode as x, createBlock as L, mergeModels as k } from "vue";
import w from "../../../components/actions/Button/Button.vue.js";
import C from "../../../components/actions/SmartLink/SmartLink.vue.js";
import N from "../../../components/forms/Checkbox/Checkbox.vue.js";
import V from "../../../components/forms/ChoiceChip/ChoiceChip.vue.js";
const h = { class: "text-title-sm" }, M = { class: "mt-1.5 text-body-sm text-ink-muted" }, S = { class: "mt-4 flex flex-col gap-3.5" }, U = ["title"], B = {
  key: 0,
  class: "ml-[26px] mt-2 flex flex-wrap items-center gap-2"
}, R = {
  key: 0,
  class: "mt-5 flex flex-wrap items-center justify-between gap-3"
}, j = { class: "sr-only" }, E = {
  class: "text-body text-ink-muted",
  "aria-hidden": "true"
}, H = { class: "flex gap-2" }, z = { class: "mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3" }, q = /* @__PURE__ */ p({
  __name: "NotificationChooser",
  props: /* @__PURE__ */ k({
    choices: {},
    deliveries: { default: () => [] },
    title: { default: "Notify me about this dataset" },
    intro: { default: "Pick one or more. Only bookmarked datasets send notifications." },
    deliveryLabel: { default: "Send to" },
    saveLabel: { default: "Save notifications" },
    manageLabel: { default: "Manage all in your account" },
    manageHref: { default: "/account/notifications?tab=settings" }
  }, {
    selected: { default: () => [] },
    selectedModifiers: {},
    delivery: { default: () => [] },
    deliveryModifiers: {}
  }),
  emits: /* @__PURE__ */ k(["save"], ["update:selected", "update:delivery"]),
  setup(t) {
    const f = b(t, "selected"), m = b(t, "delivery");
    function v(s, n, e) {
      return e ? [.../* @__PURE__ */ new Set([...s, n])] : s.filter((o) => o !== n);
    }
    return (s, n) => (a(), i("div", null, [
      d("h2", h, l(t.title), 1),
      d("p", M, l(t.intro), 1),
      d("ul", S, [
        (a(!0), i(y, null, g(t.choices, (e) => (a(), i("li", {
          key: e.id,
          class: _(e.separated ? "border-t border-line pt-4" : ""),
          title: e.disabled ? e.disabledReason : void 0
        }, [
          c(N, {
            "model-value": f.value.includes(e.id) && !e.disabled,
            disabled: e.disabled,
            description: e.disabled && e.disabledReason ? e.disabledReason : e.description,
            "onUpdate:modelValue": (o) => f.value = v(f.value, e.id, o)
          }, {
            default: r(() => [
              u(l(e.label), 1)
            ]),
            _: 2
          }, 1032, ["model-value", "disabled", "description", "onUpdate:modelValue"]),
          s.$slots[`detail-${e.id}`] && !e.disabled ? (a(), i("div", B, [
            $(s.$slots, `detail-${e.id}`)
          ])) : x("", !0)
        ], 10, U))), 128))
      ]),
      t.deliveries.length ? (a(), i("fieldset", R, [
        d("legend", j, l(t.deliveryLabel), 1),
        d("span", E, l(t.deliveryLabel), 1),
        d("span", H, [
          (a(!0), i(y, null, g(t.deliveries, (e) => (a(), L(V, {
            key: e.id,
            selected: m.value.includes(e.id),
            "onUpdate:selected": (o) => m.value = v(m.value, e.id, o)
          }, {
            default: r(() => [
              u(l(e.label), 1)
            ]),
            _: 2
          }, 1032, ["selected", "onUpdate:selected"]))), 128))
        ])
      ])) : x("", !0),
      d("div", z, [
        c(w, {
          variant: "primary",
          onClick: n[0] || (n[0] = (e) => s.$emit("save"))
        }, {
          default: r(() => [
            u(l(t.saveLabel), 1)
          ]),
          _: 1
        }),
        c(C, {
          href: t.manageHref,
          class: "text-body font-bold underline underline-offset-2 hover:text-ink-muted"
        }, {
          default: r(() => [
            u(l(t.manageLabel), 1)
          ]),
          _: 1
        }, 8, ["href"])
      ])
    ]));
  }
});
export {
  q as default
};
