import { defineComponent as k, useModel as C, computed as f, ref as V, onMounted as A, openBlock as n, createBlock as s, unref as o, normalizeClass as l, withCtx as d, createElementBlock as v, Fragment as w, renderList as B, createVNode as i, createCommentVNode as r, createElementVNode as p, toDisplayString as b, renderSlot as L, mergeModels as M } from "vue";
import { ChevronRight as z, ChevronDown as N } from "@lucide/vue";
import { AccordionRoot as R, AccordionItem as $, AccordionHeader as D, AccordionTrigger as E, AccordionContent as S } from "reka-ui";
import { touchTarget as T, focusRing as g } from "../../../utils/classes.js";
const F = "overflow-hidden motion-safe:data-[state=open]:animate-accordion-open motion-safe:data-[state=closed]:animate-accordion-close", q = /* @__PURE__ */ k({
  __name: "Accordion",
  props: /* @__PURE__ */ M({
    items: {},
    type: { default: "single" },
    collapsible: { type: Boolean, default: !0 },
    variant: { default: "bordered" },
    headingLevel: { default: void 0 }
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(a) {
    const x = a, u = C(a, "modelValue"), t = f(() => x.variant === "inline"), h = f(
      () => t.value ? ["group inline-flex items-center gap-1 rounded-control text-body-sm text-ink-muted hover:text-ink data-[disabled]:pointer-events-none data-[disabled]:text-ink-disabled", T, g] : ["group flex min-h-touch w-full items-center gap-3 rounded-control py-3 text-left text-ui font-semibold text-ink hover:text-accent-strong data-[disabled]:pointer-events-none data-[disabled]:text-ink-disabled", g]
    ), c = V(!1);
    return A(() => c.value = !0), (y, m) => (n(), s(o(R), {
      modelValue: u.value,
      "onUpdate:modelValue": m[0] || (m[0] = (e) => u.value = e),
      type: a.type,
      collapsible: a.collapsible,
      "unmount-on-hide": !1,
      class: l(t.value ? "space-y-1" : "border-y border-line divide-y divide-line")
    }, {
      default: d(() => [
        (n(!0), v(w, null, B(a.items, (e) => (n(), s(o($), {
          key: e.value,
          value: e.value,
          disabled: e.disabled
        }, {
          default: d(() => [
            i(o(D), {
              as: a.headingLevel ? `h${a.headingLevel}` : "div",
              class: l(t.value ? "flex" : "")
            }, {
              default: d(() => [
                i(o(E), {
                  class: l(h.value),
                  "data-mounted": c.value || void 0
                }, {
                  default: d(() => [
                    t.value ? (n(), s(o(z), {
                      key: 0,
                      class: "size-3.5 shrink-0 group-data-[state=open]:rotate-90 motion-safe:transition-transform",
                      "aria-hidden": "true"
                    })) : r("", !0),
                    p("span", {
                      class: l(t.value ? "" : "min-w-0 flex-1")
                    }, b(e.label), 3),
                    e.meta ? (n(), v("span", {
                      key: 1,
                      class: l(["font-normal text-ink-muted", t.value ? "ml-1" : "shrink-0 text-body-sm"])
                    }, b(` ${e.meta}`), 3)) : r("", !0),
                    t.value ? r("", !0) : (n(), s(o(N), {
                      key: 2,
                      class: "size-4 shrink-0 text-ink-muted group-data-[state=open]:rotate-180 motion-safe:transition-transform",
                      "aria-hidden": "true"
                    }))
                  ]),
                  _: 2
                }, 1032, ["class", "data-mounted"])
              ]),
              _: 2
            }, 1032, ["as", "class"]),
            i(o(S), {
              class: l(F)
            }, {
              default: d(() => [
                p("div", {
                  class: l(t.value ? "pt-2 text-body-sm" : "pb-4 text-body")
                }, [
                  L(y.$slots, e.value)
                ], 2)
              ]),
              _: 2
            }, 1024)
          ]),
          _: 2
        }, 1032, ["value", "disabled"]))), 128))
      ]),
      _: 3
    }, 8, ["modelValue", "type", "collapsible", "class"]));
  }
});
export {
  q as default
};
