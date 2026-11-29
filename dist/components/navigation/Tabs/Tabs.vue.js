import { defineComponent as b, useModel as x, openBlock as t, createBlock as r, unref as a, withCtx as o, createVNode as p, createElementBlock as n, Fragment as d, renderList as i, normalizeClass as m, createTextVNode as k, toDisplayString as c, createCommentVNode as V, renderSlot as g, mergeModels as T } from "vue";
import { TabsRoot as h, TabsList as y, TabsTrigger as C, TabsContent as w } from "reka-ui";
import { focusRing as f } from "../../../utils/classes.js";
const B = {
  key: 0,
  class: "font-normal text-ink-muted"
}, L = /* @__PURE__ */ b({
  __name: "Tabs",
  props: /* @__PURE__ */ T({
    tabs: {},
    label: {}
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(l) {
    const s = x(l, "modelValue");
    return (v, u) => (t(), r(a(h), {
      modelValue: s.value,
      "onUpdate:modelValue": u[0] || (u[0] = (e) => s.value = e),
      class: "min-w-0"
    }, {
      default: o(() => [
        p(a(y), {
          "aria-label": l.label,
          class: "flex gap-x-8 overflow-x-auto border-b border-line"
        }, {
          default: o(() => [
            (t(!0), n(d, null, i(l.tabs, (e) => (t(), r(a(C), {
              key: e.value,
              value: e.value,
              class: m([
                "-mb-px inline-flex min-h-touch shrink-0 items-center gap-1.5 border-b-2 border-transparent py-2 text-ui text-ink-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-ink",
                a(f)
              ])
            }, {
              default: o(() => [
                k(c(e.label) + " ", 1),
                e.count !== void 0 ? (t(), n("span", B, c(e.count), 1)) : V("", !0)
              ]),
              _: 2
            }, 1032, ["value", "class"]))), 128))
          ]),
          _: 1
        }, 8, ["aria-label"]),
        (t(!0), n(d, null, i(l.tabs, (e) => (t(), r(a(w), {
          key: e.value,
          value: e.value,
          class: m(["mt-5", a(f)])
        }, {
          default: o(() => [
            g(v.$slots, e.value)
          ]),
          _: 2
        }, 1032, ["value", "class"]))), 128))
      ]),
      _: 3
    }, 8, ["modelValue"]));
  }
});
export {
  L as default
};
