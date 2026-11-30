import { defineComponent as M, useModel as S, useId as p, computed as f, openBlock as t, createElementBlock as s, createElementVNode as d, unref as n, toDisplayString as i, createCommentVNode as c, Fragment as _, renderList as I, createBlock as $, normalizeClass as k, withCtx as L, createTextVNode as w, normalizeStyle as N, renderSlot as E, mergeModels as O } from "vue";
import { focusRing as C } from "../../../utils/classes.js";
import { mapSymbolPaths as R } from "../../../utils/maps/symbols.js";
import U from "../../actions/SmartLink/SmartLink.vue.js";
import j from "../../forms/Checkbox/Checkbox.vue.js";
const q = { class: "grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]" }, A = ["aria-describedby"], D = { class: "px-1 text-body-lg font-bold" }, F = ["id"], P = { class: "flex max-h-60 flex-col gap-1.5 overflow-y-auto lg:max-h-none" }, T = {
  key: 0,
  class: "flex flex-col gap-0.5 text-body"
}, G = ["id"], H = {
  key: 0,
  class: "break-all font-mono text-caption text-ink-muted"
}, J = { class: "text-body-sm text-ink-muted" }, K = {
  key: 0,
  class: "size-3 fill-current",
  viewBox: "0 0 24 24",
  "aria-hidden": "true",
  focusable: "false"
}, Q = ["d"], W = {
  key: 1,
  class: "mt-3 flex gap-4 border-t border-line pt-3"
}, X = ["aria-disabled"], Y = ["aria-disabled"], Z = { class: "min-w-0" }, ie = /* @__PURE__ */ M({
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
    const z = l, r = S(l, "selected"), v = p(), u = p(), m = f(() => z.layers.filter((a) => a.kind !== "listed")), h = f(() => m.value.every((a) => r.value.includes(a.id))), x = f(() => r.value.length === 0);
    function V(a, o) {
      r.value = o ? m.value.filter((e) => e.id === a || r.value.includes(e.id)).map((e) => e.id) : r.value.filter((e) => e !== a);
    }
    const y = ["text-body-sm underline underline-offset-2 hover:text-ink-muted aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:no-underline aria-disabled:hover:text-ink", C];
    function g(a) {
      (a ? h.value : x.value) || (r.value = a ? m.value.map((o) => o.id) : []);
    }
    return (a, o) => (t(), s("div", q, [
      d("fieldset", {
        class: "min-w-0 self-start rounded-control border border-line bg-surface p-4",
        "aria-describedby": l.summary ? n(v) : void 0
      }, [
        d("legend", D, i(l.title), 1),
        l.summary ? (t(), s("p", {
          key: 0,
          id: n(v),
          class: "mb-3 text-body-sm text-ink-muted"
        }, i(l.summary), 9, F)) : c("", !0),
        d("ul", P, [
          (t(!0), s(_, null, I(l.layers, (e, b) => (t(), s("li", {
            key: e.id
          }, [
            e.kind === "listed" ? (t(), s("div", T, [
              d("span", {
                id: `${n(u)}-${b}`
              }, i(e.label), 9, G),
              e.meta ? (t(), s("span", H, i(e.meta), 1)) : c("", !0),
              d("span", J, i(e.note), 1),
              e.href ? (t(), $(U, {
                key: 1,
                id: `${n(u)}-${b}-link`,
                href: e.href,
                "aria-labelledby": `${n(u)}-${b}-link ${n(u)}-${b}`,
                class: k(["self-start text-body-sm underline underline-offset-2 hover:text-ink-muted", n(C)])
              }, {
                default: L(() => [
                  w(i(e.linkLabel), 1)
                ]),
                _: 2
              }, 1032, ["id", "href", "aria-labelledby", "class"])) : c("", !0)
            ])) : (t(), $(j, {
              key: 1,
              "model-value": r.value.includes(e.id),
              label: e.label,
              description: e.description,
              "emphasize-checked": !1,
              "onUpdate:modelValue": (B) => V(e.id, B)
            }, {
              icon: L(() => [
                d("span", {
                  class: "flex size-4 items-center justify-center rounded-full border border-ink text-[9px] font-bold leading-none text-map-letter",
                  style: N({ background: `rgb(var(--color-${e.color}))` })
                }, [
                  e.marker?.symbol ? (t(), s("svg", K, [
                    d("path", {
                      d: n(R)[e.marker.symbol],
                      "fill-rule": "evenodd"
                    }, null, 8, Q)
                  ])) : (t(), s(_, { key: 1 }, [
                    w(i(e.initial), 1)
                  ], 64))
                ], 4)
              ]),
              _: 2
            }, 1032, ["model-value", "label", "description", "onUpdate:modelValue"]))
          ]))), 128))
        ]),
        (l.allLabel || l.clearLabel) && m.value.length ? (t(), s("div", W, [
          l.allLabel ? (t(), s("button", {
            key: 0,
            type: "button",
            "aria-disabled": h.value,
            class: k(y),
            onClick: o[0] || (o[0] = (e) => g(!0))
          }, i(l.allLabel), 9, X)) : c("", !0),
          l.clearLabel ? (t(), s("button", {
            key: 1,
            type: "button",
            "aria-disabled": x.value,
            class: k(y),
            onClick: o[1] || (o[1] = (e) => g(!1))
          }, i(l.clearLabel), 9, Y)) : c("", !0)
        ])) : c("", !0)
      ], 8, A),
      d("div", Z, [
        E(a.$slots, "default")
      ])
    ]));
  }
});
export {
  ie as default
};
