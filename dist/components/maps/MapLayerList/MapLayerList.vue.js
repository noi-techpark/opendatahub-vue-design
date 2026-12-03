import { defineComponent as j, useModel as C, useId as V, computed as r, openBlock as l, createElementBlock as t, unref as s, createElementVNode as m, toDisplayString as i, createCommentVNode as u, Fragment as y, renderList as M, normalizeClass as z, createVNode as B, withCtx as _, createBlock as N, createTextVNode as S, normalizeStyle as q, mergeModels as D } from "vue";
import { Search as F } from "@lucide/vue";
import { focusRing as A } from "../../../utils/classes.js";
import { mapSymbolPaths as P } from "../../../utils/maps/symbols.js";
import R from "../../actions/SmartLink/SmartLink.vue.js";
import T from "../../forms/Checkbox/Checkbox.vue.js";
import G from "../../forms/TextInput/TextInput.vue.js";
const H = ["aria-describedby"], J = { class: "px-1 text-body-lg font-bold" }, K = ["id"], Q = {
  key: 1,
  class: "sticky top-0 z-10 bg-surface"
}, W = {
  key: 0,
  class: "mb-3 flex gap-4"
}, X = ["aria-disabled", "onClick"], Y = {
  key: 1,
  class: "mb-3"
}, Z = { class: "flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain" }, ee = {
  key: 0,
  class: "flex flex-col gap-0.5 text-body"
}, le = ["id"], te = {
  key: 0,
  class: "break-all font-mono text-caption text-ink-muted"
}, ae = { class: "text-body-sm text-ink-muted" }, oe = {
  key: 0,
  class: "size-3 fill-current",
  viewBox: "0 0 24 24",
  "aria-hidden": "true",
  focusable: "false"
}, se = ["d"], ie = {
  key: 0,
  role: "status",
  class: "text-body-sm text-ink-muted"
}, be = /* @__PURE__ */ j({
  __name: "MapLayerList",
  props: /* @__PURE__ */ D({
    layers: {},
    title: {},
    summary: { default: void 0 },
    allLabel: { default: void 0 },
    clearLabel: { default: void 0 },
    filterLabel: { default: void 0 },
    filterAbove: { default: 8 },
    noMatchLabel: { default: "No layer matches." }
  }, {
    selected: { required: !0 },
    selectedModifiers: {},
    filter: { default: "" },
    filterModifiers: {}
  }),
  emits: ["update:selected", "update:filter"],
  setup(o) {
    const d = o, n = C(o, "selected"), h = C(o, "filter"), g = V(), v = V(), f = r(() => d.layers.filter((a) => a.kind !== "listed")), L = r(() => f.value.every((a) => n.value.includes(a.id))), $ = r(() => n.value.length === 0), k = r(() => !!d.filterLabel && f.value.length > d.filterAbove), p = r(() => k.value ? h.value.trim().toLowerCase() : ""), w = r(() => d.layers.filter((a) => a.kind === "listed" || !p.value || a.label.toLowerCase().includes(p.value)));
    function I(a, c) {
      n.value = c ? f.value.filter((e) => e.id === a || n.value.includes(e.id)).map((e) => e.id) : n.value.filter((e) => e !== a);
    }
    const U = ["text-body-sm underline underline-offset-2 hover:text-ink-muted aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:no-underline aria-disabled:hover:text-ink", A], x = r(
      () => f.value.length ? [
        ...d.allLabel ? [{ label: d.allLabel, on: !0, disabled: L.value }] : [],
        ...d.clearLabel ? [{ label: d.clearLabel, on: !1, disabled: $.value }] : []
      ] : []
    );
    function E(a) {
      (a ? L.value : $.value) || (n.value = a ? f.value.map((c) => c.id) : []);
    }
    return (a, c) => (l(), t("fieldset", {
      class: "flex min-h-0 min-w-0 flex-col",
      "aria-describedby": o.summary ? s(g) : void 0
    }, [
      m("legend", J, i(o.title), 1),
      o.summary ? (l(), t("p", {
        key: 0,
        id: s(g),
        class: "mb-3 text-body-sm text-ink-muted"
      }, i(o.summary), 9, K)) : u("", !0),
      x.value.length || k.value ? (l(), t("div", Q, [
        x.value.length ? (l(), t("div", W, [
          (l(!0), t(y, null, M(x.value, (e) => (l(), t("button", {
            key: e.on ? "all" : "none",
            type: "button",
            "aria-disabled": e.disabled,
            class: z(U),
            onClick: (b) => E(e.on)
          }, i(e.label), 9, X))), 128))
        ])) : u("", !0),
        k.value ? (l(), t("div", Y, [
          B(G, {
            modelValue: h.value,
            "onUpdate:modelValue": c[0] || (c[0] = (e) => h.value = e),
            type: "search",
            label: o.filterLabel,
            "hide-label": "",
            placeholder: o.filterLabel,
            autocomplete: "off"
          }, {
            leading: _(() => [
              B(s(F))
            ]),
            _: 1
          }, 8, ["modelValue", "label", "placeholder"])
        ])) : u("", !0)
      ])) : u("", !0),
      m("ul", Z, [
        (l(!0), t(y, null, M(w.value, (e, b) => (l(), t("li", {
          key: e.id
        }, [
          e.kind === "listed" ? (l(), t("div", ee, [
            m("span", {
              id: `${s(v)}-${b}`
            }, i(e.label), 9, le),
            e.meta ? (l(), t("span", te, i(e.meta), 1)) : u("", !0),
            m("span", ae, i(e.note), 1),
            e.href ? (l(), N(R, {
              key: 1,
              id: `${s(v)}-${b}-link`,
              href: e.href,
              "aria-labelledby": `${s(v)}-${b}-link ${s(v)}-${b}`,
              class: z(["self-start text-body-sm underline underline-offset-2 hover:text-ink-muted", s(A)])
            }, {
              default: _(() => [
                S(i(e.linkLabel), 1)
              ]),
              _: 2
            }, 1032, ["id", "href", "aria-labelledby", "class"])) : u("", !0)
          ])) : (l(), N(T, {
            key: 1,
            "model-value": n.value.includes(e.id),
            label: e.label,
            description: e.description,
            "emphasize-checked": !1,
            "onUpdate:modelValue": (O) => I(e.id, O)
          }, {
            icon: _(() => [
              m("span", {
                class: "flex size-4 items-center justify-center rounded-full border border-ink text-[9px] font-bold leading-none text-map-letter",
                style: q({ background: `rgb(var(--color-${e.color}))` })
              }, [
                e.marker?.symbol ? (l(), t("svg", oe, [
                  m("path", {
                    d: s(P)[e.marker.symbol],
                    "fill-rule": "evenodd"
                  }, null, 8, se)
                ])) : (l(), t(y, { key: 1 }, [
                  S(i(e.initial), 1)
                ], 64))
              ], 4)
            ]),
            _: 2
          }, 1032, ["model-value", "label", "description", "onUpdate:modelValue"]))
        ]))), 128)),
        p.value && !w.value.some((e) => e.kind !== "listed") ? (l(), t("li", ie, i(o.noMatchLabel), 1)) : u("", !0)
      ])
    ], 8, H));
  }
});
export {
  be as default
};
