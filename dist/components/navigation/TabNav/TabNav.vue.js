import { defineComponent as c, useTemplateRef as i, onMounted as u, openBlock as r, createElementBlock as n, createElementVNode as l, Fragment as f, renderList as d, normalizeClass as p, unref as m, createTextVNode as b, toDisplayString as s, createCommentVNode as h } from "vue";
import { focusRing as x } from "../../../utils/classes.js";
const k = ["aria-label"], _ = ["href", "aria-current"], g = {
  key: 0,
  class: "font-normal text-ink-muted"
}, V = /* @__PURE__ */ c({
  __name: "TabNav",
  props: {
    items: {},
    label: {}
  },
  setup(o) {
    const a = i("list");
    return u(() => {
      const t = a.value?.querySelector('[aria-current="page"]');
      t instanceof HTMLElement && typeof t.scrollIntoView == "function" && t.scrollIntoView({ inline: "nearest", block: "nearest" });
    }), (t, v) => (r(), n("nav", { "aria-label": o.label }, [
      l("ul", {
        ref_key: "list",
        ref: a,
        class: "flex gap-x-8 overflow-x-auto border-b border-line"
      }, [
        (r(!0), n(f, null, d(o.items, (e) => (r(), n("li", {
          key: e.href,
          class: "shrink-0"
        }, [
          l("a", {
            href: e.href,
            "aria-current": e.current ? "page" : void 0,
            class: p([
              "-mb-px inline-flex min-h-touch items-center gap-1.5 whitespace-nowrap border-b-2 py-2 text-ui font-semibold",
              e.current ? "border-accent text-ink" : "border-transparent text-ink-muted hover:text-ink",
              m(x)
            ])
          }, [
            b(s(e.label) + " ", 1),
            e.count !== void 0 ? (r(), n("span", g, s(e.count), 1)) : h("", !0)
          ], 10, _)
        ]))), 128))
      ], 512)
    ], 8, k));
  }
});
export {
  V as default
};
