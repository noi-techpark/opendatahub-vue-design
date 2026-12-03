import { defineComponent as y, useModel as m, ref as x, openBlock as f, createElementBlock as c, withModifiers as h, createElementVNode as g, createVNode as r, withKeys as L, createSlots as S, withCtx as o, unref as b, createTextVNode as V, toDisplayString as w, createCommentVNode as k, mergeModels as p } from "vue";
import { Search as q, X as z } from "@lucide/vue";
import M from "../../actions/Button/Button.vue.js";
import $ from "../../actions/IconButton/IconButton.vue.js";
import C from "../Select/Select.vue.js";
import N from "../TextInput/TextInput.vue.js";
const B = {
  key: 0,
  class: "w-full sm:w-auto"
}, T = /* @__PURE__ */ y({
  __name: "SearchBar",
  props: /* @__PURE__ */ p({
    sortOptions: {},
    placeholder: {},
    inputLabel: { default: "Search" },
    submitLabel: { default: "Search" },
    sortLabel: { default: "Sort by" },
    sortPrefix: { default: "Sort:" },
    clearLabel: { default: void 0 }
  }, {
    query: { default: "" },
    queryModifiers: {},
    sort: {},
    sortModifiers: {}
  }),
  emits: /* @__PURE__ */ p(["submit", "clear"], ["update:query", "update:sort"]),
  setup(e, { emit: v }) {
    const t = m(e, "query"), i = m(e, "sort"), n = v, s = x();
    function u(d) {
      t.value && (d?.stopPropagation(), t.value = "", n("clear"), s.value?.querySelector("input")?.focus());
    }
    return (d, l) => (f(), c("form", {
      role: "search",
      class: "flex flex-wrap gap-3 sm:flex-nowrap",
      onSubmit: l[3] || (l[3] = h((a) => n("submit", t.value), ["prevent"]))
    }, [
      g("div", {
        ref_key: "field",
        ref: s,
        class: "min-w-0 flex-1"
      }, [
        r(N, {
          modelValue: t.value,
          "onUpdate:modelValue": l[0] || (l[0] = (a) => t.value = a),
          label: e.inputLabel,
          "hide-label": "",
          size: "lg",
          enterkeyhint: "search",
          placeholder: e.placeholder,
          onKeydown: l[1] || (l[1] = L((a) => e.clearLabel && u(a), ["escape"]))
        }, S({
          leading: o(() => [
            r(b(q))
          ]),
          _: 2
        }, [
          e.clearLabel && t.value ? {
            name: "trailing",
            fn: o(() => [
              r($, {
                size: "md",
                label: e.clearLabel,
                onClick: u
              }, {
                default: o(() => [
                  r(b(z), {
                    class: "size-5",
                    "aria-hidden": "true"
                  })
                ]),
                _: 1
              }, 8, ["label"])
            ]),
            key: "0"
          } : void 0
        ]), 1032, ["modelValue", "label", "placeholder"])
      ], 512),
      r(M, {
        type: "submit",
        variant: "accent",
        size: "lg"
      }, {
        default: o(() => [
          V(w(e.submitLabel), 1)
        ]),
        _: 1
      }),
      e.sortOptions?.length ? (f(), c("div", B, [
        r(C, {
          modelValue: i.value,
          "onUpdate:modelValue": l[2] || (l[2] = (a) => i.value = a),
          label: e.sortLabel,
          prefix: e.sortPrefix,
          options: e.sortOptions,
          size: "lg",
          block: ""
        }, null, 8, ["modelValue", "label", "prefix", "options"])
      ])) : k("", !0)
    ], 32));
  }
});
export {
  T as default
};
