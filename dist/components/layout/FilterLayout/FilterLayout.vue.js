import { defineComponent as y, ref as k, openBlock as i, createElementBlock as f, normalizeClass as d, unref as o, createElementVNode as u, renderSlot as c, createCommentVNode as m, createVNode as p, withCtx as a, createTextVNode as x, toDisplayString as b, createBlock as h } from "vue";
import { SlidersHorizontal as C } from "@lucide/vue";
import { useMediaQuery as L } from "../../../utils/useMediaQuery.js";
import v from "../../actions/Button/Button.vue.js";
import w from "../../overlays/Drawer/Drawer.vue.js";
const $ = ["aria-label"], g = { class: "flex flex-col gap-6" }, B = {
  key: 0,
  class: "shrink-0 px-4 pt-4 sm:px-6"
}, z = { class: "flex flex-col gap-6 p-4" }, E = /* @__PURE__ */ y({
  __name: "FilterLayout",
  props: {
    filterCount: { default: 0 },
    filtersLabel: { default: "Filters" },
    applyLabel: { default: "Show results" },
    closeLabel: { default: "Close" },
    compact: { type: Boolean },
    filtersHidden: { type: Boolean },
    fill: { type: Boolean }
  },
  setup(e) {
    const r = L("(min-width: 1024px)"), t = k(!1);
    return (s, l) => (i(), f("div", {
      class: d(["flex w-full", e.fill && "min-h-0 flex-1"])
    }, [
      o(r) && !e.filtersHidden ? (i(), f("aside", {
        key: 0,
        "aria-label": e.filtersLabel,
        class: d([
          "shrink-0 border-r border-line p-6",
          e.compact ? "w-[220px]" : "w-[300px]",
          e.fill && "relative overflow-y-auto"
        ])
      }, [
        u("div", g, [
          c(s.$slots, "filters")
        ])
      ], 10, $)) : m("", !0),
      u("div", {
        class: d(["min-w-0 flex-1", e.fill && "flex min-h-0 flex-col"])
      }, [
        o(r) ? m("", !0) : (i(), f("div", B, [
          p(v, {
            class: "pointer-coarse:min-h-touch",
            "aria-haspopup": "dialog",
            "aria-expanded": t.value,
            onClick: l[0] || (l[0] = (n) => t.value = !0)
          }, {
            leading: a(() => [
              p(o(C), {
                class: "size-4",
                "aria-hidden": "true"
              })
            ]),
            default: a(() => [
              x(" " + b(e.filterCount > 0 ? `${e.filtersLabel} (${e.filterCount})` : e.filtersLabel), 1)
            ]),
            _: 1
          }, 8, ["aria-expanded"])
        ])),
        c(s.$slots, "default")
      ], 2),
      o(r) ? m("", !0) : (i(), h(w, {
        key: 1,
        open: t.value,
        "onUpdate:open": l[2] || (l[2] = (n) => t.value = n),
        title: e.filtersLabel,
        "close-label": e.closeLabel,
        side: "left"
      }, {
        footer: a(() => [
          p(v, {
            variant: "primary",
            size: "lg",
            block: "",
            onClick: l[1] || (l[1] = (n) => t.value = !1)
          }, {
            default: a(() => [
              x(b(e.applyLabel), 1)
            ]),
            _: 1
          })
        ]),
        default: a(() => [
          u("div", z, [
            c(s.$slots, "filters")
          ])
        ]),
        _: 3
      }, 8, ["open", "title", "close-label"]))
    ], 2));
  }
});
export {
  E as default
};
