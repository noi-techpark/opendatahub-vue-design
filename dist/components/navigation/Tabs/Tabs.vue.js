import { defineComponent as b, useModel as k, useTemplateRef as x, openBlock as l, createBlock as r, unref as t, withCtx as o, createVNode as g, normalizeClass as s, createElementBlock as n, Fragment as c, renderList as m, createTextVNode as V, toDisplayString as f, createCommentVNode as T, renderSlot as w, mergeModels as y } from "vue";
import { TabsRoot as h, TabsList as C, TabsTrigger as R, TabsContent as S } from "reka-ui";
import { tabRule as _, scrollStrip as B, scrollStripFade as F, insetFocusRing as M, focusRing as N } from "../../../utils/classes.js";
import { useScrollOverflow as L } from "../../../utils/useScrollOverflow.js";
const z = {
  key: 0,
  class: "font-normal text-ink-muted"
}, $ = /* @__PURE__ */ b({
  __name: "Tabs",
  props: /* @__PURE__ */ y({
    tabs: {},
    label: {}
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(a) {
    const u = k(a, "modelValue"), i = x("list"), { overflow: v } = L(i);
    return (p, d) => (l(), r(t(h), {
      modelValue: u.value,
      "onUpdate:modelValue": d[0] || (d[0] = (e) => u.value = e),
      class: "min-w-0"
    }, {
      default: o(() => [
        g(t(C), {
          ref_key: "list",
          ref: i,
          "aria-label": a.label,
          "data-overflow": t(v),
          class: s(["flex gap-x-8", t(_), t(B), t(F)])
        }, {
          default: o(() => [
            (l(!0), n(c, null, m(a.tabs, (e) => (l(), r(t(R), {
              key: e.value,
              value: e.value,
              class: s([
                "inline-flex min-h-touch shrink-0 items-center gap-1.5 border-b-2 border-transparent py-2 text-ui text-ink-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-ink",
                t(M)
              ])
            }, {
              default: o(() => [
                V(f(e.label) + " ", 1),
                e.count !== void 0 ? (l(), n("span", z, f(e.count), 1)) : T("", !0)
              ]),
              _: 2
            }, 1032, ["value", "class"]))), 128))
          ]),
          _: 1
        }, 8, ["aria-label", "data-overflow", "class"]),
        (l(!0), n(c, null, m(a.tabs, (e) => (l(), r(t(S), {
          key: e.value,
          value: e.value,
          class: s(["mt-5", t(N)])
        }, {
          default: o(() => [
            w(p.$slots, e.value)
          ]),
          _: 2
        }, 1032, ["value", "class"]))), 128))
      ]),
      _: 3
    }, 8, ["modelValue"]));
  }
});
export {
  $ as default
};
