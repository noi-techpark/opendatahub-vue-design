import { defineComponent as L, openBlock as t, createBlock as o, createSlots as d, withCtx as i, renderSlot as r, createElementBlock as k, Fragment as b, createTextVNode as f, toDisplayString as u, createCommentVNode as a } from "vue";
import s from "../../actions/Button/Button.vue.js";
import h from "../AppShell/AppShell.vue.js";
const y = /* @__PURE__ */ L({
  __name: "SiteShell",
  props: {
    productName: {},
    navItems: { default: () => [] },
    homeHref: {},
    logoAlt: {},
    logoHref: {},
    menuLabel: {},
    navLabel: {},
    skipLabel: {},
    user: {},
    accountHref: {},
    accountLabel: {},
    signOutLabel: {},
    profileLabel: {},
    closeLabel: {},
    notificationCount: {},
    notificationsLabel: {},
    unreadLabel: {},
    requestLink: {},
    signInLink: {},
    registerLink: {},
    fill: { type: Boolean, default: !1 }
  },
  emits: ["signIn", "register", "signOut"],
  setup(e) {
    return (n, l) => (t(), o(h, {
      "product-name": e.productName,
      "nav-items": e.navItems,
      "home-href": e.homeHref,
      "logo-alt": e.logoAlt,
      "logo-href": e.logoHref,
      "menu-label": e.menuLabel,
      "nav-label": e.navLabel,
      "skip-label": e.skipLabel,
      user: e.user,
      "account-href": e.accountHref,
      "account-label": e.accountLabel,
      "sign-out-label": e.signOutLabel,
      "profile-label": e.profileLabel,
      "close-label": e.closeLabel,
      onSignOut: l[4] || (l[4] = (g) => n.$emit("signOut")),
      "notification-count": e.notificationCount,
      "notifications-label": e.notificationsLabel,
      "unread-label": e.unreadLabel,
      fill: e.fill
    }, d({
      actions: i(({ placement: g }) => [
        r(n.$slots, "header-actions", { placement: g }),
        g === "bar" ? (t(), k(b, { key: 0 }, [
          e.requestLink ? (t(), o(s, {
            key: 0,
            variant: "ghost",
            href: e.requestLink.href
          }, {
            default: i(() => [
              f(u(e.requestLink.label), 1)
            ]),
            _: 1
          }, 8, ["href"])) : a("", !0),
          e.user ? a("", !0) : (t(), k(b, { key: 1 }, [
            e.signInLink ? (t(), o(s, {
              key: 0,
              variant: "ghost",
              href: e.signInLink.href,
              onClick: l[0] || (l[0] = (m) => e.signInLink.href ? void 0 : n.$emit("signIn"))
            }, {
              default: i(() => [
                f(u(e.signInLink.label), 1)
              ]),
              _: 1
            }, 8, ["href"])) : a("", !0),
            e.registerLink ? (t(), o(s, {
              key: 1,
              variant: "primary",
              href: e.registerLink.href,
              onClick: l[1] || (l[1] = (m) => e.registerLink.href ? void 0 : n.$emit("register"))
            }, {
              default: i(() => [
                f(u(e.registerLink.label), 1)
              ]),
              _: 1
            }, 8, ["href"])) : a("", !0)
          ], 64))
        ], 64)) : (t(), k(b, { key: 1 }, [
          e.requestLink ? (t(), o(s, {
            key: 0,
            variant: "ghost",
            block: "",
            href: e.requestLink.href
          }, {
            default: i(() => [
              f(u(e.requestLink.label), 1)
            ]),
            _: 1
          }, 8, ["href"])) : a("", !0),
          e.user ? a("", !0) : (t(), k(b, { key: 1 }, [
            e.signInLink ? (t(), o(s, {
              key: 0,
              variant: "ghost",
              block: "",
              href: e.signInLink.href,
              onClick: l[2] || (l[2] = (m) => e.signInLink.href ? void 0 : n.$emit("signIn"))
            }, {
              default: i(() => [
                f(u(e.signInLink.label), 1)
              ]),
              _: 1
            }, 8, ["href"])) : a("", !0),
            e.registerLink ? (t(), o(s, {
              key: 1,
              variant: "primary",
              size: "lg",
              block: "",
              href: e.registerLink.href,
              onClick: l[3] || (l[3] = (m) => e.registerLink.href ? void 0 : n.$emit("register"))
            }, {
              default: i(() => [
                f(u(e.registerLink.label), 1)
              ]),
              _: 1
            }, 8, ["href"])) : a("", !0)
          ], 64))
        ], 64))
      ]),
      default: i(() => [
        r(n.$slots, "default")
      ]),
      _: 2
    }, [
      n.$slots.environment ? {
        name: "environment",
        fn: i(() => [
          r(n.$slots, "environment")
        ]),
        key: "0"
      } : void 0,
      n.$slots.notifications ? {
        name: "notifications",
        fn: i(() => [
          r(n.$slots, "notifications")
        ]),
        key: "1"
      } : void 0,
      n.$slots.notices ? {
        name: "notices",
        fn: i(() => [
          r(n.$slots, "notices")
        ]),
        key: "2"
      } : void 0,
      n.$slots.footer ? {
        name: "footer",
        fn: i(() => [
          r(n.$slots, "footer")
        ]),
        key: "3"
      } : void 0
    ]), 1032, ["product-name", "nav-items", "home-href", "logo-alt", "logo-href", "menu-label", "nav-label", "skip-label", "user", "account-href", "account-label", "sign-out-label", "profile-label", "close-label", "notification-count", "notifications-label", "unread-label", "fill"]));
  }
});
export {
  y as default
};
