import { defineComponent as f, useTemplateRef as d, onMounted as p, openBlock as n, createElementBlock as o, createElementVNode as s, normalizeClass as c, unref as t, Fragment as m, renderList as h, createTextVNode as b, toDisplayString as i, createCommentVNode as _ } from "vue";
import { tabRule as k, scrollStrip as x, scrollStripFade as v, insetFocusRing as w } from "../../../utils/classes.js";
import { useScrollOverflow as g } from "../../../utils/useScrollOverflow.js";
const y = ["aria-label"], S = ["data-overflow"], V = ["href", "aria-current"], N = {
  key: 0,
  class: "font-normal text-ink-muted"
}, R = /* @__PURE__ */ f({
  __name: "TabNav",
  props: {
    items: {},
    label: {}
  },
  setup(l) {
    const a = d("list"), { overflow: u } = g(a);
    return p(() => {
      const r = a.value?.querySelector('[aria-current="page"]');
      r instanceof HTMLElement && typeof r.scrollIntoView == "function" && r.scrollIntoView({ inline: "nearest", block: "nearest" });
    }), (r, T) => (n(), o("nav", { "aria-label": l.label }, [
      s("ul", {
        ref_key: "list",
        ref: a,
        "data-overflow": t(u),
        class: c(["flex gap-x-8", t(k), t(x), t(v)])
      }, [
        (n(!0), o(m, null, h(l.items, (e) => (n(), o("li", {
          key: e.href,
          class: "shrink-0"
        }, [
          s("a", {
            href: e.href,
            "aria-current": e.current ? "page" : void 0,
            class: c([
              "inline-flex min-h-touch items-center gap-1.5 whitespace-nowrap border-b-2 py-2 text-ui font-semibold",
              e.current ? "border-accent text-ink" : "border-transparent text-ink-muted hover:text-ink",
              t(w)
            ])
          }, [
            b(i(e.label) + " ", 1),
            e.count !== void 0 ? (n(), o("span", N, i(e.count), 1)) : _("", !0)
          ], 10, V)
        ]))), 128))
      ], 10, S)
    ], 8, y));
  }
});
export {
  R as default
};
