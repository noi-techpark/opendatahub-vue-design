import { defineComponent as U, useModel as D, computed as b, ref as v, watch as C, nextTick as j, openBlock as l, createBlock as d, unref as o, withCtx as i, createVNode as r, createCommentVNode as u, normalizeClass as B, createTextVNode as h, toDisplayString as x, createElementBlock as y, createElementVNode as g, resolveDynamicComponent as $, renderSlot as z, mergeModels as E } from "vue";
import { ChevronDown as P, ChevronLeft as L, ChevronRight as M, ChevronUp as X, X as q } from "@lucide/vue";
import { DialogRoot as A, DialogPortal as F, DialogOverlay as G, DialogContent as H, DialogTitle as N, DialogClose as J } from "reka-ui";
import { focusRing as Q, touchTarget as W } from "../../../utils/classes.js";
import T from "../../actions/IconButton/IconButton.vue.js";
const Y = {
  key: 1,
  class: "flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3"
}, Z = { class: "flex items-center gap-1" }, _ = { class: "min-h-0 flex-1 overflow-y-auto" }, ee = {
  key: 2,
  class: "shrink-0 border-t border-line p-4"
}, te = { class: "truncate" }, de = /* @__PURE__ */ U({
  __name: "Drawer",
  props: /* @__PURE__ */ E({
    title: {},
    side: { default: "right" },
    size: { default: "md" },
    closeLabel: { default: "Close" },
    headerless: { type: Boolean },
    modal: { type: Boolean, default: !0 },
    minimizable: { type: Boolean },
    minimizeLabel: { default: "Minimize" }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {},
    minimized: { type: Boolean, default: !1 },
    minimizedModifiers: {}
  }),
  emits: /* @__PURE__ */ E(["escapeKeyDown"], ["update:open", "update:minimized"]),
  setup(e, { emit: V }) {
    const n = e, I = V, s = D(e, "open"), m = D(e, "minimized"), f = b(() => !n.modal && m.value), k = v(), p = v(), w = v(), K = b(
      () => n.side === "bottom" ? P : n.side === "left" ? L : M
    ), R = b(
      () => n.side === "bottom" ? X : n.side === "left" ? M : L
    );
    C(f, async (t) => {
      await j(), t ? p.value?.focus() : w.value?.$el.focus();
    }), C(s, (t) => {
      t || (m.value = !1);
    });
    function O(t) {
      const a = k.value?.$el.contains(document.activeElement) ?? !1;
      if (!n.modal && (f.value || !a)) {
        t.preventDefault();
        return;
      }
      I("escapeKeyDown", t);
    }
    function S(t) {
      n.modal || t.preventDefault();
    }
    return (t, a) => (l(), d(o(A), {
      open: s.value,
      "onUpdate:open": a[2] || (a[2] = (c) => s.value = c),
      modal: e.modal
    }, {
      default: i(() => [
        r(o(F), null, {
          default: i(() => [
            e.modal ? (l(), d(o(G), {
              key: 0,
              class: "fixed inset-0 z-40 bg-ink/40"
            })) : u("", !0),
            r(o(H), {
              ref_key: "content",
              ref: k,
              "aria-describedby": void 0,
              class: B([
                "fixed z-50 flex-col bg-surface text-ink",
                f.value ? "hidden" : "flex",
                e.modal ? "" : "shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]",
                e.side === "bottom" ? [
                  "inset-x-0 bottom-0 rounded-t-control border-t border-line",
                  e.modal ? "max-h-[92dvh]" : "max-h-[60dvh]"
                ] : [
                  e.modal ? "inset-y-0" : "bottom-0 top-[var(--odh-header-height,65px)]",
                  e.size === "lg" ? "w-[min(100%,520px)]" : "w-[min(100%,360px)]",
                  e.side === "left" ? "left-0 border-r border-line" : "right-0 border-l border-line"
                ]
              ]),
              onEscapeKeyDown: O,
              onInteractOutside: S
            }, {
              default: i(() => [
                e.headerless ? (l(), d(o(N), {
                  key: 0,
                  class: "sr-only"
                }, {
                  default: i(() => [
                    h(x(e.title), 1)
                  ]),
                  _: 1
                })) : (l(), y("div", Y, [
                  r(o(N), { class: "text-title-sm" }, {
                    default: i(() => [
                      h(x(e.title), 1)
                    ]),
                    _: 1
                  }),
                  g("span", Z, [
                    e.minimizable && !e.modal ? (l(), d(T, {
                      key: 0,
                      ref_key: "minimizeButton",
                      ref: w,
                      label: e.minimizeLabel,
                      size: "md",
                      "data-drawer-minimize": "",
                      onClick: a[0] || (a[0] = (c) => m.value = !0)
                    }, {
                      default: i(() => [
                        (l(), d($(K.value), {
                          class: "size-5",
                          "aria-hidden": "true"
                        }))
                      ]),
                      _: 1
                    }, 8, ["label"])) : u("", !0),
                    r(o(J), { "as-child": "" }, {
                      default: i(() => [
                        r(T, {
                          label: e.closeLabel,
                          size: "md"
                        }, {
                          default: i(() => [
                            r(o(q), {
                              class: "size-5",
                              "aria-hidden": "true"
                            })
                          ]),
                          _: 1
                        }, 8, ["label"])
                      ]),
                      _: 1
                    })
                  ])
                ])),
                g("div", _, [
                  z(t.$slots, "default")
                ]),
                t.$slots.footer ? (l(), y("div", ee, [
                  z(t.$slots, "footer")
                ])) : u("", !0)
              ]),
              _: 3
            }, 8, ["class"]),
            s.value && f.value ? (l(), y("button", {
              key: 1,
              ref_key: "tab",
              ref: p,
              type: "button",
              "aria-expanded": "false",
              class: B([
                "fixed z-50 flex max-w-[min(calc(100%-2rem),320px)] items-center gap-2 border border-line bg-surface px-3 py-2 text-body-sm font-bold text-ink shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)] hover:bg-surface-muted",
                o(Q),
                o(W),
                e.side === "bottom" ? "bottom-0 left-1/2 -translate-x-1/2 rounded-t-control border-b-0" : e.side === "left" ? "bottom-6 left-0 rounded-r-control border-l-0" : "bottom-6 right-0 rounded-l-control border-r-0"
              ]),
              "data-drawer-tab": "",
              onClick: a[1] || (a[1] = (c) => m.value = !1)
            }, [
              (l(), d($(R.value), {
                class: "size-4 shrink-0",
                "aria-hidden": "true"
              })),
              g("span", te, [
                z(t.$slots, "tab", {}, () => [
                  h(x(e.title), 1)
                ])
              ])
            ], 2)) : u("", !0)
          ]),
          _: 3
        })
      ]),
      _: 3
    }, 8, ["open", "modal"]));
  }
});
export {
  de as default
};
