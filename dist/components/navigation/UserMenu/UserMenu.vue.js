import { defineComponent as p, computed as v, openBlock as l, createBlock as k, withCtx as r, createTextVNode as m, toDisplayString as n, createElementBlock as u, createVNode as f, createElementVNode as d, Fragment as L, renderList as I, createCommentVNode as x } from "vue";
import C from "../../actions/ActionMenu/ActionMenu.vue.js";
import b from "../../actions/Button/Button.vue.js";
import S from "../../data-display/Avatar/Avatar.vue.js";
const w = {
  key: 1,
  class: "flex items-center gap-2"
}, H = {
  class: "text-ui",
  "data-testid": "user-name"
}, N = ["aria-label"], U = {
  class: "mt-2 text-ui font-bold",
  "data-testid": "user-name"
}, V = { class: "mt-2 text-eyebrow uppercase text-ink-muted" }, B = { class: "flex flex-col gap-1" }, T = "tool:", F = /* @__PURE__ */ p({
  __name: "UserMenu",
  props: {
    placement: {},
    user: {},
    tools: { default: () => [] },
    accountHref: {},
    signInLabel: { default: "Sign in" },
    signOutLabel: { default: "Sign out" },
    accountLabel: { default: "Account" },
    menuLabel: { default: "User menu" },
    toolsLabel: { default: "Tools" },
    signedInLabel: {}
  },
  emits: ["signIn", "signOut"],
  setup(e, { emit: y }) {
    const i = e, g = y;
    function h(t) {
      try {
        const { protocol: a } = new URL(t);
        return a === "http:" || a === "https:";
      } catch {
        return !1;
      }
    }
    const o = v(() => i.tools.filter((t) => h(t.url))), c = v(() => i.accountHref && h(i.accountHref) ? i.accountHref : void 0), O = v(() => [
      ...o.value.map((t) => ({
        value: `${T}${t.id}`,
        label: t.label,
        href: t.url
      })),
      ...c.value ? [
        {
          value: "account",
          label: i.accountLabel,
          href: c.value,
          separated: o.value.length > 0
        }
      ] : [],
      { value: "signOut", label: i.signOutLabel, separated: !0 }
    ]);
    function $(t) {
      t === "signOut" && g("signOut");
    }
    return (t, a) => e.user ? e.placement === "bar" ? (l(), u("div", w, [
      f(S, {
        initials: e.user.initials,
        size: "sm"
      }, null, 8, ["initials"]),
      d("span", H, n(e.user.name), 1),
      f(C, {
        label: e.menuLabel,
        items: O.value,
        orientation: "horizontal",
        onSelect: $
      }, null, 8, ["label", "items"])
    ])) : (l(), u("nav", {
      key: 2,
      "aria-label": e.menuLabel,
      class: "flex flex-col gap-2"
    }, [
      d("p", U, n(e.signedInLabel ?? `Signed in as ${e.user.name}`), 1),
      o.value.length > 0 ? (l(), u(L, { key: 0 }, [
        d("p", V, n(e.toolsLabel), 1),
        d("ul", B, [
          (l(!0), u(L, null, I(o.value, (s) => (l(), u("li", {
            key: s.id
          }, [
            f(b, {
              variant: "ghost",
              block: "",
              href: s.url
            }, {
              default: r(() => [
                m(n(s.label), 1)
              ]),
              _: 2
            }, 1032, ["href"])
          ]))), 128))
        ])
      ], 64)) : x("", !0),
      c.value ? (l(), k(b, {
        key: 1,
        variant: "ghost",
        block: "",
        href: c.value
      }, {
        default: r(() => [
          m(n(e.accountLabel), 1)
        ]),
        _: 1
      }, 8, ["href"])) : x("", !0),
      f(b, {
        variant: "secondary",
        block: "",
        onClick: a[1] || (a[1] = (s) => g("signOut"))
      }, {
        default: r(() => [
          m(n(e.signOutLabel), 1)
        ]),
        _: 1
      })
    ], 8, N)) : (l(), k(b, {
      key: 0,
      variant: "primary",
      block: e.placement === "menu",
      onClick: a[0] || (a[0] = (s) => g("signIn"))
    }, {
      default: r(() => [
        m(n(e.signInLabel), 1)
      ]),
      _: 1
    }, 8, ["block"]));
  }
});
export {
  F as default
};
