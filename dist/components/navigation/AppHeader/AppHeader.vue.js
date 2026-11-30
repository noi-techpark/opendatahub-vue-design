import { defineComponent as B, computed as $, ref as S, openBlock as l, createElementBlock as s, createElementVNode as u, normalizeClass as g, unref as t, createBlock as d, resolveDynamicComponent as h, mergeProps as y, withCtx as a, Fragment as L, renderList as w, toDisplayString as r, renderSlot as p, createTextVNode as v, createCommentVNode as x, createVNode as o, normalizeProps as R, guardReactiveProps as V } from "vue";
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
}, le = ["aria-label"], ae = { class: "flex gap-3" }, ne = { class: "ml-auto flex items-center gap-3" }, oe = { class: "hidden items-center gap-3 lg:flex" }, ie = {
  key: 0,
  class: "absolute right-0.5 top-0.5 flex size-[18px] items-center justify-center rounded-full bg-ink text-tag font-bold leading-none tracking-normal text-primary-on",
  "aria-hidden": "true"
}, se = { class: "sr-only" }, re = { class: "sr-only" }, ue = ["src", "alt"], ce = ["src", "alt"], de = ["aria-label"], fe = { class: "flex flex-col gap-1" }, me = { class: "flex flex-col items-stretch gap-2 p-4" }, be = "relative flex items-center px-1.5 text-body-lg text-ink after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus", M = "flex min-h-9 cursor-pointer select-none items-center rounded-inner px-3 text-body text-ink outline-none pointer-coarse:min-h-touch data-[highlighted]:bg-surface-muted", Te = /* @__PURE__ */ B({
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
    return (i, c) => (l(), s("header", te, [
      u("div", {
        class: g([t(Z), "flex h-16 w-full items-center gap-3"])
      }, [
        (l(), d(h(e.homeTo ? m.value : f), y(e.homeTo ? { to: e.homeTo } : { href: e.homeHref }, {
          class: [
            "inline-block shrink-0 rounded-[2px] border-2 border-primary px-2 py-1 text-ui font-bold uppercase leading-[15px] tracking-[0.15px] text-primary",
            t(k)
          ]
        }), {
          default: a(() => [
            (l(!0), s(L, null, w(O.value, (n) => (l(), s("span", {
              key: n,
              class: "block"
            }, r(n), 1))), 128))
          ]),
          _: 1
        }, 16, ["class"])),
        p(i.$slots, "environment"),
        e.navItems.length ? (l(), s("nav", {
          key: 0,
          "aria-label": e.navLabel,
          class: "ml-6 hidden self-stretch md:flex"
        }, [
          u("ul", ae, [
            (l(!0), s(L, null, w(e.navItems, (n) => (l(), s("li", {
              key: n.label,
              class: "flex"
            }, [
              (l(), d(h(n.to !== void 0 ? m.value : f), y({ ref_for: !0 }, T(n), {
                class: [
                  be,
                  n.current ? "font-bold after:bg-accent" : "hover:after:bg-line-strong"
                ]
              }), {
                default: a(() => [
                  v(r(n.label), 1)
                ]),
                _: 2
              }, 1040, ["class"]))
            ]))), 128))
          ])
        ], 8, le)) : x("", !0),
        u("div", ne, [
          u("div", oe, [
            p(i.$slots, "actions", { placement: "bar" })
          ]),
          e.user ? (l(), s(L, { key: 0 }, [
            i.$slots.notifications ? (l(), d(t(F), { key: 0 }, {
              default: a(() => [
                o(t(U), { "as-child": "" }, {
                  default: a(() => [
                    o(H, {
                      label: e.notificationCount > 0 ? `${e.notificationsLabel}, ${e.notificationCount} ${e.unreadLabel}` : e.notificationsLabel,
                      size: "md",
                      class: "!size-10"
                    }, {
                      default: a(() => [
                        o(t(j), {
                          class: "size-5",
                          "aria-hidden": "true"
                        }),
                        e.notificationCount > 0 ? (l(), s("span", ie, r(e.notificationCount), 1)) : x("", !0)
                      ]),
                      _: 1
                    }, 8, ["label"])
                  ]),
                  _: 1
                }),
                o(t(q), null, {
                  default: a(() => [
                    o(t(G), {
                      align: "end",
                      "side-offset": 6,
                      "collision-padding": 16,
                      class: "z-50 max-h-[calc(100dvh-96px)] w-[min(380px,calc(100vw-32px))] overflow-y-auto rounded-control border border-line-strong bg-surface shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]"
                    }, {
                      default: a(() => [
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
            e.signOutLabel ? (l(), d(t(J), {
              key: 1,
              modal: !1
            }, {
              default: a(() => [
                o(t(K), {
                  class: g(["rounded-full", t(k)])
                }, {
                  default: a(() => [
                    o(D, {
                      initials: e.user.initials,
                      size: "sm"
                    }, null, 8, ["initials"]),
                    u("span", se, r(e.accountLabel) + ": " + r(e.user.name), 1)
                  ]),
                  _: 1
                }, 8, ["class"]),
                o(t(Q), null, {
                  default: a(() => [
                    o(t(W), {
                      align: "end",
                      "side-offset": 6,
                      "collision-padding": 16,
                      class: "z-50 min-w-[200px] rounded-control border border-line-strong bg-surface p-1 text-body shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
                    }, {
                      default: a(() => [
                        o(t(X), { class: "truncate px-3 py-1.5 text-body font-bold" }, {
                          default: a(() => [
                            v(r(e.user.name), 1)
                          ]),
                          _: 1
                        }),
                        o(t(Y), { class: "-mx-1 my-1 h-px bg-line" }),
                        o(t(z), {
                          "as-child": "",
                          class: g(M)
                        }, {
                          default: a(() => [
                            (l(), d(h(e.accountTo ? m.value : f), R(V(e.accountTo ? { to: e.accountTo } : { href: e.accountHref })), {
                              default: a(() => [
                                v(r(e.profileLabel), 1)
                              ]),
                              _: 1
                            }, 16))
                          ]),
                          _: 1
                        }),
                        o(t(z), {
                          class: g(M),
                          onSelect: c[0] || (c[0] = (n) => I("signOut"))
                        }, {
                          default: a(() => [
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
            })) : (l(), d(h(e.accountTo ? m.value : f), y({ key: 2 }, e.accountTo ? { to: e.accountTo } : { href: e.accountHref }, {
              class: ["rounded-full", t(k)]
            }), {
              default: a(() => [
                o(D, {
                  initials: e.user.initials,
                  size: "sm"
                }, null, 8, ["initials"]),
                u("span", re, r(e.accountLabel) + ": " + r(e.user.name), 1)
              ]),
              _: 1
            }, 16, ["class"]))
          ], 64)) : x("", !0),
          c[3] || (c[3] = u("span", {
            class: "hidden h-9 w-px bg-ink lg:block",
            "aria-hidden": "true"
          }, null, -1)),
          o(H, {
            label: e.menuLabel,
            size: "md",
            class: "lg:hidden",
            "aria-haspopup": "dialog",
            "aria-expanded": b.value,
            onClick: c[1] || (c[1] = (n) => b.value = !0)
          }, {
            default: a(() => [
              o(t(E), {
                class: "size-5",
                "aria-hidden": "true"
              })
            ]),
            _: 1
          }, 8, ["label", "aria-expanded"]),
          e.logoHref ? (l(), d(f, {
            key: 1,
            href: e.logoHref,
            class: g(["shrink-0 rounded-[2px]", t(k)])
          }, {
            default: a(() => [
              u("img", {
                src: t(P),
                alt: e.logoAlt,
                width: "35",
                height: "35"
              }, null, 8, ue)
            ]),
            _: 1
          }, 8, ["href", "class"])) : (l(), s("img", {
            key: 2,
            src: t(P),
            alt: e.logoAlt,
            width: "35",
            height: "35",
            class: "shrink-0"
          }, null, 8, ce))
        ]),
        o(ee, {
          open: b.value,
          "onUpdate:open": c[2] || (c[2] = (n) => b.value = n),
          title: e.menuLabel,
          "close-label": e.closeLabel,
          side: "right"
        }, {
          default: a(() => [
            e.navItems.length ? (l(), s("nav", {
              key: 0,
              "aria-label": e.navLabel,
              class: "border-b border-line p-4 md:hidden"
            }, [
              u("ul", fe, [
                (l(!0), s(L, null, w(e.navItems, (n) => (l(), s("li", {
                  key: n.label
                }, [
                  (l(), d(h(n.to !== void 0 ? m.value : f), y({ ref_for: !0 }, T(n), {
                    class: [
                      "flex min-h-touch items-center rounded-control border-l-2 px-3 text-body-lg text-ink hover:bg-surface-muted",
                      n.current ? "border-accent font-bold" : "border-transparent",
                      t(k)
                    ]
                  }), {
                    default: a(() => [
                      v(r(n.label), 1)
                    ]),
                    _: 2
                  }, 1040, ["class"]))
                ]))), 128))
              ])
            ], 8, de)) : x("", !0),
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
