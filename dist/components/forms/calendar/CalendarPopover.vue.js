import { defineComponent as h, useModel as y, ref as w, useId as C, watch as $, nextTick as P, openBlock as f, createElementBlock as p, Fragment as B, createVNode as n, unref as o, withCtx as s, createElementVNode as r, mergeProps as L, toDisplayString as m, createTextVNode as M, createCommentVNode as b, normalizeClass as A, withModifiers as D, renderSlot as c, createBlock as F, createSlots as N, mergeModels as V } from "vue";
import { CalendarDays as z } from "@lucide/vue";
import { PopoverRoot as I, PopoverAnchor as S, PopoverPortal as j, PopoverContent as E } from "reka-ui";
import { focusRing as O } from "../../../utils/classes.js";
import { useMediaQuery as R } from "../../../utils/useMediaQuery.js";
import T from "../../overlays/Drawer/Drawer.vue.js";
const U = ["aria-expanded", "aria-controls", "disabled"], q = { class: "sr-only" }, Q = {
  key: 0,
  class: "shrink-0 font-bold"
}, G = {
  key: 0,
  class: "flex justify-end gap-2 border-t border-line p-3"
}, H = { class: "flex justify-end gap-2" }, _ = /* @__PURE__ */ h({
  inheritAttrs: !1,
  __name: "CalendarPopover",
  props: /* @__PURE__ */ V({
    label: {},
    text: {},
    emphasis: {},
    empty: { type: Boolean },
    dialogLabel: {},
    closeLabel: {},
    disabled: { type: Boolean }
  }, {
    open: { type: Boolean, required: !0 },
    openModifiers: {}
  }),
  emits: ["update:open"],
  setup(t, { expose: x }) {
    const l = y(t, "open"), i = R("(max-width: 639px)"), d = w(), v = C();
    function k(e) {
      d.value?.contains(e.target) && e.preventDefault();
    }
    function g(e) {
      e?.preventDefault(), d.value?.focus();
    }
    return $(l, (e) => {
      !e && i.value && P(() => g());
    }), x({ focus: () => d.value?.focus() }), (e, a) => (f(), p(B, null, [
      n(o(I), {
        open: l.value && !o(i),
        "onUpdate:open": a[2] || (a[2] = (u) => l.value = u)
      }, {
        default: s(() => [
          n(o(S), { "as-child": "" }, {
            default: s(() => [
              r("button", L(e.$attrs, {
                ref_key: "trigger",
                ref: d,
                type: "button",
                "aria-haspopup": "dialog",
                "aria-expanded": l.value,
                "aria-controls": l.value && !o(i) ? o(v) : void 0,
                disabled: t.disabled,
                class: [
                  "inline-flex h-10 min-w-0 max-w-full items-center gap-2 rounded-control border border-line bg-surface px-3 text-left text-body text-ink pointer-coarse:min-h-touch",
                  "hover:bg-surface-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle",
                  o(O)
                ],
                "data-picker-trigger": "",
                onClick: a[0] || (a[0] = (u) => l.value = !l.value)
              }), [
                n(o(z), {
                  class: "size-4 shrink-0 text-ink-muted",
                  "aria-hidden": "true"
                }),
                r("span", q, m(t.label) + ": ", 1),
                t.emphasis ? (f(), p("span", Q, [
                  M(m(t.emphasis), 1),
                  a[4] || (a[4] = r("span", { class: "sr-only" }, ", ", -1))
                ])) : b("", !0),
                r("span", {
                  class: A(["truncate", t.empty ? "text-ink-subtle" : t.emphasis ? "text-ink-muted" : ""])
                }, m(t.text), 3)
              ], 16, U)
            ]),
            _: 1
          }),
          n(o(j), null, {
            default: s(() => [
              n(o(E), {
                id: o(v),
                role: "dialog",
                "aria-label": t.dialogLabel,
                align: "start",
                "side-offset": 6,
                "collision-padding": 8,
                class: "z-50 flex max-h-[var(--reka-popover-content-available-height)] max-w-[calc(100vw-1rem)] flex-col overflow-y-auto rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]",
                onOpenAutoFocus: a[1] || (a[1] = D(() => {
                }, ["prevent"])),
                onCloseAutoFocus: g,
                onInteractOutside: k
              }, {
                default: s(() => [
                  c(e.$slots, "default"),
                  e.$slots.actions ? (f(), p("div", G, [
                    c(e.$slots, "actions")
                  ])) : b("", !0)
                ]),
                _: 3
              }, 8, ["id", "aria-label"])
            ]),
            _: 3
          })
        ]),
        _: 3
      }, 8, ["open"]),
      o(i) ? (f(), F(T, {
        key: 0,
        open: l.value,
        "onUpdate:open": a[3] || (a[3] = (u) => l.value = u),
        side: "bottom",
        title: t.dialogLabel,
        "close-label": t.closeLabel
      }, N({
        default: s(() => [
          c(e.$slots, "default")
        ]),
        _: 2
      }, [
        e.$slots.actions ? {
          name: "footer",
          fn: s(() => [
            r("div", H, [
              c(e.$slots, "actions")
            ])
          ]),
          key: "0"
        } : void 0
      ]), 1032, ["open", "title", "close-label"])) : b("", !0)
    ], 64));
  }
});
export {
  _ as default
};
