import { defineComponent as m, openBlock as e, createElementBlock as t, createElementVNode as o, normalizeClass as i, unref as s, toDisplayString as n, createCommentVNode as c, Fragment as d, renderList as f, createVNode as u, withCtx as g, createTextVNode as h } from "vue";
import _ from "../../../assets/odh-logo.svg.js";
import { container as b, focusRing as p } from "../../../utils/classes.js";
import x from "../../actions/SmartLink/SmartLink.vue.js";
const y = ["aria-label"], v = { class: "md:col-span-3 lg:col-span-1" }, k = ["src", "alt"], C = {
  key: 0,
  class: "mt-3 text-body text-ink-muted"
}, N = ["aria-label"], V = { class: "text-body font-bold" }, F = { class: "mt-3.5 flex flex-col gap-1" }, S = {
  key: 0,
  class: "ml-1",
  "aria-hidden": "true"
}, H = /* @__PURE__ */ m({
  __name: "SiteFooter",
  props: {
    groups: {},
    tagline: {},
    logoAlt: { default: "Open Data Hub" },
    label: { default: "Footer" }
  },
  setup(a) {
    return (w, A) => (e(), t("footer", {
      "aria-label": a.label,
      class: "border-t border-line bg-surface"
    }, [
      o("div", {
        class: i([s(b), "grid gap-10 py-10 md:grid-cols-3 lg:grid-cols-[1.39fr_1fr_1fr_1fr] lg:gap-6 lg:py-12"])
      }, [
        o("div", v, [
          o("img", {
            src: s(_),
            alt: a.logoAlt,
            class: "h-[42px] w-auto"
          }, null, 8, k),
          a.tagline ? (e(), t("p", C, n(a.tagline), 1)) : c("", !0)
        ]),
        (e(!0), t(d, null, f(a.groups, (r) => (e(), t("nav", {
          key: r.title,
          "aria-label": r.title
        }, [
          o("h2", V, n(r.title), 1),
          o("ul", F, [
            (e(!0), t(d, null, f(r.links, (l) => (e(), t("li", {
              key: l.label
            }, [
              u(x, {
                href: l.href,
                target: l.external ? "_blank" : void 0,
                class: i([
                  "inline-flex min-h-6 items-center text-body pointer-coarse:min-h-touch",
                  l.emphasis ? "font-bold underline underline-offset-2" : "hover:underline",
                  s(p)
                ])
              }, {
                default: g(() => [
                  h(n(l.label), 1),
                  l.external ? (e(), t("span", S, "↗")) : c("", !0)
                ]),
                _: 2
              }, 1032, ["href", "target", "class"])
            ]))), 128))
          ])
        ], 8, N))), 128))
      ], 2)
    ], 8, y));
  }
});
export {
  H as default
};
