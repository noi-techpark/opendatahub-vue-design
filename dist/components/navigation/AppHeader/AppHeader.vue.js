import { defineComponent as B, computed as T, ref as S, openBlock as l, createElementBlock as s, createElementVNode as r, normalizeClass as h, unref as t, createBlock as d, resolveDynamicComponent as g, mergeProps as L, withCtx as n, createVNode as a, renderSlot as y, Fragment as w, renderList as z, createTextVNode as v, toDisplayString as u, createCommentVNode as x, normalizeProps as R, guardReactiveProps as V } from "vue";
import { Bell as j, Menu as E } from "@lucide/vue";
import { PopoverRoot as F, PopoverTrigger as U, PopoverPortal as q, PopoverContent as G, DropdownMenuRoot as J, DropdownMenuTrigger as K, DropdownMenuPortal as Q, DropdownMenuContent as W, DropdownMenuLabel as X, DropdownMenuSeparator as Y, DropdownMenuItem as p } from "reka-ui";
import P from "../../../assets/odh-logo.svg.js";
import { containerPadding as Z, focusRing as k } from "../../../utils/classes.js";
import { useLinkComponent as _ } from "../../../utils/link.js";
import D from "../../data-display/Avatar/Avatar.vue.js";
import ee from "../../data-display/Wordmark/Wordmark.vue.js";
import te from "../../overlays/Drawer/Drawer.vue.js";
import H from "../../actions/IconButton/IconButton.vue.js";
import f from "../../actions/SmartLink/SmartLink.vue.js";
const ne = {
  "data-odh-header": "",
  class: "sticky top-0 z-30 border-b border-line bg-surface"
}, le = ["aria-label"], ae = { class: "flex gap-3" }, oe = { class: "ml-auto flex items-center gap-3" }, ie = { class: "hidden items-center gap-3 lg:flex" }, se = {
  key: 0,
  class: "absolute right-0.5 top-0.5 flex size-[18px] items-center justify-center rounded-full bg-ink text-tag font-bold leading-none tracking-normal text-primary-on",
  "aria-hidden": "true"
}, re = { class: "sr-only" }, ue = { class: "sr-only" }, ce = ["src", "alt"], de = ["src", "alt"], fe = ["aria-label"], me = { class: "flex flex-col gap-1" }, be = { class: "flex flex-col items-stretch gap-2 p-4" }, he = "relative flex items-center px-1.5 no-underline text-body-lg text-ink after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus", M = "flex min-h-9 cursor-pointer select-none items-center rounded-inner px-3 text-body text-ink outline-none pointer-coarse:min-h-touch data-[highlighted]:bg-surface-muted", pe = /* @__PURE__ */ B({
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
    const C = e, I = A, N = _(), m = T(() => C.linkAs ?? N ?? "a"), b = S(!1), O = T(() => C.productName.split("/").map((i) => i.trim()));
    function $(i) {
      return {
        ...i.to !== void 0 ? { to: i.to } : { href: i.href },
        "aria-current": i.current ? "page" : void 0,
        onClick: () => {
          b.value = !1;
        }
      };
    }
    return (i, c) => (l(), s("header", ne, [
      r("div", {
        class: h([t(Z), "flex h-16 w-full items-center gap-3"])
      }, [
        (l(), d(g(e.homeTo ? m.value : f), L(e.homeTo ? { to: e.homeTo } : { href: e.homeHref }, {
          class: [
            "inline-flex shrink-0 rounded-control no-underline",
            t(k)
          ]
        }), {
          default: n(() => [
            a(ee, {
              lines: O.value,
              "min-lines": 2
            }, null, 8, ["lines"])
          ]),
          _: 1
        }, 16, ["class"])),
        y(i.$slots, "environment"),
        e.navItems.length ? (l(), s("nav", {
          key: 0,
          "aria-label": e.navLabel,
          class: "ml-6 hidden self-stretch md:flex"
        }, [
          r("ul", ae, [
            (l(!0), s(w, null, z(e.navItems, (o) => (l(), s("li", {
              key: o.label,
              class: "flex"
            }, [
              (l(), d(g(o.to !== void 0 ? m.value : f), L({ ref_for: !0 }, $(o), {
                class: [
                  he,
                  o.current ? "font-bold after:bg-accent" : "hover:after:bg-line-strong"
                ]
              }), {
                default: n(() => [
                  v(u(o.label), 1)
                ]),
                _: 2
              }, 1040, ["class"]))
            ]))), 128))
          ])
        ], 8, le)) : x("", !0),
        r("div", oe, [
          r("div", ie, [
            y(i.$slots, "actions", { placement: "bar" })
          ]),
          e.user ? (l(), s(w, { key: 0 }, [
            i.$slots.notifications ? (l(), d(t(F), { key: 0 }, {
              default: n(() => [
                a(t(U), { "as-child": "" }, {
                  default: n(() => [
                    a(H, {
                      label: e.notificationCount > 0 ? `${e.notificationsLabel}, ${e.notificationCount} ${e.unreadLabel}` : e.notificationsLabel,
                      size: "md",
                      class: "!size-10"
                    }, {
                      default: n(() => [
                        a(t(j), {
                          class: "size-5",
                          "aria-hidden": "true"
                        }),
                        e.notificationCount > 0 ? (l(), s("span", se, u(e.notificationCount), 1)) : x("", !0)
                      ]),
                      _: 1
                    }, 8, ["label"])
                  ]),
                  _: 1
                }),
                a(t(q), null, {
                  default: n(() => [
                    a(t(G), {
                      align: "end",
                      "side-offset": 6,
                      "collision-padding": 16,
                      class: "z-50 max-h-[calc(100dvh-96px)] w-[min(380px,calc(100vw-32px))] overflow-y-auto rounded-control border border-line-strong bg-surface shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]"
                    }, {
                      default: n(() => [
                        y(i.$slots, "notifications")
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
              default: n(() => [
                a(t(K), {
                  class: h(["rounded-full", t(k)])
                }, {
                  default: n(() => [
                    a(D, {
                      initials: e.user.initials,
                      size: "sm"
                    }, null, 8, ["initials"]),
                    r("span", re, u(e.accountLabel) + ": " + u(e.user.name), 1)
                  ]),
                  _: 1
                }, 8, ["class"]),
                a(t(Q), null, {
                  default: n(() => [
                    a(t(W), {
                      align: "end",
                      "side-offset": 6,
                      "collision-padding": 16,
                      class: "z-50 min-w-[200px] rounded-control border border-line-strong bg-surface p-1 text-body shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
                    }, {
                      default: n(() => [
                        a(t(X), { class: "truncate px-3 py-1.5 text-body font-bold" }, {
                          default: n(() => [
                            v(u(e.user.name), 1)
                          ]),
                          _: 1
                        }),
                        a(t(Y), { class: "-mx-1 my-1 h-px bg-line" }),
                        a(t(p), {
                          "as-child": "",
                          class: h(M)
                        }, {
                          default: n(() => [
                            (l(), d(g(e.accountTo ? m.value : f), R(V(e.accountTo ? { to: e.accountTo } : { href: e.accountHref })), {
                              default: n(() => [
                                v(u(e.profileLabel), 1)
                              ]),
                              _: 1
                            }, 16))
                          ]),
                          _: 1
                        }),
                        a(t(p), {
                          class: h(M),
                          onSelect: c[0] || (c[0] = (o) => I("signOut"))
                        }, {
                          default: n(() => [
                            v(u(e.signOutLabel), 1)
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
            })) : (l(), d(g(e.accountTo ? m.value : f), L({ key: 2 }, e.accountTo ? { to: e.accountTo } : { href: e.accountHref }, {
              class: ["rounded-full", t(k)]
            }), {
              default: n(() => [
                a(D, {
                  initials: e.user.initials,
                  size: "sm"
                }, null, 8, ["initials"]),
                r("span", ue, u(e.accountLabel) + ": " + u(e.user.name), 1)
              ]),
              _: 1
            }, 16, ["class"]))
          ], 64)) : x("", !0),
          c[3] || (c[3] = r("span", {
            class: "hidden h-9 w-px bg-ink lg:block",
            "aria-hidden": "true"
          }, null, -1)),
          a(H, {
            label: e.menuLabel,
            size: "md",
            class: "lg:hidden",
            "aria-haspopup": "dialog",
            "aria-expanded": b.value,
            onClick: c[1] || (c[1] = (o) => b.value = !0)
          }, {
            default: n(() => [
              a(t(E), {
                class: "size-5",
                "aria-hidden": "true"
              })
            ]),
            _: 1
          }, 8, ["label", "aria-expanded"]),
          e.logoHref ? (l(), d(f, {
            key: 1,
            href: e.logoHref,
            class: h(["shrink-0 rounded-[2px]", t(k)])
          }, {
            default: n(() => [
              r("img", {
                src: t(P),
                alt: e.logoAlt,
                width: "35",
                height: "35"
              }, null, 8, ce)
            ]),
            _: 1
          }, 8, ["href", "class"])) : (l(), s("img", {
            key: 2,
            src: t(P),
            alt: e.logoAlt,
            width: "35",
            height: "35",
            class: "shrink-0"
          }, null, 8, de))
        ]),
        a(te, {
          open: b.value,
          "onUpdate:open": c[2] || (c[2] = (o) => b.value = o),
          title: e.menuLabel,
          "close-label": e.closeLabel,
          side: "right"
        }, {
          default: n(() => [
            e.navItems.length ? (l(), s("nav", {
              key: 0,
              "aria-label": e.navLabel,
              class: "border-b border-line p-4 md:hidden"
            }, [
              r("ul", me, [
                (l(!0), s(w, null, z(e.navItems, (o) => (l(), s("li", {
                  key: o.label
                }, [
                  (l(), d(g(o.to !== void 0 ? m.value : f), L({ ref_for: !0 }, $(o), {
                    class: [
                      "flex min-h-touch items-center rounded-control border-l-2 px-3 text-body-lg no-underline text-ink hover:bg-surface-muted",
                      o.current ? "border-accent font-bold" : "border-transparent",
                      t(k)
                    ]
                  }), {
                    default: n(() => [
                      v(u(o.label), 1)
                    ]),
                    _: 2
                  }, 1040, ["class"]))
                ]))), 128))
              ])
            ], 8, fe)) : x("", !0),
            r("div", be, [
              y(i.$slots, "actions", { placement: "menu" })
            ])
          ]),
          _: 3
        }, 8, ["open", "title", "close-label"])
      ], 2)
    ]));
  }
});
export {
  pe as default
};
