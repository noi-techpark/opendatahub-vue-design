import { defineComponent as u, useTemplateRef as f, onMounted as d, openBlock as n, createElementBlock as o, createElementVNode as m, normalizeClass as s, unref as t, Fragment as p, renderList as h, createVNode as _, withCtx as b, createTextVNode as x, toDisplayString as c, createCommentVNode as k } from "vue";
import { tabRule as v, scrollStrip as w, scrollStripFade as g, insetFocusRing as y } from "../../../utils/classes.js";
import { useScrollOverflow as V } from "../../../utils/useScrollOverflow.js";
import N from "../../actions/SmartLink/SmartLink.vue.js";
const S = ["aria-label"], C = ["data-overflow"], T = {
  key: 0,
  class: "font-normal text-ink-muted"
}, L = /* @__PURE__ */ u({
  __name: "TabNav",
  props: {
    items: {},
    label: {}
  },
  setup(l) {
    const a = f("list"), { overflow: i } = V(a);
    return d(() => {
      const r = a.value?.querySelector('[aria-current="page"]');
      r instanceof HTMLElement && typeof r.scrollIntoView == "function" && r.scrollIntoView({ inline: "nearest", block: "nearest" });
    }), (r, E) => (n(), o("nav", { "aria-label": l.label }, [
      m("ul", {
        ref_key: "list",
        ref: a,
        "data-overflow": t(i),
        class: s(["flex gap-x-8", t(v), t(w), t(g)])
      }, [
        (n(!0), o(p, null, h(l.items, (e) => (n(), o("li", {
          key: e.href,
          class: "shrink-0"
        }, [
          _(N, {
            href: e.href,
            "aria-current": e.current ? "page" : void 0,
            class: s([
              "inline-flex min-h-touch items-center gap-1.5 whitespace-nowrap border-b-2 py-2 text-ui font-semibold",
              e.current ? "border-accent text-ink" : "border-transparent text-ink-muted hover:text-ink",
              t(y)
            ])
          }, {
            default: b(() => [
              x(c(e.label) + " ", 1),
              e.count !== void 0 ? (n(), o("span", T, c(e.count), 1)) : k("", !0)
            ]),
            _: 2
          }, 1032, ["href", "aria-current", "class"])
        ]))), 128))
      ], 10, C)
    ], 8, S));
  }
});
export {
  L as default
};
