import { defineComponent as y, useModel as f, openBlock as o, createElementBlock as r, createVNode as c, withCtx as k, unref as u, createCommentVNode as l, renderSlot as v, createElementVNode as i, toDisplayString as n, Fragment as x, renderList as p, normalizeClass as g, mergeModels as m } from "vue";
import { Search as C } from "@lucide/vue";
import { focusRing as V } from "../../../utils/classes.js";
import q from "../../forms/TextInput/TextInput.vue.js";
const L = ["id"], M = {
  key: 0,
  class: "shrink-0 border-b border-line p-2"
}, $ = {
  key: 1,
  class: "shrink-0 border-b border-line p-2"
}, w = {
  role: "status",
  class: "shrink-0 border-b border-line px-3 py-1.5 text-caption text-ink-muted"
}, B = { class: "divide-y divide-line overflow-auto" }, N = ["aria-pressed", "onClick"], S = {
  key: 2,
  class: "shrink-0 border-t border-line px-3 py-1.5 text-caption text-ink-muted"
}, R = /* @__PURE__ */ y({
  __name: "MapPlaces",
  props: /* @__PURE__ */ m({
    id: {},
    rows: {},
    summary: {},
    searchLabel: {},
    empty: {},
    selected: {},
    note: {},
    searchable: { type: Boolean }
  }, {
    query: { default: "" },
    queryModifiers: {}
  }),
  emits: /* @__PURE__ */ m(["choose"], ["update:query"]),
  setup(e, { emit: h }) {
    const a = f(e, "query"), b = h;
    return (d, s) => (o(), r("div", {
      id: e.id,
      class: "pointer-events-auto flex max-h-[60%] min-h-0 w-72 max-w-full flex-col overflow-hidden rounded-control border border-line bg-surface"
    }, [
      e.searchable ? (o(), r("div", M, [
        c(q, {
          modelValue: a.value,
          "onUpdate:modelValue": s[0] || (s[0] = (t) => a.value = t),
          type: "search",
          autocomplete: "off",
          enterkeyhint: "search",
          label: e.searchLabel,
          "hide-label": "",
          placeholder: e.searchLabel
        }, {
          leading: k(() => [
            c(u(C))
          ]),
          _: 1
        }, 8, ["modelValue", "label", "placeholder"])
      ])) : l("", !0),
      d.$slots.header ? (o(), r("div", $, [
        v(d.$slots, "header")
      ])) : l("", !0),
      i("p", w, n(e.rows.length ? e.summary : e.empty), 1),
      i("ul", B, [
        (o(!0), r(x, null, p(e.rows, (t) => (o(), r("li", {
          key: t.key
        }, [
          i("button", {
            type: "button",
            "aria-pressed": t.id === void 0 ? void 0 : e.selected === t.id,
            class: g([
              "block w-full px-3 py-2 text-left text-body hover:bg-surface-muted pointer-coarse:min-h-touch",
              t.id !== void 0 && e.selected === t.id ? "bg-ink text-primary-on hover:bg-ink" : "text-ink",
              u(V)
            ]),
            onClick: (E) => b("choose", t)
          }, n(t.label), 11, N)
        ]))), 128))
      ]),
      e.note ? (o(), r("p", S, n(e.note), 1)) : l("", !0)
    ], 8, L));
  }
});
export {
  R as default
};
