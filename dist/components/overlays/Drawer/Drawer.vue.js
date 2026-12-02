import { defineComponent as q, useModel as D, computed as f, ref as h, watch as C, nextTick as A, openBlock as a, createBlock as r, unref as n, withCtx as i, createVNode as d, createCommentVNode as u, normalizeClass as B, createTextVNode as v, toDisplayString as x, createElementBlock as y, createElementVNode as g, resolveDynamicComponent as $, renderSlot as p, mergeModels as T } from "vue";
import { ChevronDown as F, ChevronLeft as P, ChevronRight as E, ChevronUp as G, X as H } from "@lucide/vue";
import { DialogRoot as J, DialogPortal as Q, DialogOverlay as W, DialogContent as Y, DialogTitle as L, DialogClose as Z } from "reka-ui";
import { focusRing as _ } from "../../../utils/classes.js";
import M from "../../actions/IconButton/IconButton.vue.js";
const ee = {
  key: 1,
  class: "flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3"
}, te = { class: "flex items-center gap-1" }, oe = { class: "min-h-0 flex-1 overflow-y-auto" }, ae = {
  key: 2,
  class: "shrink-0 border-t border-line p-4"
}, ne = { class: "truncate" }, ce = /* @__PURE__ */ q({
  __name: "Drawer",
  props: /* @__PURE__ */ T({
    title: {},
    side: { default: "right" },
    size: { default: "md" },
    closeLabel: { default: "Close" },
    headerless: { type: Boolean },
    modal: { type: Boolean, default: !0 },
    minimizable: { type: Boolean },
    minimizeLabel: { default: "Minimize" },
    tabPosition: {},
    tabTone: { default: "neutral" }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {},
    minimized: { type: Boolean, default: !1 },
    minimizedModifiers: {}
  }),
  emits: /* @__PURE__ */ T(["escapeKeyDown"], ["update:open", "update:minimized"]),
  setup(e, { emit: N }) {
    const V = {
      start: "top-[calc(var(--odh-header-height,65px)+1rem)]",
      center: "top-1/2 -translate-y-1/2",
      end: "bottom-6"
    }, I = {
      start: "left-4",
      center: "left-1/2 -translate-x-1/2",
      end: "right-4"
    }, K = {
      neutral: "border-line bg-surface text-ink hover:bg-surface-muted",
      accent: "border-accent bg-accent text-accent-on hover:border-accent-strong hover:bg-accent-strong"
    }, o = e, R = N, s = D(e, "open"), c = D(e, "minimized"), m = f(() => !o.modal && c.value), O = f(
      () => o.side === "bottom" ? ["bottom-0 rounded-t-control border-b-0", I[o.tabPosition ?? "center"]] : [
        V[o.tabPosition ?? "end"],
        o.side === "left" ? "left-0 rounded-r-control border-l-0" : "right-0 rounded-l-control border-r-0"
      ]
    ), z = h(), k = h(), w = h(), S = f(
      () => o.side === "bottom" ? F : o.side === "left" ? P : E
    ), U = f(
      () => o.side === "bottom" ? G : o.side === "left" ? E : P
    );
    C(m, async (t) => {
      await A(), t ? k.value?.focus() : w.value?.$el.focus();
    }), C(s, (t) => {
      t || (c.value = !1);
    });
    function j(t) {
      const l = z.value?.$el.contains(document.activeElement) ?? !1;
      if (!o.modal && (m.value || !l)) {
        t.preventDefault();
        return;
      }
      R("escapeKeyDown", t);
    }
    function X(t) {
      o.modal || t.preventDefault();
    }
    return (t, l) => (a(), r(n(J), {
      open: s.value,
      "onUpdate:open": l[2] || (l[2] = (b) => s.value = b),
      modal: e.modal
    }, {
      default: i(() => [
        d(n(Q), null, {
          default: i(() => [
            e.modal ? (a(), r(n(W), {
              key: 0,
              class: "fixed inset-0 z-40 bg-ink/40"
            })) : u("", !0),
            d(n(Y), {
              ref_key: "content",
              ref: z,
              "aria-describedby": void 0,
              class: B([
                "fixed z-50 flex-col bg-surface text-ink",
                m.value ? "hidden" : "flex",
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
              onEscapeKeyDown: j,
              onInteractOutside: X
            }, {
              default: i(() => [
                e.headerless ? (a(), r(n(L), {
                  key: 0,
                  class: "sr-only"
                }, {
                  default: i(() => [
                    v(x(e.title), 1)
                  ]),
                  _: 1
                })) : (a(), y("div", ee, [
                  d(n(L), { class: "text-title-sm" }, {
                    default: i(() => [
                      v(x(e.title), 1)
                    ]),
                    _: 1
                  }),
                  g("span", te, [
                    e.minimizable && !e.modal ? (a(), r(M, {
                      key: 0,
                      ref_key: "minimizeButton",
                      ref: w,
                      label: e.minimizeLabel,
                      size: "md",
                      "data-drawer-minimize": "",
                      onClick: l[0] || (l[0] = (b) => c.value = !0)
                    }, {
                      default: i(() => [
                        (a(), r($(S.value), {
                          class: "size-5",
                          "aria-hidden": "true"
                        }))
                      ]),
                      _: 1
                    }, 8, ["label"])) : u("", !0),
                    d(n(Z), { "as-child": "" }, {
                      default: i(() => [
                        d(M, {
                          label: e.closeLabel,
                          size: "md"
                        }, {
                          default: i(() => [
                            d(n(H), {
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
                g("div", oe, [
                  p(t.$slots, "default")
                ]),
                t.$slots.footer ? (a(), y("div", ae, [
                  p(t.$slots, "footer")
                ])) : u("", !0)
              ]),
              _: 3
            }, 8, ["class"]),
            s.value && m.value ? (a(), y("button", {
              key: 1,
              ref_key: "tab",
              ref: k,
              type: "button",
              "aria-expanded": "false",
              class: B([
                "fixed z-50 flex min-h-touch max-w-[min(calc(100%-2rem),320px)] items-center gap-2 border px-3 py-2 text-body-sm font-bold shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]",
                n(_),
                K[e.tabTone],
                O.value
              ]),
              "data-drawer-tab": "",
              onClick: l[1] || (l[1] = (b) => c.value = !1)
            }, [
              (a(), r($(U.value), {
                class: "size-4 shrink-0",
                "aria-hidden": "true"
              })),
              g("span", ne, [
                p(t.$slots, "tab", {}, () => [
                  v(x(e.title), 1)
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
  ce as default
};
