import { defineComponent as B, computed as $, ref as S, openBlock as n, createElementBlock as s, createElementVNode as u, normalizeClass as g, unref as t, createBlock as c, resolveDynamicComponent as h, mergeProps as y, withCtx as l, Fragment as L, renderList as w, toDisplayString as r, renderSlot as p, createTextVNode as v, createCommentVNode as x, createVNode as o, normalizeProps as R, guardReactiveProps as V } from "vue";
import { Bell as j, Menu as E } from "@lucide/vue";
import { PopoverRoot as F, PopoverTrigger as U, PopoverPortal as q, PopoverContent as G, DropdownMenuRoot as J, DropdownMenuTrigger as K, DropdownMenuPortal as Q, DropdownMenuContent as W, DropdownMenuLabel as X, DropdownMenuSeparator as Y, DropdownMenuItem as z } from "reka-ui";
import P from "../../../assets/odh-logo.svg.js";
import { containerPadding as Z, focusRing as k } from "../../../utils/classes.js";
import { useLinkComponent as _ } from "../../../utils/link.js";
import D from "../../data-display/Avatar/Avatar.vue.js";
import ee from "../../overlays/Drawer/Drawer.vue.js";
import H from "../../actions/IconButton/IconButton.vue.js";
import f from "../../actions/SmartLink/SmartLink.vue.js";
const te = {
  "data-odh-header": "",
  class: "sticky top-0 z-30 border-b border-line bg-surface"
}, ne = ["aria-label"], le = { class: "flex gap-3" }, ae = { class: "ml-auto flex items-center gap-3" }, oe = { class: "hidden items-center gap-3 lg:flex" }, ie = {
  key: 0,
  class: "absolute right-0.5 top-0.5 flex size-[18px] items-center justify-center rounded-full bg-ink text-tag font-bold leading-none tracking-normal text-primary-on",
  "aria-hidden": "true"
}, se = { class: "sr-only" }, re = { class: "sr-only" }, ue = ["src", "alt"], de = ["src", "alt"], ce = ["aria-label"], fe = { class: "flex flex-col gap-1" }, me = { class: "flex flex-col items-stretch gap-2 p-4" }, be = "relative flex items-center px-1.5 no-underline text-body-lg text-ink after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus", M = "flex min-h-9 cursor-pointer select-none items-center rounded-inner px-3 text-body text-ink outline-none pointer-coarse:min-h-touch data-[highlighted]:bg-surface-muted", Te = /* @__PURE__ */ B({
  __name: "AppHeader",
  props: {
    productName: {},
    navItems: { default: () => [] },
    linkAs: {},
    homeHref: { default: "/" },
    homeTo: {},
    logoAlt: { default: "Open Data Hub" },
    logoHref: {},
    menuLabel: { default: "Menu" },
    navLabel: { default: "Main" },
    user: {},
    notificationCount: { default: 0 },
    notificationsLabel: { default: "Notifications" },
    unreadLabel: { default: "unread" },
    accountHref: { default: "/account" },
    accountTo: {},
    accountLabel: { default: "Account" },
    signOutLabel: {},
    profileLabel: { default: "Profile" },
    closeLabel: { default: "Close" }
  },
  emits: ["signOut"],
  setup(e, { emit: A }) {
    const C = e, I = A, N = _(), m = $(() => C.linkAs ?? N ?? "a"), b = S(!1), O = $(() => C.productName.split("/").map((i) => i.trim()));
    function T(i) {
      return {
        ...i.to !== void 0 ? { to: i.to } : { href: i.href },
        "aria-current": i.current ? "page" : void 0,
        onClick: () => {
          b.value = !1;
        }
      };
    }
    return (i, d) => (n(), s("header", te, [
      u("div", {
        class: g([t(Z), "flex h-16 w-full items-center gap-3"])
      }, [
        (n(), c(h(e.homeTo ? m.value : f), y(e.homeTo ? { to: e.homeTo } : { href: e.homeHref }, {
          class: [
            "inline-block shrink-0 rounded-[2px] border-2 border-primary px-2 py-1 no-underline text-ui font-bold uppercase leading-[15px] tracking-[0.15px] text-primary",
            t(k)
          ]
        }), {
          default: l(() => [
            (n(!0), s(L, null, w(O.value, (a) => (n(), s("span", {
              key: a,
              class: "block"
            }, r(a), 1))), 128))
          ]),
          _: 1
        }, 16, ["class"])),
        p(i.$slots, "environment"),
        e.navItems.length ? (n(), s("nav", {
          key: 0,
          "aria-label": e.navLabel,
          class: "ml-6 hidden self-stretch md:flex"
        }, [
          u("ul", le, [
            (n(!0), s(L, null, w(e.navItems, (a) => (n(), s("li", {
              key: a.label,
              class: "flex"
            }, [
              (n(), c(h(a.to !== void 0 ? m.value : f), y({ ref_for: !0 }, T(a), {
                class: [
                  be,
                  a.current ? "font-bold after:bg-accent" : "hover:after:bg-line-strong"
                ]
              }), {
                default: l(() => [
                  v(r(a.label), 1)
                ]),
                _: 2
              }, 1040, ["class"]))
            ]))), 128))
          ])
        ], 8, ne)) : x("", !0),
        u("div", ae, [
          u("div", oe, [
            p(i.$slots, "actions", { placement: "bar" })
          ]),
          e.user ? (n(), s(L, { key: 0 }, [
            i.$slots.notifications ? (n(), c(t(F), { key: 0 }, {
              default: l(() => [
                o(t(U), { "as-child": "" }, {
                  default: l(() => [
                    o(H, {
                      label: e.notificationCount > 0 ? `${e.notificationsLabel}, ${e.notificationCount} ${e.unreadLabel}` : e.notificationsLabel,
                      size: "md",
                      class: "!size-10"
                    }, {
                      default: l(() => [
                        o(t(j), {
                          class: "size-5",
                          "aria-hidden": "true"
                        }),
                        e.notificationCount > 0 ? (n(), s("span", ie, r(e.notificationCount), 1)) : x("", !0)
                      ]),
                      _: 1
                    }, 8, ["label"])
                  ]),
                  _: 1
                }),
                o(t(q), null, {
                  default: l(() => [
                    o(t(G), {
                      align: "end",
                      "side-offset": 6,
                      "collision-padding": 16,
                      class: "z-50 max-h-[calc(100dvh-96px)] w-[min(380px,calc(100vw-32px))] overflow-y-auto rounded-control border border-line-strong bg-surface shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]"
                    }, {
                      default: l(() => [
                        p(i.$slots, "notifications")
                      ]),
                      _: 3
                    })
                  ]),
                  _: 3
                })
              ]),
              _: 3
            })) : x("", !0),
            e.signOutLabel ? (n(), c(t(J), {
              key: 1,
              modal: !1
            }, {
              default: l(() => [
                o(t(K), {
                  class: g(["rounded-full", t(k)])
                }, {
                  default: l(() => [
                    o(D, {
                      initials: e.user.initials,
                      size: "sm"
                    }, null, 8, ["initials"]),
                    u("span", se, r(e.accountLabel) + ": " + r(e.user.name), 1)
                  ]),
                  _: 1
                }, 8, ["class"]),
                o(t(Q), null, {
                  default: l(() => [
                    o(t(W), {
                      align: "end",
                      "side-offset": 6,
                      "collision-padding": 16,
                      class: "z-50 min-w-[200px] rounded-control border border-line-strong bg-surface p-1 text-body shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
                    }, {
                      default: l(() => [
                        o(t(X), { class: "truncate px-3 py-1.5 text-body font-bold" }, {
                          default: l(() => [
                            v(r(e.user.name), 1)
                          ]),
                          _: 1
                        }),
                        o(t(Y), { class: "-mx-1 my-1 h-px bg-line" }),
                        o(t(z), {
                          "as-child": "",
                          class: g(M)
                        }, {
                          default: l(() => [
                            (n(), c(h(e.accountTo ? m.value : f), R(V(e.accountTo ? { to: e.accountTo } : { href: e.accountHref })), {
                              default: l(() => [
                                v(r(e.profileLabel), 1)
                              ]),
                              _: 1
                            }, 16))
                          ]),
                          _: 1
                        }),
                        o(t(z), {
                          class: g(M),
                          onSelect: d[0] || (d[0] = (a) => I("signOut"))
                        }, {
                          default: l(() => [
                            v(r(e.signOutLabel), 1)
                          ]),
                          _: 1
                        })
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                })
              ]),
              _: 1
            })) : (n(), c(h(e.accountTo ? m.value : f), y({ key: 2 }, e.accountTo ? { to: e.accountTo } : { href: e.accountHref }, {
              class: ["rounded-full", t(k)]
            }), {
              default: l(() => [
                o(D, {
                  initials: e.user.initials,
                  size: "sm"
                }, null, 8, ["initials"]),
                u("span", re, r(e.accountLabel) + ": " + r(e.user.name), 1)
              ]),
              _: 1
            }, 16, ["class"]))
          ], 64)) : x("", !0),
          d[3] || (d[3] = u("span", {
            class: "hidden h-9 w-px bg-ink lg:block",
            "aria-hidden": "true"
          }, null, -1)),
          o(H, {
            label: e.menuLabel,
            size: "md",
            class: "lg:hidden",
            "aria-haspopup": "dialog",
            "aria-expanded": b.value,
            onClick: d[1] || (d[1] = (a) => b.value = !0)
          }, {
            default: l(() => [
              o(t(E), {
                class: "size-5",
                "aria-hidden": "true"
              })
            ]),
            _: 1
          }, 8, ["label", "aria-expanded"]),
          e.logoHref ? (n(), c(f, {
            key: 1,
            href: e.logoHref,
            class: g(["shrink-0 rounded-[2px]", t(k)])
          }, {
            default: l(() => [
              u("img", {
                src: t(P),
                alt: e.logoAlt,
                width: "35",
                height: "35"
              }, null, 8, ue)
            ]),
            _: 1
          }, 8, ["href", "class"])) : (n(), s("img", {
            key: 2,
            src: t(P),
            alt: e.logoAlt,
            width: "35",
            height: "35",
            class: "shrink-0"
          }, null, 8, de))
        ]),
        o(ee, {
          open: b.value,
          "onUpdate:open": d[2] || (d[2] = (a) => b.value = a),
          title: e.menuLabel,
          "close-label": e.closeLabel,
          side: "right"
        }, {
          default: l(() => [
            e.navItems.length ? (n(), s("nav", {
              key: 0,
              "aria-label": e.navLabel,
              class: "border-b border-line p-4 md:hidden"
            }, [
              u("ul", fe, [
                (n(!0), s(L, null, w(e.navItems, (a) => (n(), s("li", {
                  key: a.label
                }, [
                  (n(), c(h(a.to !== void 0 ? m.value : f), y({ ref_for: !0 }, T(a), {
                    class: [
                      "flex min-h-touch items-center rounded-control border-l-2 px-3 text-body-lg no-underline text-ink hover:bg-surface-muted",
                      a.current ? "border-accent font-bold" : "border-transparent",
                      t(k)
                    ]
                  }), {
                    default: l(() => [
                      v(r(a.label), 1)
                    ]),
                    _: 2
                  }, 1040, ["class"]))
                ]))), 128))
              ])
            ], 8, ce)) : x("", !0),
            u("div", me, [
              p(i.$slots, "actions", { placement: "menu" })
            ])
          ]),
          _: 3
        }, 8, ["open", "title", "close-label"])
      ], 2)
    ]));
  }
});
export {
  Te as default
};
