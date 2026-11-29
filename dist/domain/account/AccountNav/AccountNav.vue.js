import { defineComponent as p, computed as _, openBlock as n, createElementBlock as s, createVNode as g, createElementVNode as a, toDisplayString as o, createCommentVNode as l, Fragment as d, renderList as u, createBlock as y, resolveDynamicComponent as v, mergeProps as L, unref as C, withCtx as w, normalizeClass as A, renderSlot as N } from "vue";
import { focusRing as $ } from "../../../utils/classes.js";
import { useLinkComponent as j } from "../../../utils/link.js";
import B from "../../../components/data-display/Avatar/Avatar.vue.js";
import V from "../../../components/actions/SmartLink/SmartLink.vue.js";
const z = ["aria-label"], D = {
  key: 0,
  class: "mb-5 mt-2 flex items-center gap-3 px-2"
}, E = { class: "min-w-0" }, S = { class: "truncate text-body-lg font-bold" }, T = {
  key: 0,
  class: "text-body-sm text-ink-muted"
}, F = { class: "flex flex-col gap-5" }, P = ["aria-label"], R = {
  key: 0,
  class: "mb-1.5 px-2 text-eyebrow-md uppercase text-ink-muted"
}, q = { class: "flex flex-col gap-px" }, G = { class: "flex min-w-0 items-center gap-2.5" }, H = {
  key: 0,
  class: "inline-flex size-6 shrink-0 items-center justify-center rounded-control border-1.5 border-ink text-2xs font-bold leading-none",
  "aria-hidden": "true"
}, I = { class: "truncate" }, J = {
  key: 0,
  class: "shrink-0 text-body-sm text-ink-muted",
  "aria-hidden": "true"
}, K = {
  key: 1,
  class: "shrink-0 text-tag uppercase leading-4 tracking-[0.04em] text-ink-subtle"
}, M = ["aria-disabled", "aria-current"], O = { class: "truncate" }, Q = { class: "shrink-0 text-tag uppercase leading-4 tracking-[0.04em] text-ink-subtle" }, U = {
  key: 1,
  class: "mt-auto border-t border-line px-2 pt-3"
}, te = /* @__PURE__ */ p({
  __name: "AccountNav",
  props: {
    groups: {},
    user: {},
    label: { default: "Account" },
    laterLabel: { default: "Later" },
    linkAs: {}
  },
  setup(r) {
    const f = r, b = j(), x = _(() => f.linkAs ?? b ?? "a");
    function h(e) {
      return (e.href !== void 0 || e.to !== void 0) && (!e.later || e.current);
    }
    function k(e) {
      return {
        ...e.to !== void 0 ? { to: e.to } : { href: e.href },
        "aria-current": e.current ? "page" : void 0,
        ...e.external ? { target: "_blank", rel: "noopener noreferrer" } : {}
      };
    }
    function c(e) {
      return [
        "flex min-h-[35.5px] items-center justify-between gap-2 rounded-control px-2 pointer-coarse:min-h-touch",
        e.nested ? "pl-[22px] text-body" : "text-ui",
        e.current ? "bg-surface font-bold text-ink" : e.later ? "text-ink-disabled" : "text-ink hover:bg-surface"
      ];
    }
    return (e, m) => (n(), s("nav", {
      "aria-label": r.label,
      class: "flex min-h-full flex-col bg-surface-muted p-4"
    }, [
      r.user ? (n(), s("div", D, [
        g(B, {
          initials: r.user.initials
        }, null, 8, ["initials"]),
        a("div", E, [
          a("p", S, o(r.user.name), 1),
          r.user.summary ? (n(), s("p", T, o(r.user.summary), 1)) : l("", !0)
        ])
      ])) : l("", !0),
      a("div", F, [
        (n(!0), s(d, null, u(r.groups, (i) => (n(), s("section", {
          key: i.id,
          "aria-label": i.label
        }, [
          i.label ? (n(), s("h2", R, o(i.label), 1)) : l("", !0),
          a("ul", q, [
            (n(!0), s(d, null, u(i.items, (t) => (n(), s("li", {
              key: t.id
            }, [
              h(t) ? (n(), y(v(t.to !== void 0 ? x.value : V), L({
                key: 0,
                ref_for: !0
              }, k(t), {
                class: [c(t), C($)]
              }), {
                default: w(() => [
                  a("span", G, [
                    t.badge ? (n(), s("span", H, o(t.badge), 1)) : l("", !0),
                    a("span", I, o(t.label), 1)
                  ]),
                  t.external ? (n(), s("span", J, "↗")) : t.later ? (n(), s("span", K, o(r.laterLabel), 1)) : l("", !0)
                ]),
                _: 2
              }, 1040, ["class"])) : (n(), s("span", {
                key: 1,
                "aria-disabled": t.current ? void 0 : "true",
                "aria-current": t.current ? "page" : void 0,
                class: A(c(t))
              }, [
                a("span", O, o(t.label), 1),
                a("span", Q, o(r.laterLabel), 1)
              ], 10, M))
            ]))), 128))
          ])
        ], 8, P))), 128))
      ]),
      e.$slots.footer ? (n(), s("div", U, [
        N(e.$slots, "footer")
      ])) : l("", !0)
    ], 8, z));
  }
});
export {
  te as default
};
