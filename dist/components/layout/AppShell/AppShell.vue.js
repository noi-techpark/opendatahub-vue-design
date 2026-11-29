import { defineComponent as s, openBlock as c, createElementBlock as f, createElementVNode as i, toDisplayString as u, createVNode as r, createSlots as b, withCtx as t, renderSlot as n } from "vue";
import m from "../../navigation/AppHeader/AppHeader.vue.js";
const d = { class: "flex min-h-screen flex-col bg-surface text-ink" }, g = {
  href: "#main",
  class: "sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2"
}, L = {
  id: "main",
  tabindex: "-1",
  class: "flex-1 outline-none"
}, $ = /* @__PURE__ */ s({
  __name: "AppShell",
  props: {
    productName: {},
    navItems: { default: () => [] },
    homeHref: {},
    logoAlt: {},
    logoHref: {},
    menuLabel: {},
    navLabel: {},
    skipLabel: { default: "Skip to content" },
    user: {},
    accountHref: {},
    accountLabel: {},
    signOutLabel: {},
    profileLabel: {},
    closeLabel: {},
    notificationCount: {},
    notificationsLabel: {},
    unreadLabel: {}
  },
  emits: ["signOut"],
  setup(e) {
    return (o, l) => (c(), f("div", d, [
      i("a", g, u(e.skipLabel), 1),
      r(m, {
        "product-name": e.productName,
        "nav-items": e.navItems,
        "home-href": e.homeHref,
        "logo-alt": e.logoAlt,
        "logo-href": e.logoHref,
        "menu-label": e.menuLabel,
        "nav-label": e.navLabel,
        user: e.user,
        "account-href": e.accountHref,
        "account-label": e.accountLabel,
        "sign-out-label": e.signOutLabel,
        "profile-label": e.profileLabel,
        "close-label": e.closeLabel,
        onSignOut: l[0] || (l[0] = (a) => o.$emit("signOut")),
        "notification-count": e.notificationCount,
        "notifications-label": e.notificationsLabel,
        "unread-label": e.unreadLabel
      }, b({ _: 2 }, [
        o.$slots.environment ? {
          name: "environment",
          fn: t(() => [
            n(o.$slots, "environment")
          ]),
          key: "0"
        } : void 0,
        o.$slots.notifications ? {
          name: "notifications",
          fn: t(() => [
            n(o.$slots, "notifications")
          ]),
          key: "1"
        } : void 0,
        o.$slots.actions ? {
          name: "actions",
          fn: t(({ placement: a }) => [
            n(o.$slots, "actions", { placement: a })
          ]),
          key: "2"
        } : void 0
      ]), 1032, ["product-name", "nav-items", "home-href", "logo-alt", "logo-href", "menu-label", "nav-label", "user", "account-href", "account-label", "sign-out-label", "profile-label", "close-label", "notification-count", "notifications-label", "unread-label"]),
      n(o.$slots, "notices"),
      i("main", L, [
        n(o.$slots, "default")
      ]),
      n(o.$slots, "footer")
    ]));
  }
});
export {
  $ as default
};
