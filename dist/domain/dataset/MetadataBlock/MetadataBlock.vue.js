import { defineComponent as p, openBlock as o, createBlock as l, unref as t, withCtx as r, createElementBlock as s, Fragment as m, renderList as f, createVNode as a, normalizeClass as h, createElementVNode as i, toDisplayString as d, createCommentVNode as u, renderSlot as _ } from "vue";
import { Plus as k, Minus as b } from "@lucide/vue";
import { AccordionRoot as g, AccordionItem as y, AccordionHeader as x, AccordionTrigger as w, AccordionContent as v } from "reka-ui";
import { focusRing as A } from "../../../utils/classes.js";
const C = { class: "min-w-0" }, B = { class: "text-body-lg font-bold" }, z = {
  key: 0,
  class: "ml-1.5 text-body-sm text-ink-muted"
}, N = {
  key: 1,
  class: "ml-1.5 text-body-sm text-ink-muted group-data-[state=open]:hidden"
}, S = /* @__PURE__ */ p({
  __name: "MetadataBlock",
  props: {
    sections: {},
    defaultOpen: {}
  },
  setup(n) {
    return (c, V) => (o(), l(t(g), {
      type: "multiple",
      "default-value": n.defaultOpen ?? [],
      class: "border-b border-line"
    }, {
      default: r(() => [
        (o(!0), s(m, null, f(n.sections, (e) => (o(), l(t(y), {
          key: e.id,
          value: e.id,
          class: "group border-t border-line"
        }, {
          default: r(() => [
            a(t(x), { as: "h3" }, {
              default: r(() => [
                a(t(w), {
                  class: h(["flex min-h-touch w-full items-center justify-between gap-4 py-4 text-left", t(A)])
                }, {
                  default: r(() => [
                    i("span", C, [
                      i("span", B, d(e.title), 1),
                      e.count !== void 0 ? (o(), s("span", z, d(e.count), 1)) : u("", !0),
                      e.preview ? (o(), s("span", N, d(e.preview), 1)) : u("", !0)
                    ]),
                    a(t(k), {
                      class: "size-4 shrink-0 group-data-[state=open]:hidden",
                      "stroke-width": 2.5,
                      "aria-hidden": "true"
                    }),
                    a(t(b), {
                      class: "hidden size-4 shrink-0 group-data-[state=open]:block",
                      "stroke-width": 2.5,
                      "aria-hidden": "true"
                    })
                  ]),
                  _: 2
                }, 1032, ["class"])
              ]),
              _: 2
            }, 1024),
            a(t(v), { class: "pb-4" }, {
              default: r(() => [
                _(c.$slots, e.id)
              ]),
              _: 2
            }, 1024)
          ]),
          _: 2
        }, 1032, ["value"]))), 128))
      ]),
      _: 3
    }, 8, ["default-value"]));
  }
});
export {
  S as default
};
