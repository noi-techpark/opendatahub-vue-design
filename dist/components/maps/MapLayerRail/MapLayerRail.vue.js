import { defineComponent as z, useModel as M, useId as p, computed as f, openBlock as a, createElementBlock as s, createElementVNode as n, unref as r, toDisplayString as i, createCommentVNode as c, Fragment as B, renderList as I, createBlock as $, normalizeClass as v, withCtx as L, createTextVNode as N, normalizeStyle as S, renderSlot as E, mergeModels as O } from "vue";
import { focusRing as _ } from "../../../utils/classes.js";
import R from "../../actions/SmartLink/SmartLink.vue.js";
import U from "../../forms/Checkbox/Checkbox.vue.js";
const j = { class: "grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]" }, q = ["aria-describedby"], A = { class: "px-1 text-body-lg font-bold" }, D = ["id"], F = { class: "flex max-h-60 flex-col gap-1.5 overflow-y-auto lg:max-h-none" }, T = {
  key: 0,
  class: "flex flex-col gap-0.5 text-body"
}, G = ["id"], H = {
  key: 0,
  class: "break-all font-mono text-caption text-ink-muted"
}, J = { class: "text-body-sm text-ink-muted" }, K = {
  key: 1,
  class: "mt-3 flex gap-4 border-t border-line pt-3"
}, P = ["aria-disabled"], Q = ["aria-disabled"], W = { class: "min-w-0" }, le = /* @__PURE__ */ z({
  __name: "MapLayerRail",
  props: /* @__PURE__ */ O({
    layers: {},
    title: {},
    summary: {},
    allLabel: {},
    clearLabel: {}
  }, {
    selected: { required: !0 },
    selectedModifiers: {}
  }),
  emits: ["update:selected"],
  setup(l) {
    const C = l, o = M(l, "selected"), k = p(), u = p(), m = f(() => C.layers.filter((t) => t.kind !== "listed")), x = f(() => m.value.every((t) => o.value.includes(t.id))), h = f(() => o.value.length === 0);
    function w(t, d) {
      o.value = d ? m.value.filter((e) => e.id === t || o.value.includes(e.id)).map((e) => e.id) : o.value.filter((e) => e !== t);
    }
    const g = ["text-body-sm underline underline-offset-2 hover:text-ink-muted aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:no-underline aria-disabled:hover:text-ink", _];
    function y(t) {
      (t ? x.value : h.value) || (o.value = t ? m.value.map((d) => d.id) : []);
    }
    return (t, d) => (a(), s("div", j, [
      n("fieldset", {
        class: "min-w-0 self-start rounded-control border border-line bg-surface p-4",
        "aria-describedby": l.summary ? r(k) : void 0
      }, [
        n("legend", A, i(l.title), 1),
        l.summary ? (a(), s("p", {
          key: 0,
          id: r(k),
          class: "mb-3 text-body-sm text-ink-muted"
        }, i(l.summary), 9, D)) : c("", !0),
        n("ul", F, [
          (a(!0), s(B, null, I(l.layers, (e, b) => (a(), s("li", {
            key: e.id
          }, [
            e.kind === "listed" ? (a(), s("div", T, [
              n("span", {
                id: `${r(u)}-${b}`
              }, i(e.label), 9, G),
              e.meta ? (a(), s("span", H, i(e.meta), 1)) : c("", !0),
              n("span", J, i(e.note), 1),
              e.href ? (a(), $(R, {
                key: 1,
                id: `${r(u)}-${b}-link`,
                href: e.href,
                "aria-labelledby": `${r(u)}-${b}-link ${r(u)}-${b}`,
                class: v(["self-start text-body-sm underline underline-offset-2 hover:text-ink-muted", r(_)])
              }, {
                default: L(() => [
                  N(i(e.linkLabel), 1)
                ]),
                _: 2
              }, 1032, ["id", "href", "aria-labelledby", "class"])) : c("", !0)
            ])) : (a(), $(U, {
              key: 1,
              "model-value": o.value.includes(e.id),
              label: e.label,
              description: e.description,
              "emphasize-checked": !1,
              "onUpdate:modelValue": (V) => w(e.id, V)
            }, {
              icon: L(() => [
                n("span", {
                  class: "flex size-4 items-center justify-center rounded-full border border-ink text-[9px] font-bold leading-none text-map-letter",
                  style: S({ background: `rgb(var(--color-${e.color}))` })
                }, i(e.initial), 5)
              ]),
              _: 2
            }, 1032, ["model-value", "label", "description", "onUpdate:modelValue"]))
          ]))), 128))
        ]),
        (l.allLabel || l.clearLabel) && m.value.length ? (a(), s("div", K, [
          l.allLabel ? (a(), s("button", {
            key: 0,
            type: "button",
            "aria-disabled": x.value,
            class: v(g),
            onClick: d[0] || (d[0] = (e) => y(!0))
          }, i(l.allLabel), 9, P)) : c("", !0),
          l.clearLabel ? (a(), s("button", {
            key: 1,
            type: "button",
            "aria-disabled": h.value,
            class: v(g),
            onClick: d[1] || (d[1] = (e) => y(!1))
          }, i(l.clearLabel), 9, Q)) : c("", !0)
        ])) : c("", !0)
      ], 8, q),
      n("div", W, [
        E(t.$slots, "default")
      ])
    ]));
  }
});
export {
  le as default
};
