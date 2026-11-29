import { defineComponent as n, openBlock as t, createElementBlock as r, createElementVNode as l, Fragment as c, renderList as s, createVNode as i, normalizeClass as u, unref as a, withCtx as f, createTextVNode as d, toDisplayString as m } from "vue";
import { focusRing as b, touchTarget as h } from "../../../utils/classes.js";
import p from "../../actions/SmartLink/SmartLink.vue.js";
const x = ["aria-label"], _ = { class: "flex flex-col gap-0.5" }, C = /* @__PURE__ */ n({
  __name: "SectionNav",
  props: {
    items: {},
    label: {}
  },
  setup(o) {
    return (g, k) => (t(), r("nav", { "aria-label": o.label }, [
      l("ul", _, [
        (t(!0), r(c, null, s(o.items, (e) => (t(), r("li", {
          key: e.href
        }, [
          i(p, {
            href: e.href,
            "aria-current": e.current ? "location" : void 0,
            class: u([
              "block rounded-control px-3 py-1.5 text-body hover:bg-surface-muted",
              e.current ? "bg-surface-muted font-bold text-ink" : "font-semibold text-ink-muted hover:text-ink",
              a(b),
              a(h)
            ])
          }, {
            default: f(() => [
              d(m(e.label), 1)
            ]),
            _: 2
          }, 1032, ["href", "aria-current", "class"])
        ]))), 128))
      ])
    ], 8, x));
  }
});
export {
  C as default
};
