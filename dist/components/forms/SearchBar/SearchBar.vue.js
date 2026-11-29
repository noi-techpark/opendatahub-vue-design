import { defineComponent as c, useModel as i, openBlock as s, createElementBlock as n, withModifiers as b, createElementVNode as p, createVNode as o, withCtx as u, unref as h, createTextVNode as x, toDisplayString as v, createCommentVNode as y, mergeModels as m } from "vue";
import { Search as V } from "@lucide/vue";
import g from "../../actions/Button/Button.vue.js";
import S from "../Select/Select.vue.js";
import w from "../TextInput/TextInput.vue.js";
const L = { class: "min-w-0 flex-1" }, k = {
  key: 0,
  class: "w-full sm:w-auto"
}, C = /* @__PURE__ */ c({
  __name: "SearchBar",
  props: /* @__PURE__ */ m({
    sortOptions: {},
    placeholder: {},
    inputLabel: { default: "Search" },
    submitLabel: { default: "Search" },
    sortLabel: { default: "Sort by" },
    sortPrefix: { default: "Sort:" }
  }, {
    query: { default: "" },
    queryModifiers: {},
    sort: {},
    sortModifiers: {}
  }),
  emits: /* @__PURE__ */ m(["submit"], ["update:query", "update:sort"]),
  setup(e, { emit: d }) {
    const a = i(e, "query"), r = i(e, "sort"), f = d;
    return (q, t) => (s(), n("form", {
      role: "search",
      class: "flex flex-wrap gap-3 sm:flex-nowrap",
      onSubmit: t[2] || (t[2] = b((l) => f("submit", a.value), ["prevent"]))
    }, [
      p("div", L, [
        o(w, {
          modelValue: a.value,
          "onUpdate:modelValue": t[0] || (t[0] = (l) => a.value = l),
          label: e.inputLabel,
          "hide-label": "",
          size: "lg",
          enterkeyhint: "search",
          placeholder: e.placeholder
        }, {
          leading: u(() => [
            o(h(V))
          ]),
          _: 1
        }, 8, ["modelValue", "label", "placeholder"])
      ]),
      o(g, {
        type: "submit",
        variant: "accent",
        size: "lg"
      }, {
        default: u(() => [
          x(v(e.submitLabel), 1)
        ]),
        _: 1
      }),
      e.sortOptions?.length ? (s(), n("div", k, [
        o(S, {
          modelValue: r.value,
          "onUpdate:modelValue": t[1] || (t[1] = (l) => r.value = l),
          label: e.sortLabel,
          prefix: e.sortPrefix,
          options: e.sortOptions,
          size: "lg",
          block: ""
        }, null, 8, ["modelValue", "label", "prefix", "options"])
      ])) : y("", !0)
    ], 32));
  }
});
export {
  C as default
};
