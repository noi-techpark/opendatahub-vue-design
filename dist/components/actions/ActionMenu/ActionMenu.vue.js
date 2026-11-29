import { defineComponent as g, openBlock as n, createBlock as l, unref as t, withCtx as r, createVNode as i, normalizeClass as u, resolveDynamicComponent as x, createElementBlock as s, Fragment as d, renderList as k, createCommentVNode as v, createTextVNode as f, toDisplayString as m } from "vue";
import { MoreVertical as _, MoreHorizontal as y } from "@lucide/vue";
import { DropdownMenuRoot as w, DropdownMenuTrigger as M, DropdownMenuPortal as D, DropdownMenuContent as C, DropdownMenuSeparator as z, DropdownMenuItem as S } from "reka-ui";
import { focusRing as V, touchTarget as B } from "../../../utils/classes.js";
import N from "../SmartLink/SmartLink.vue.js";
const F = /* @__PURE__ */ g({
  __name: "ActionMenu",
  props: {
    items: {},
    label: {},
    orientation: { default: "vertical" }
  },
  emits: ["select"],
  setup(a, { emit: p }) {
    const b = p;
    function c(o) {
      return o.href !== void 0 && !o.disabled;
    }
    function h(o) {
      return [
        "flex min-h-9 cursor-pointer select-none items-center rounded-inner px-3 outline-none pointer-coarse:min-h-touch data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface-muted",
        o.tone === "danger" ? "font-bold text-danger" : "text-ink"
      ];
    }
    return (o, T) => (n(), l(t(w), null, {
      default: r(() => [
        i(t(M), {
          "aria-label": a.label,
          title: a.label,
          class: u([
            "inline-flex size-8 items-center justify-center rounded-control text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink data-[state=open]:bg-surface-muted",
            t(V),
            t(B)
          ])
        }, {
          default: r(() => [
            (n(), l(x(a.orientation === "vertical" ? t(_) : t(y)), {
              class: "size-5",
              "aria-hidden": "true"
            }))
          ]),
          _: 1
        }, 8, ["aria-label", "title", "class"]),
        i(t(D), null, {
          default: r(() => [
            i(t(C), {
              align: "end",
              "side-offset": 4,
              class: "z-50 min-w-[200px] rounded-control border border-line-strong bg-surface p-1 text-body shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
            }, {
              default: r(() => [
                (n(!0), s(d, null, k(a.items, (e) => (n(), s(d, {
                  key: e.value
                }, [
                  e.separated ? (n(), l(t(z), {
                    key: 0,
                    class: "-mx-1 my-1 h-px bg-line"
                  })) : v("", !0),
                  i(t(S), {
                    disabled: e.disabled,
                    "as-child": c(e),
                    class: u(h(e)),
                    onSelect: (L) => b("select", e.value)
                  }, {
                    default: r(() => [
                      c(e) ? (n(), l(N, {
                        key: 0,
                        href: e.href
                      }, {
                        default: r(() => [
                          f(m(e.label), 1)
                        ]),
                        _: 2
                      }, 1032, ["href"])) : (n(), s(d, { key: 1 }, [
                        f(m(e.label), 1)
                      ], 64))
                    ]),
                    _: 2
                  }, 1032, ["disabled", "as-child", "class", "onSelect"])
                ], 64))), 128))
              ]),
              _: 1
            })
          ]),
          _: 1
        })
      ]),
      _: 1
    }));
  }
});
export {
  F as default
};
