import { defineComponent as r, openBlock as n, createBlock as i, unref as e, withCtx as l, createVNode as o, createElementVNode as s, normalizeClass as d, renderSlot as c } from "vue";
import { CircleHelp as u } from "@lucide/vue";
import { PopoverRoot as f, PopoverTrigger as m, PopoverPortal as b, PopoverContent as p } from "reka-ui";
import { focusRing as g, touchTarget as h } from "../../../utils/classes.js";
const x = ["aria-label", "title"], _ = /* @__PURE__ */ r({
  __name: "HelpPopover",
  props: {
    label: {},
    align: { default: "start" }
  },
  setup(t) {
    return (a, v) => (n(), i(e(f), null, {
      default: l(() => [
        o(e(m), { "as-child": "" }, {
          default: l(() => [
            s("button", {
              type: "button",
              "aria-label": t.label,
              title: t.label,
              class: d(["inline-flex size-6 items-center justify-center rounded-full text-ink-muted hover:text-ink", e(g), e(h)])
            }, [
              o(e(u), {
                class: "size-4",
                "aria-hidden": "true"
              })
            ], 10, x)
          ]),
          _: 1
        }),
        o(e(b), null, {
          default: l(() => [
            o(e(p), {
              align: t.align,
              "side-offset": 8,
              "collision-padding": 8,
              "aria-label": t.label,
              class: "z-50 w-64 max-w-[calc(100vw-1rem)] rounded-control border border-line-strong bg-surface p-3 text-body-sm font-normal text-ink shadow-lg"
            }, {
              default: l(() => [
                c(a.$slots, "default")
              ]),
              _: 3
            }, 8, ["align", "aria-label"])
          ]),
          _: 3
        })
      ]),
      _: 3
    }));
  }
});
export {
  _ as default
};
