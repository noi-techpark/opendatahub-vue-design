import { defineComponent as v, ref as k, openBlock as o, createElementBlock as d, unref as i, normalizeClass as y, createElementVNode as f, renderSlot as u, createCommentVNode as c, createVNode as m, withCtx as a, createTextVNode as p, toDisplayString as b, createBlock as C } from "vue";
import { SlidersHorizontal as L } from "@lucide/vue";
import { useMediaQuery as h } from "../../../utils/useMediaQuery.js";
import x from "../../actions/Button/Button.vue.js";
import $ from "../../overlays/Drawer/Drawer.vue.js";
const w = { class: "flex w-full" }, g = ["aria-label"], B = { class: "flex flex-col gap-6" }, z = { class: "min-w-0 flex-1" }, N = {
  key: 0,
  class: "px-4 pt-4 sm:px-6"
}, S = { class: "flex flex-col gap-6 p-4" }, M = /* @__PURE__ */ v({
  __name: "FilterLayout",
  props: {
    filterCount: { default: 0 },
    filtersLabel: { default: "Filters" },
    applyLabel: { default: "Show results" },
    closeLabel: { default: "Close" },
    compact: { type: Boolean },
    filtersHidden: { type: Boolean }
  },
  setup(e) {
    const s = h("(min-width: 1024px)"), t = k(!1);
    return (r, l) => (o(), d("div", w, [
      i(s) && !e.filtersHidden ? (o(), d("aside", {
        key: 0,
        "aria-label": e.filtersLabel,
        class: y(["shrink-0 border-r border-line p-6", e.compact ? "w-[220px]" : "w-[300px]"])
      }, [
        f("div", B, [
          u(r.$slots, "filters")
        ])
      ], 10, g)) : c("", !0),
      f("div", z, [
        i(s) ? c("", !0) : (o(), d("div", N, [
          m(x, {
            class: "pointer-coarse:min-h-touch",
            "aria-haspopup": "dialog",
            "aria-expanded": t.value,
            onClick: l[0] || (l[0] = (n) => t.value = !0)
          }, {
            leading: a(() => [
              m(i(L), {
                class: "size-4",
                "aria-hidden": "true"
              })
            ]),
            default: a(() => [
              p(" " + b(e.filterCount > 0 ? `${e.filtersLabel} (${e.filterCount})` : e.filtersLabel), 1)
            ]),
            _: 1
          }, 8, ["aria-expanded"])
        ])),
        u(r.$slots, "default")
      ]),
      i(s) ? c("", !0) : (o(), C($, {
        key: 1,
        open: t.value,
        "onUpdate:open": l[2] || (l[2] = (n) => t.value = n),
        title: e.filtersLabel,
        "close-label": e.closeLabel,
        side: "left"
      }, {
        footer: a(() => [
          m(x, {
            variant: "primary",
            size: "lg",
            block: "",
            onClick: l[1] || (l[1] = (n) => t.value = !1)
          }, {
            default: a(() => [
              p(b(e.applyLabel), 1)
            ]),
            _: 1
          })
        ]),
        default: a(() => [
          f("div", S, [
            u(r.$slots, "filters")
          ])
        ]),
        _: 3
      }, 8, ["open", "title", "close-label"]))
    ]));
  }
});
export {
  M as default
};
