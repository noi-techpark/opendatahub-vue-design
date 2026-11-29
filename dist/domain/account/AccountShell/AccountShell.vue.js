import { defineComponent as y, ref as $, computed as x, openBlock as c, createElementBlock as d, createElementVNode as n, toDisplayString as g, createVNode as i, createSlots as m, withCtx as l, renderSlot as o, unref as u, createCommentVNode as b, createBlock as w } from "vue";
import { ChevronDown as C, PanelLeft as A } from "@lucide/vue";
import { useMediaQuery as S } from "../../../utils/useMediaQuery.js";
import k from "../AccountNav/AccountNav.vue.js";
import O from "../../../components/navigation/AppHeader/AppHeader.vue.js";
import H from "../../../components/actions/Button/Button.vue.js";
import N from "../../../components/overlays/Drawer/Drawer.vue.js";
const T = { class: "flex min-h-screen flex-col bg-surface text-ink" }, z = {
  href: "#main",
  class: "sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2"
}, B = { class: "flex min-h-0 w-full flex-1" }, D = {
  key: 0,
  class: "sticky top-[var(--odh-header-height,65px)] max-h-[calc(100dvh-var(--odh-header-height,65px))] w-[264px] shrink-0 self-stretch overflow-y-auto border-r border-line bg-surface-muted"
}, M = { class: "min-w-0 flex-1" }, V = {
  key: 0,
  class: "border-b border-line bg-surface-muted px-4 py-2.5 sm:px-6"
}, E = { class: "truncate" }, I = {
  id: "main",
  tabindex: "-1",
  class: "px-4 py-6 outline-none sm:px-6 md:py-9 lg:px-10"
}, G = /* @__PURE__ */ y({
  __name: "AccountShell",
  props: {
    productName: {},
    user: {},
    userSummary: {},
    groups: {},
    currentLabel: {},
    navItems: { default: () => [] },
    notificationCount: { default: 0 },
    linkAs: {},
    homeHref: { default: "/" },
    homeTo: {},
    accountHref: { default: "/account" },
    accountTo: {},
    navLabel: { default: "Main" },
    menuLabel: { default: "Menu" },
    logoAlt: {},
    logoHref: {},
    skipLabel: { default: "Skip to content" },
    accountLabel: {},
    signOutLabel: {},
    profileLabel: {},
    closeLabel: { default: "Close" },
    notificationsLabel: {},
    unreadLabel: {},
    laterLabel: {},
    sidebarLabel: { default: "Account" }
  },
  emits: ["signOut"],
  setup(e) {
    const h = e, f = S("(min-width: 1024px)"), s = $(!1), v = x(() => ({ ...h.user, summary: h.userSummary }));
    function L(a) {
      a.target.closest("a") && (s.value = !1);
    }
    return (a, t) => (c(), d("div", T, [
      n("a", z, g(e.skipLabel), 1),
      i(O, {
        "product-name": e.productName,
        "nav-items": e.navItems,
        "link-as": e.linkAs,
        "home-href": e.homeHref,
        "home-to": e.homeTo,
        "nav-label": e.navLabel,
        "menu-label": e.menuLabel,
        user: e.user,
        "notification-count": e.notificationCount,
        "account-href": e.accountHref,
        "account-to": e.accountTo,
        "logo-alt": e.logoAlt,
        "logo-href": e.logoHref,
        "account-label": e.accountLabel,
        "sign-out-label": e.signOutLabel,
        "profile-label": e.profileLabel,
        "close-label": e.closeLabel,
        onSignOut: t[0] || (t[0] = (r) => a.$emit("signOut")),
        "notifications-label": e.notificationsLabel,
        "unread-label": e.unreadLabel
      }, m({
        actions: l(({ placement: r }) => [
          o(a.$slots, "header-actions", { placement: r })
        ]),
        _: 2
      }, [
        a.$slots.environment ? {
          name: "environment",
          fn: l(() => [
            o(a.$slots, "environment")
          ]),
          key: "0"
        } : void 0,
        a.$slots.notifications ? {
          name: "notifications",
          fn: l(() => [
            o(a.$slots, "notifications")
          ]),
          key: "1"
        } : void 0
      ]), 1032, ["product-name", "nav-items", "link-as", "home-href", "home-to", "nav-label", "menu-label", "user", "notification-count", "account-href", "account-to", "logo-alt", "logo-href", "account-label", "sign-out-label", "profile-label", "close-label", "notifications-label", "unread-label"]),
      o(a.$slots, "notices"),
      n("div", B, [
        u(f) ? (c(), d("aside", D, [
          i(k, {
            groups: e.groups,
            user: v.value,
            label: e.sidebarLabel,
            "later-label": e.laterLabel,
            "link-as": e.linkAs
          }, m({ _: 2 }, [
            a.$slots["nav-footer"] ? {
              name: "footer",
              fn: l(() => [
                o(a.$slots, "nav-footer")
              ]),
              key: "0"
            } : void 0
          ]), 1032, ["groups", "user", "label", "later-label", "link-as"])
        ])) : b("", !0),
        n("div", M, [
          u(f) ? b("", !0) : (c(), d("div", V, [
            i(H, {
              variant: "secondary",
              class: "max-w-full pointer-coarse:min-h-touch",
              "aria-haspopup": "dialog",
              "aria-expanded": s.value,
              onClick: t[1] || (t[1] = (r) => s.value = !0)
            }, {
              leading: l(() => [
                i(u(A), {
                  class: "size-4",
                  "aria-hidden": "true"
                })
              ]),
              trailing: l(() => [
                i(u(C), {
                  class: "size-4",
                  "aria-hidden": "true"
                })
              ]),
              default: l(() => [
                n("span", E, g(e.currentLabel), 1)
              ]),
              _: 1
            }, 8, ["aria-expanded"])
          ])),
          n("main", I, [
            o(a.$slots, "default")
          ])
        ]),
        u(f) ? b("", !0) : (c(), w(N, {
          key: 1,
          open: s.value,
          "onUpdate:open": t[2] || (t[2] = (r) => s.value = r),
          title: e.sidebarLabel,
          "close-label": e.closeLabel,
          side: "left"
        }, {
          default: l(() => [
            n("div", { onClick: L }, [
              i(k, {
                groups: e.groups,
                user: v.value,
                label: e.sidebarLabel,
                "later-label": e.laterLabel,
                "link-as": e.linkAs
              }, m({ _: 2 }, [
                a.$slots["nav-footer"] ? {
                  name: "footer",
                  fn: l(() => [
                    o(a.$slots, "nav-footer")
                  ]),
                  key: "0"
                } : void 0
              ]), 1032, ["groups", "user", "label", "later-label", "link-as"])
            ])
          ]),
          _: 3
        }, 8, ["open", "title", "close-label"]))
      ])
    ]));
  }
});
export {
  G as default
};
