import { defineComponent as g, computed as y, openBlock as s, createElementBlock as n, createElementVNode as r, Fragment as d, renderList as u, toDisplayString as o, createCommentVNode as l, createBlock as f, resolveDynamicComponent as h, mergeProps as v, unref as L, withCtx as C, normalizeClass as w, renderSlot as A, createVNode as N } from "vue";
import { focusRing as $ } from "../../../utils/classes.js";
import { useLinkComponent as j } from "../../../utils/link.js";
import z from "../../../components/data-display/Avatar/Avatar.vue.js";
import B from "../../../components/actions/SmartLink/SmartLink.vue.js";
const V = ["aria-label"], D = { class: "flex flex-col gap-5" }, E = ["aria-label"], S = {
  key: 0,
  class: "mb-1.5 px-2 text-eyebrow-md uppercase text-ink-muted"
}, T = { class: "flex flex-col gap-px" }, F = { class: "flex min-w-0 items-center gap-2.5" }, P = {
  key: 0,
  class: "inline-flex size-6 shrink-0 items-center justify-center rounded-control border-1.5 border-ink text-2xs font-bold leading-none",
  "aria-hidden": "true"
}, R = { class: "truncate" }, q = {
  key: 0,
  class: "shrink-0 text-body-sm text-ink-muted",
  "aria-hidden": "true"
}, G = {
  key: 1,
  class: "shrink-0 text-tag uppercase leading-4 tracking-[0.04em] text-ink-subtle"
}, H = ["aria-disabled", "aria-current"], I = { class: "truncate" }, J = { class: "shrink-0 text-tag uppercase leading-4 tracking-[0.04em] text-ink-subtle" }, K = {
  key: 0,
  class: "mt-auto flex flex-col gap-4 border-t border-line px-2 pt-3"
}, M = {
  key: 0,
  class: "flex items-center gap-3",
  "data-identity": ""
}, O = { class: "min-w-0" }, Q = { class: "truncate text-body-lg font-bold" }, U = {
  key: 0,
  class: "text-body-sm text-ink-muted"
}, te = /* @__PURE__ */ g({
  __name: "AccountNav",
  props: {
    groups: {},
    user: {},
    label: { default: "Account" },
    laterLabel: { default: "Later" },
    linkAs: {}
  },
  setup(a) {
    const b = a, k = j(), x = y(() => b.linkAs ?? k ?? "a");
    function m(e) {
      return (e.href !== void 0 || e.to !== void 0) && (!e.later || e.current);
    }
    function p(e) {
      return {
        ...e.to !== void 0 ? { to: e.to } : { href: e.href },
        "aria-current": e.current ? "page" : void 0
      };
    }
    function c(e) {
      return [
        "flex min-h-[35.5px] items-center justify-between gap-2 rounded-control px-2 pointer-coarse:min-h-touch",
        e.nested ? "pl-[22px] text-body" : "text-ui",
        e.current ? "bg-surface font-bold text-ink" : e.later ? "text-ink-disabled" : "text-ink hover:bg-surface"
      ];
    }
    return (e, _) => (s(), n("nav", {
      "aria-label": a.label,
      class: "flex min-h-full flex-col bg-surface-muted p-4"
    }, [
      r("div", D, [
        (s(!0), n(d, null, u(a.groups, (i) => (s(), n("section", {
          key: i.id,
          "aria-label": i.label
        }, [
          i.label ? (s(), n("h2", S, o(i.label), 1)) : l("", !0),
          r("ul", T, [
            (s(!0), n(d, null, u(i.items, (t) => (s(), n("li", {
              key: t.id
            }, [
              m(t) ? (s(), f(h(t.to !== void 0 ? x.value : B), v({
                key: 0,
                ref_for: !0
              }, p(t), {
                class: [c(t), L($)]
              }), {
                default: C(() => [
                  r("span", F, [
                    t.badge ? (s(), n("span", P, o(t.badge), 1)) : t.icon ? (s(), f(h(t.icon), {
                      key: 1,
                      class: "size-5 shrink-0",
                      "aria-hidden": "true"
                    })) : l("", !0),
                    r("span", R, o(t.label), 1)
                  ]),
                  t.external ? (s(), n("span", q, "↗")) : t.later ? (s(), n("span", G, o(a.laterLabel), 1)) : l("", !0)
                ]),
                _: 2
              }, 1040, ["class"])) : (s(), n("span", {
                key: 1,
                "aria-disabled": t.current ? void 0 : "true",
                "aria-current": t.current ? "page" : void 0,
                class: w(c(t))
              }, [
                r("span", I, o(t.label), 1),
                r("span", J, o(a.laterLabel), 1)
              ], 10, H))
            ]))), 128))
          ])
        ], 8, E))), 128))
      ]),
      e.$slots.footer || a.user ? (s(), n("div", K, [
        A(e.$slots, "footer"),
        a.user ? (s(), n("div", M, [
          N(z, {
            initials: a.user.initials
          }, null, 8, ["initials"]),
          r("div", O, [
            r("p", Q, o(a.user.name), 1),
            a.user.summary ? (s(), n("p", U, o(a.user.summary), 1)) : l("", !0)
          ])
        ])) : l("", !0)
      ])) : l("", !0)
    ], 8, V));
  }
});
export {
  te as default
};
