import { defineComponent as y, useModel as h, computed as v, openBlock as o, createElementBlock as n, createElementVNode as d, toDisplayString as s, Fragment as k, renderList as L, createVNode as C, withCtx as V, normalizeStyle as $, normalizeClass as g, createCommentVNode as c, renderSlot as w, mergeModels as z } from "vue";
import { focusRing as M } from "../../../utils/classes.js";
import N from "../../forms/Checkbox/Checkbox.vue.js";
const S = { class: "grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]" }, _ = { class: "min-w-0 self-start rounded-control border border-line bg-surface p-4" }, B = { class: "px-1 text-body-lg font-bold" }, E = { class: "flex max-h-60 flex-col gap-1.5 overflow-y-auto lg:max-h-none" }, O = {
  key: 0,
  class: "mt-3 flex gap-4 border-t border-line pt-3"
}, R = ["aria-disabled"], U = ["aria-disabled"], j = { class: "min-w-0" }, F = /* @__PURE__ */ y({
  __name: "MapLayerRail",
  props: /* @__PURE__ */ z({
    layers: {},
    title: {},
    allLabel: {},
    clearLabel: {}
  }, {
    selected: { required: !0 },
    selectedModifiers: {}
  }),
  emits: ["update:selected"],
  setup(l) {
    const r = l, i = h(l, "selected"), u = v(() => r.layers.every((t) => i.value.includes(t.id))), m = v(() => i.value.length === 0);
    function p(t, a) {
      i.value = a ? r.layers.filter((e) => e.id === t || i.value.includes(e.id)).map((e) => e.id) : i.value.filter((e) => e !== t);
    }
    const b = ["text-body-sm underline underline-offset-2 hover:text-ink-muted aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:no-underline aria-disabled:hover:text-ink", M];
    function f(t) {
      (t ? u.value : m.value) || (i.value = t ? r.layers.map((a) => a.id) : []);
    }
    return (t, a) => (o(), n("div", S, [
      d("fieldset", _, [
        d("legend", B, s(l.title), 1),
        d("ul", E, [
          (o(!0), n(k, null, L(l.layers, (e) => (o(), n("li", {
            key: e.id
          }, [
            C(N, {
              "model-value": i.value.includes(e.id),
              label: e.label,
              description: e.description,
              "emphasize-checked": !1,
              "onUpdate:modelValue": (x) => p(e.id, x)
            }, {
              icon: V(() => [
                d("span", {
                  class: "flex size-4 items-center justify-center rounded-full border border-ink text-[9px] font-bold leading-none text-map-letter",
                  style: $({ background: `rgb(var(--color-${e.color}))` })
                }, s(e.initial), 5)
              ]),
              _: 2
            }, 1032, ["model-value", "label", "description", "onUpdate:modelValue"])
          ]))), 128))
        ]),
        l.allLabel || l.clearLabel ? (o(), n("div", O, [
          l.allLabel ? (o(), n("button", {
            key: 0,
            type: "button",
            "aria-disabled": u.value,
            class: g(b),
            onClick: a[0] || (a[0] = (e) => f(!0))
          }, s(l.allLabel), 9, R)) : c("", !0),
          l.clearLabel ? (o(), n("button", {
            key: 1,
            type: "button",
            "aria-disabled": m.value,
            class: g(b),
            onClick: a[1] || (a[1] = (e) => f(!1))
          }, s(l.clearLabel), 9, U)) : c("", !0)
        ])) : c("", !0)
      ]),
      d("div", j, [
        w(t.$slots, "default")
      ])
    ]));
  }
});
export {
  F as default
};
