import { defineComponent as p, useModel as v, openBlock as d, createElementBlock as i, createElementVNode as l, toDisplayString as a, Fragment as b, renderList as y, normalizeClass as _, createVNode as g, withCtx as f, createTextVNode as m, renderSlot as $, createCommentVNode as x, createBlock as L, mergeModels as k } from "vue";
import w from "../../../components/actions/Button/Button.vue.js";
import h from "../../../components/forms/Checkbox/Checkbox.vue.js";
import C from "../../../components/forms/ChoiceChip/ChoiceChip.vue.js";
const N = { class: "text-title-sm" }, V = { class: "mt-1.5 text-body-sm text-ink-muted" }, M = { class: "mt-4 flex flex-col gap-3.5" }, S = ["title"], U = {
  key: 0,
  class: "ml-[26px] mt-2 flex flex-wrap items-center gap-2"
}, B = {
  key: 0,
  class: "mt-5 flex flex-wrap items-center justify-between gap-3"
}, R = { class: "sr-only" }, j = {
  class: "text-body text-ink-muted",
  "aria-hidden": "true"
}, E = { class: "flex gap-2" }, H = { class: "mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3" }, z = ["href"], T = /* @__PURE__ */ p({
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
    const r = v(t, "selected"), u = v(t, "delivery");
    function c(s, n, e) {
      return e ? [.../* @__PURE__ */ new Set([...s, n])] : s.filter((o) => o !== n);
    }
    return (s, n) => (d(), i("div", null, [
      l("h2", N, a(t.title), 1),
      l("p", V, a(t.intro), 1),
      l("ul", M, [
        (d(!0), i(b, null, y(t.choices, (e) => (d(), i("li", {
          key: e.id,
          class: _(e.separated ? "border-t border-line pt-4" : ""),
          title: e.disabled ? e.disabledReason : void 0
        }, [
          g(h, {
            "model-value": r.value.includes(e.id) && !e.disabled,
            disabled: e.disabled,
            description: e.disabled && e.disabledReason ? e.disabledReason : e.description,
            "onUpdate:modelValue": (o) => r.value = c(r.value, e.id, o)
          }, {
            default: f(() => [
              m(a(e.label), 1)
            ]),
            _: 2
          }, 1032, ["model-value", "disabled", "description", "onUpdate:modelValue"]),
          s.$slots[`detail-${e.id}`] && !e.disabled ? (d(), i("div", U, [
            $(s.$slots, `detail-${e.id}`)
          ])) : x("", !0)
        ], 10, S))), 128))
      ]),
      t.deliveries.length ? (d(), i("fieldset", B, [
        l("legend", R, a(t.deliveryLabel), 1),
        l("span", j, a(t.deliveryLabel), 1),
        l("span", E, [
          (d(!0), i(b, null, y(t.deliveries, (e) => (d(), L(C, {
            key: e.id,
            selected: u.value.includes(e.id),
            "onUpdate:selected": (o) => u.value = c(u.value, e.id, o)
          }, {
            default: f(() => [
              m(a(e.label), 1)
            ]),
            _: 2
          }, 1032, ["selected", "onUpdate:selected"]))), 128))
        ])
      ])) : x("", !0),
      l("div", H, [
        g(w, {
          variant: "primary",
          onClick: n[0] || (n[0] = (e) => s.$emit("save"))
        }, {
          default: f(() => [
            m(a(t.saveLabel), 1)
          ]),
          _: 1
        }),
        l("a", {
          href: t.manageHref,
          class: "text-body font-bold underline underline-offset-2 hover:text-ink-muted"
        }, a(t.manageLabel), 9, z)
      ])
    ]));
  }
});
export {
  T as default
};
