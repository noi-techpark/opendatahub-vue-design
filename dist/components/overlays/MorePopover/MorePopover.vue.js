import { defineComponent as i, openBlock as s, createBlock as d, unref as e, withCtx as o, createVNode as l, createElementVNode as a, normalizeClass as c, renderSlot as r, toDisplayString as u } from "vue";
import { PopoverRoot as f, PopoverTrigger as m, PopoverPortal as p, PopoverContent as g } from "reka-ui";
import { focusRing as b, touchTarget as h } from "../../../utils/classes.js";
const x = ["title"], v = { class: "sr-only" }, y = /* @__PURE__ */ i({
  __name: "MorePopover",
  props: {
    label: {},
    align: { default: "start" }
  },
  setup(t) {
    return (n, k) => (s(), d(e(f), null, {
      default: o(() => [
        l(e(m), { "as-child": "" }, {
          default: o(() => [
            a("button", {
              type: "button",
              title: t.label,
              class: c(["inline-flex shrink-0 items-center rounded-inner bg-surface-muted px-1 text-caption text-ink-muted hover:text-ink", e(b), e(h)])
            }, [
              r(n.$slots, "default"),
              a("span", v, u(t.label), 1)
            ], 10, x)
          ]),
          _: 3
        }),
        l(e(p), null, {
          default: o(() => [
            l(e(g), {
              align: t.align,
              "side-offset": 6,
              "collision-padding": 8,
              "aria-label": t.label,
              class: "z-50 w-64 max-w-[calc(100vw-1rem)] rounded-control border border-line-strong bg-surface p-3 text-body-sm font-normal text-ink shadow-lg"
            }, {
              default: o(() => [
                r(n.$slots, "content")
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
  y as default
};
