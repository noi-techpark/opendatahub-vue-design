import { defineComponent as h, useModel as u, openBlock as d, createElementBlock as s, createElementVNode as t, toDisplayString as o, createCommentVNode as k, createVNode as n, unref as L, createTextVNode as f, renderSlot as p, withModifiers as V, Fragment as w, renderList as M, withCtx as $, mergeModels as v } from "vue";
import { Lock as C } from "@lucide/vue";
import E from "../../../components/actions/Button/Button.vue.js";
import x from "../../../components/data-display/CodePanel/CodePanel.vue.js";
import P from "../../../components/forms/SegmentedControl/SegmentedControl.vue.js";
import U from "../../../components/forms/Select/Select.vue.js";
import N from "../../../components/forms/TextInput/TextInput.vue.js";
const S = { class: "overflow-hidden rounded-control border border-line bg-surface" }, q = { class: "flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-8 sm:py-6" }, A = { class: "min-w-0" }, B = { class: "text-title-lg" }, T = {
  key: 0,
  class: "mt-1 text-body text-ink-muted"
}, j = {
  key: 0,
  class: "flex flex-wrap items-center justify-between gap-4 border-t border-line bg-surface-sunken px-5 py-8 sm:px-8"
}, z = { class: "flex items-center gap-3 text-body-lg" }, I = {
  key: 1,
  class: "border-t border-line bg-surface-sunken p-5 sm:p-8"
}, D = {
  key: 2,
  class: "grid grid-cols-[minmax(0,1fr)] border-t border-line lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]"
}, F = { class: "mb-1.5 text-body font-bold" }, R = { class: "mb-2 text-body font-bold" }, G = { class: "flex flex-col gap-3" }, H = {
  class: "font-mono text-body-sm",
  "aria-hidden": "true"
}, J = { class: "flex flex-wrap items-center gap-x-4 gap-y-2" }, K = { class: "text-body text-ink-muted" }, O = { class: "min-w-0 border-t border-line bg-surface-sunken p-4 sm:p-5 lg:border-t-0" }, te = /* @__PURE__ */ h({
  __name: "ApiPlayground",
  props: /* @__PURE__ */ v({
    title: { default: "Try the API" },
    description: {},
    endpoints: {},
    parameters: {},
    outputs: {},
    embedCode: {},
    status: {},
    disabled: { type: Boolean },
    lockedMessage: { default: "This dataset is available on request" },
    sendLabel: { default: "Send request" },
    endpointLabel: { default: "Endpoint" },
    parametersLabel: { default: "Parameters" },
    modeLabel: { default: "Playground mode" },
    embedLabel: { default: "Embed code" },
    outputLabel: { default: "Response and code" }
  }, {
    mode: { default: "api" },
    modeModifiers: {},
    endpoint: {},
    endpointModifiers: {},
    values: { default: () => ({}) },
    valuesModifiers: {},
    output: {},
    outputModifiers: {}
  }),
  emits: /* @__PURE__ */ v(["send"], ["update:mode", "update:endpoint", "update:values", "update:output"]),
  setup(e) {
    const r = u(e, "mode"), b = u(e, "endpoint"), m = u(e, "values"), c = u(e, "output");
    function g(i, a) {
      m.value = { ...m.value, [i]: a };
    }
    return (i, a) => (d(), s("section", S, [
      t("div", q, [
        t("div", A, [
          t("h2", B, o(e.title), 1),
          e.description ? (d(), s("p", T, o(e.description), 1)) : k("", !0)
        ]),
        n(P, {
          modelValue: r.value,
          "onUpdate:modelValue": a[0] || (a[0] = (l) => r.value = l),
          shape: "square",
          "aria-label": e.modeLabel,
          options: [
            { value: "api", label: "API", disabled: e.disabled },
            { value: "embed", label: "Embed", disabled: e.disabled }
          ]
        }, null, 8, ["modelValue", "aria-label", "options"])
      ]),
      e.disabled ? (d(), s("div", j, [
        t("p", z, [
          n(L(C), {
            class: "size-5 shrink-0",
            "aria-hidden": "true"
          }),
          f(" " + o(e.lockedMessage), 1)
        ]),
        p(i.$slots, "locked")
      ])) : r.value === "embed" ? (d(), s("div", I, [
        n(x, {
          label: e.embedLabel,
          code: e.embedCode
        }, null, 8, ["label", "code"])
      ])) : (d(), s("div", D, [
        t("form", {
          class: "flex flex-col gap-5 p-5 sm:p-8 lg:border-r lg:border-line",
          onSubmit: a[2] || (a[2] = V((l) => i.$emit("send"), ["prevent"]))
        }, [
          t("div", null, [
            t("p", F, o(e.endpointLabel), 1),
            n(U, {
              modelValue: b.value,
              "onUpdate:modelValue": a[1] || (a[1] = (l) => b.value = l),
              label: e.endpointLabel,
              options: e.endpoints,
              block: "",
              class: "font-mono !text-body-sm"
            }, null, 8, ["modelValue", "label", "options"])
          ]),
          t("fieldset", null, [
            t("legend", R, o(e.parametersLabel), 1),
            t("div", G, [
              (d(!0), s(w, null, M(e.parameters, (l) => (d(), s("div", {
                key: l,
                class: "grid grid-cols-[88px_minmax(0,1fr)] items-center gap-3"
              }, [
                t("span", H, o(l), 1),
                n(N, {
                  "model-value": m.value[l] ?? "",
                  label: l,
                  "hide-label": "",
                  class: "font-mono",
                  "onUpdate:modelValue": (y) => g(l, y)
                }, null, 8, ["model-value", "label", "onUpdate:modelValue"])
              ]))), 128))
            ])
          ]),
          t("div", J, [
            n(E, {
              variant: "primary",
              type: "submit",
              size: "lg"
            }, {
              default: $(() => [
                f(o(e.sendLabel), 1)
              ]),
              _: 1
            }),
            t("span", K, [
              p(i.$slots, "hint")
            ])
          ])
        ], 32),
        t("div", O, [
          n(x, {
            tab: c.value,
            "onUpdate:tab": a[3] || (a[3] = (l) => c.value = l),
            label: e.outputLabel,
            tabs: e.outputs,
            status: e.status,
            "line-numbers": !1
          }, null, 8, ["tab", "label", "tabs", "status"])
        ])
      ]))
    ]));
  }
});
export {
  te as default
};
