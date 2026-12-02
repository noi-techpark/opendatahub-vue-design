import { defineComponent as f, openBlock as c, createElementBlock as u, normalizeClass as i, createElementVNode as s, toDisplayString as m, createVNode as r, createSlots as b, withCtx as n, renderSlot as o } from "vue";
import d from "../../navigation/AppHeader/AppHeader.vue.js";
const v = {
  href: "#main",
  class: "sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2"
}, h = /* @__PURE__ */ f({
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
    unreadLabel: {},
    fill: { type: Boolean, default: !1 }
  },
  emits: ["signOut"],
  setup(e) {
    return (l, a) => (c(), u("div", {
      class: i([
        "flex flex-col bg-surface text-ink",
        e.fill ? "relative h-dvh overflow-y-auto" : "min-h-screen"
      ])
    }, [
      s("a", v, m(e.skipLabel), 1),
      r(d, {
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
        onSignOut: a[0] || (a[0] = (t) => l.$emit("signOut")),
        "notification-count": e.notificationCount,
        "notifications-label": e.notificationsLabel,
        "unread-label": e.unreadLabel
      }, b({ _: 2 }, [
        l.$slots.environment ? {
          name: "environment",
          fn: n(() => [
            o(l.$slots, "environment")
          ]),
          key: "0"
        } : void 0,
        l.$slots.notifications ? {
          name: "notifications",
          fn: n(() => [
            o(l.$slots, "notifications")
          ]),
          key: "1"
        } : void 0,
        l.$slots.actions ? {
          name: "actions",
          fn: n(({ placement: t }) => [
            o(l.$slots, "actions", { placement: t })
          ]),
          key: "2"
        } : void 0
      ]), 1032, ["product-name", "nav-items", "home-href", "logo-alt", "logo-href", "menu-label", "nav-label", "user", "account-href", "account-label", "sign-out-label", "profile-label", "close-label", "notification-count", "notifications-label", "unread-label"]),
      o(l.$slots, "notices"),
      s("main", {
        id: "main",
        tabindex: "-1",
        class: i(["flex-1 outline-none", e.fill && "flex min-h-0 flex-col"])
      }, [
        o(l.$slots, "default")
      ], 2),
      o(l.$slots, "footer")
    ], 2));
  }
});
export {
  h as default
};
