import { defineComponent as u, openBlock as t, createElementBlock as r, createBlock as c, normalizeClass as n, unref as i, withCtx as s, createVNode as b, createCommentVNode as o, createElementVNode as k, Fragment as h, renderList as x, createTextVNode as g, toDisplayString as f } from "vue";
import { ArrowLeft as y } from "@lucide/vue";
import { focusRing as d, touchTarget as z } from "../../../utils/classes.js";
import m from "../../actions/SmartLink/SmartLink.vue.js";
const B = ["aria-label"], v = ["aria-current"], w = {
  key: 2,
  "aria-hidden": "true"
}, E = /* @__PURE__ */ u({
  __name: "Breadcrumb",
  props: {
    items: {},
    backHref: {},
    backLabel: { default: "Back" },
    size: { default: "md" },
    label: { default: "Breadcrumb" }
  },
  setup(e) {
    return (L, C) => (t(), r("nav", {
      "aria-label": e.label,
      class: "flex items-center gap-3"
    }, [
      e.backHref ? (t(), c(m, {
        key: 0,
        href: e.backHref,
        "aria-label": e.backLabel,
        title: e.backLabel,
        class: n([
          "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-ink text-ink transition-colors hover:bg-surface-muted",
          i(d),
          i(z)
        ])
      }, {
        default: s(() => [
          b(i(y), {
            class: "size-3.5",
            "aria-hidden": "true"
          })
        ]),
        _: 1
      }, 8, ["href", "aria-label", "title", "class"])) : o("", !0),
      k("ol", {
        class: n(["flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-ink-muted", e.size === "sm" ? "text-caption" : "text-body"])
      }, [
        (t(!0), r(h, null, x(e.items, (a, l) => (t(), r("li", {
          key: `${l}-${a.label}`,
          class: "flex min-w-0 items-center gap-1.5"
        }, [
          a.href && l < e.items.length - 1 ? (t(), c(m, {
            key: 0,
            href: a.href,
            class: n(["rounded-inner hover:text-ink hover:underline", i(d)])
          }, {
            default: s(() => [
              g(f(a.label), 1)
            ]),
            _: 2
          }, 1032, ["href", "class"])) : (t(), r("span", {
            key: 1,
            "aria-current": l === e.items.length - 1 ? "page" : void 0,
            class: n(e.size === "md" ? "font-bold text-ink" : "text-ink")
          }, f(a.label), 11, v)),
          l < e.items.length - 1 ? (t(), r("span", w, "/")) : o("", !0)
        ]))), 128))
      ], 2)
    ], 8, B));
  }
});
export {
  E as default
};
