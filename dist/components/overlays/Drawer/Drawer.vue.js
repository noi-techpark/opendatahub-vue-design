import { defineComponent as p, useModel as g, openBlock as a, createBlock as d, unref as t, withCtx as l, createVNode as o, normalizeClass as h, createTextVNode as n, toDisplayString as f, createElementBlock as c, createElementVNode as x, renderSlot as m, createCommentVNode as y, mergeModels as k } from "vue";
import { X as v } from "@lucide/vue";
import { DialogRoot as D, DialogPortal as z, DialogOverlay as C, DialogContent as w, DialogTitle as u, DialogClose as B } from "reka-ui";
import N from "../../actions/IconButton/IconButton.vue.js";
const V = {
  key: 1,
  class: "flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3"
}, $ = { class: "min-h-0 flex-1 overflow-y-auto" }, M = {
  key: 2,
  class: "shrink-0 border-t border-line p-4"
}, _ = /* @__PURE__ */ p({
  __name: "Drawer",
  props: /* @__PURE__ */ k({
    title: {},
    side: { default: "right" },
    size: { default: "md" },
    closeLabel: { default: "Close" },
    headerless: { type: Boolean }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: ["update:open"],
  setup(e) {
    const s = g(e, "open");
    return (i, r) => (a(), d(t(D), {
      open: s.value,
      "onUpdate:open": r[0] || (r[0] = (b) => s.value = b)
    }, {
      default: l(() => [
        o(t(z), null, {
          default: l(() => [
            o(t(C), { class: "fixed inset-0 z-40 bg-ink/40" }),
            o(t(w), {
              "aria-describedby": void 0,
              class: h([
                "fixed z-50 flex flex-col bg-surface text-ink",
                e.side === "bottom" ? "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-control border-t border-line" : [
                  "inset-y-0",
                  e.size === "lg" ? "w-[min(100%,520px)]" : "w-[min(100%,360px)]",
                  e.side === "left" ? "left-0 border-r border-line" : "right-0 border-l border-line"
                ]
              ])
            }, {
              default: l(() => [
                e.headerless ? (a(), d(t(u), {
                  key: 0,
                  class: "sr-only"
                }, {
                  default: l(() => [
                    n(f(e.title), 1)
                  ]),
                  _: 1
                })) : (a(), c("div", V, [
                  o(t(u), { class: "text-title-sm" }, {
                    default: l(() => [
                      n(f(e.title), 1)
                    ]),
                    _: 1
                  }),
                  o(t(B), { "as-child": "" }, {
                    default: l(() => [
                      o(N, {
                        label: e.closeLabel,
                        size: "md"
                      }, {
                        default: l(() => [
                          o(t(v), {
                            class: "size-5",
                            "aria-hidden": "true"
                          })
                        ]),
                        _: 1
                      }, 8, ["label"])
                    ]),
                    _: 1
                  })
                ])),
                x("div", $, [
                  m(i.$slots, "default")
                ]),
                i.$slots.footer ? (a(), c("div", M, [
                  m(i.$slots, "footer")
                ])) : y("", !0)
              ]),
              _: 3
            }, 8, ["class"])
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 8, ["open"]));
  }
});
export {
  _ as default
};
