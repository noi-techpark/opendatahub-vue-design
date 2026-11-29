import { defineComponent as m, openBlock as s, createElementBlock as a, createElementVNode as n, toDisplayString as l, createCommentVNode as r, Fragment as b, renderList as h, createBlock as x, resolveDynamicComponent as y, normalizeClass as o, unref as d, withCtx as i, createTextVNode as c, createVNode as p } from "vue";
import { focusRing as u } from "../../../utils/classes.js";
import f from "../../actions/SmartLink/SmartLink.vue.js";
const k = { class: "text-ink" }, _ = { class: "flex items-baseline justify-between gap-3 px-3 py-3" }, v = { class: "text-ui font-bold" }, w = {
  key: 0,
  class: "text-body-sm text-ink-muted"
}, C = { class: "min-w-0" }, g = {
  key: 0,
  class: "sr-only"
}, L = { class: "block text-body-sm text-ink-muted" }, N = { class: "border-t border-line px-3 py-2.5" }, E = /* @__PURE__ */ m({
  __name: "NotificationList",
  props: {
    items: {},
    unreadCount: { default: 0 },
    title: { default: "Notifications" },
    unreadLabel: { default: "unread" },
    viewAllLabel: { default: "View all" },
    viewAllHref: { default: "#" }
  },
  setup(e) {
    return (V, A) => (s(), a("div", k, [
      n("div", _, [
        n("h2", v, l(e.title), 1),
        e.unreadCount > 0 ? (s(), a("span", w, l(e.unreadCount) + " " + l(e.unreadLabel), 1)) : r("", !0)
      ]),
      n("ul", null, [
        (s(!0), a(b, null, h(e.items, (t) => (s(), a("li", {
          key: t.id,
          class: "border-t border-line"
        }, [
          (s(), x(y(t.href ? f : "div"), {
            href: t.href,
            class: o(["flex gap-3 px-3 py-[11px] hover:bg-surface-muted", d(u)])
          }, {
            default: i(() => [
              n("span", {
                class: o(["mt-[7px] size-2 shrink-0 rounded-full", t.unread ? "bg-accent" : ""]),
                "aria-hidden": "true"
              }, null, 2),
              n("span", C, [
                n("span", {
                  class: o(["block text-body", t.unread ? "font-bold" : ""])
                }, [
                  t.unread ? (s(), a("span", g, l(e.unreadLabel) + ": ", 1)) : r("", !0),
                  c(l(t.title), 1)
                ], 2),
                n("span", L, l(t.detail), 1)
              ])
            ]),
            _: 2
          }, 1032, ["href", "class"]))
        ]))), 128))
      ]),
      n("div", N, [
        p(f, {
          href: e.viewAllHref,
          class: o(["inline-flex min-h-6 items-center text-body font-bold underline underline-offset-2", d(u)])
        }, {
          default: i(() => [
            c(l(e.viewAllLabel), 1)
          ]),
          _: 1
        }, 8, ["href", "class"])
      ])
    ]));
  }
});
export {
  E as default
};
