import { defineComponent as V, useModel as n, openBlock as x, createElementBlock as $, withModifiers as w, createElementVNode as d, createVNode as t, withCtx as o, unref as f, toDisplayString as i, createTextVNode as s, mergeModels as p } from "vue";
import { Search as g, Download as C, Save as S } from "@lucide/vue";
import u from "../../actions/Button/Button.vue.js";
import h from "../Select/Select.vue.js";
import L from "../TextInput/TextInput.vue.js";
const M = { class: "min-w-[220px] flex-[1_1_260px]" }, k = { class: "flex flex-wrap items-center gap-2" }, y = { class: "text-ui text-ink-muted" }, U = { class: "w-36" }, z = { class: "flex flex-wrap items-center gap-2" }, q = /* @__PURE__ */ V({
  __name: "QueryBar",
  props: /* @__PURE__ */ p({
    fields: {},
    operators: {},
    searchPlaceholder: { default: "Search in all fields …" },
    searchLabel: { default: "Search" },
    whereLabel: { default: "Where" },
    fieldLabel: { default: "Field" },
    operatorLabel: { default: "Operator" },
    valueLabel: { default: "Value" },
    addConditionLabel: { default: "+ Condition" },
    runLabel: { default: "Run" },
    exportLabel: { default: "Export CSV" },
    saveLabel: { default: "Save this query" }
  }, {
    search: { default: "" },
    searchModifiers: {},
    field: {},
    fieldModifiers: {},
    operator: {},
    operatorModifiers: {},
    value: { default: "" },
    valueModifiers: {}
  }),
  emits: /* @__PURE__ */ p(["run", "export", "save", "add-condition"], ["update:search", "update:field", "update:operator", "update:value"]),
  setup(e) {
    const m = n(e, "search"), v = n(e, "field"), b = n(e, "operator"), c = n(e, "value");
    return (r, l) => (x(), $("form", {
      class: "flex flex-wrap items-center gap-3",
      role: "search",
      onSubmit: l[7] || (l[7] = w((a) => r.$emit("run"), ["prevent"]))
    }, [
      d("div", M, [
        t(L, {
          modelValue: m.value,
          "onUpdate:modelValue": l[0] || (l[0] = (a) => m.value = a),
          label: e.searchLabel,
          "hide-label": "",
          size: "lg",
          placeholder: e.searchPlaceholder
        }, {
          leading: o(() => [
            t(f(g))
          ]),
          _: 1
        }, 8, ["modelValue", "label", "placeholder"])
      ]),
      d("div", k, [
        d("span", y, i(e.whereLabel), 1),
        t(h, {
          modelValue: v.value,
          "onUpdate:modelValue": l[1] || (l[1] = (a) => v.value = a),
          label: e.fieldLabel,
          options: e.fields,
          class: "font-mono"
        }, null, 8, ["modelValue", "label", "options"]),
        t(h, {
          modelValue: b.value,
          "onUpdate:modelValue": l[2] || (l[2] = (a) => b.value = a),
          label: e.operatorLabel,
          options: e.operators
        }, null, 8, ["modelValue", "label", "options"]),
        d("div", U, [
          t(L, {
            modelValue: c.value,
            "onUpdate:modelValue": l[3] || (l[3] = (a) => c.value = a),
            label: e.valueLabel,
            "hide-label": "",
            class: "font-mono"
          }, null, 8, ["modelValue", "label"])
        ]),
        t(u, {
          class: "border-dashed",
          onClick: l[4] || (l[4] = (a) => r.$emit("add-condition"))
        }, {
          default: o(() => [
            s(i(e.addConditionLabel), 1)
          ]),
          _: 1
        })
      ]),
      d("div", z, [
        t(u, {
          variant: "accent",
          type: "submit"
        }, {
          default: o(() => [
            s(i(e.runLabel), 1)
          ]),
          _: 1
        }),
        t(u, {
          onClick: l[5] || (l[5] = (a) => r.$emit("export"))
        }, {
          trailing: o(() => [
            t(f(C), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ]),
          default: o(() => [
            s(i(e.exportLabel) + " ", 1)
          ]),
          _: 1
        }),
        t(u, {
          variant: "accent-outline",
          onClick: l[6] || (l[6] = (a) => r.$emit("save"))
        }, {
          leading: o(() => [
            t(f(S), {
              class: "size-4",
              "aria-hidden": "true"
            })
          ]),
          default: o(() => [
            s(" " + i(e.saveLabel), 1)
          ]),
          _: 1
        })
      ])
    ], 32));
  }
});
export {
  q as default
};
