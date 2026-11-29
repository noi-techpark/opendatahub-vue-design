import { defineComponent as h, useModel as k, openBlock as a, createBlock as m, unref as t, withCtx as l, createVNode as s, mergeProps as y, createElementVNode as i, createElementBlock as f, renderSlot as n, createCommentVNode as d, normalizeClass as b, createTextVNode as p, toDisplayString as u, mergeModels as v } from "vue";
import { X as z } from "@lucide/vue";
import { DialogRoot as D, DialogPortal as w, DialogOverlay as C, DialogContent as $, DialogTitle as B, DialogDescription as M, DialogClose as N } from "reka-ui";
import S from "../../actions/IconButton/IconButton.vue.js";
const V = { class: "flex shrink-0 items-start gap-3 px-5 pt-5 sm:px-7 sm:pt-7" }, _ = {
  key: 0,
  class: "mt-0.5 flex shrink-0 items-center [&>svg]:size-6",
  "aria-hidden": "true"
}, E = { class: "min-w-0 flex-1" }, L = { class: "min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-7" }, P = {
  key: 0,
  class: "flex shrink-0 flex-wrap items-center justify-end gap-3 px-5 pb-5 sm:px-7 sm:pb-7"
}, U = /* @__PURE__ */ h({
  __name: "Modal",
  props: /* @__PURE__ */ v({
    title: {},
    description: {},
    size: { default: "md" },
    titleSize: { default: "md" },
    closeLabel: { default: "Close" }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: ["update:open"],
  setup(e) {
    const r = k(e, "open"), x = {
      sm: "max-w-[400px]",
      md: "max-w-[520px]",
      lg: "max-w-[560px]"
    };
    return (o, c) => (a(), m(t(D), {
      open: r.value,
      "onUpdate:open": c[0] || (c[0] = (g) => r.value = g)
    }, {
      default: l(() => [
        s(t(w), null, {
          default: l(() => [
            s(t(C), { class: "fixed inset-0 z-40 bg-ink/55" }),
            s(t($), y(e.description ? {} : { "aria-describedby": void 0 }, {
              class: [
                "fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-control bg-surface text-ink",
                x[e.size]
              ]
            }), {
              default: l(() => [
                i("div", V, [
                  o.$slots.icon ? (a(), f("span", _, [
                    n(o.$slots, "icon")
                  ])) : d("", !0),
                  i("div", E, [
                    s(t(B), {
                      class: b(e.titleSize === "lg" ? "text-title-xl" : "text-title-md")
                    }, {
                      default: l(() => [
                        p(u(e.title), 1)
                      ]),
                      _: 1
                    }, 8, ["class"]),
                    e.description ? (a(), m(t(M), {
                      key: 0,
                      class: "mt-1 text-body text-ink-muted"
                    }, {
                      default: l(() => [
                        p(u(e.description), 1)
                      ]),
                      _: 1
                    })) : d("", !0)
                  ]),
                  s(t(N), { "as-child": "" }, {
                    default: l(() => [
                      s(S, {
                        label: e.closeLabel,
                        size: "md",
                        class: "-mr-2 -mt-1"
                      }, {
                        default: l(() => [
                          s(t(z), {
                            class: "size-5",
                            "aria-hidden": "true"
                          })
                        ]),
                        _: 1
                      }, 8, ["label"])
                    ]),
                    _: 1
                  })
                ]),
                i("div", L, [
                  n(o.$slots, "default")
                ]),
                o.$slots.footer ? (a(), f("div", P, [
                  n(o.$slots, "footer")
                ])) : d("", !0)
              ]),
              _: 3
            }, 16, ["class"])
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 8, ["open"]));
  }
});
export {
  U as default
};
