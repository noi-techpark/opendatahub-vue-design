import { defineComponent as v, useModel as c, openBlock as r, createElementBlock as b, createBlock as s, withCtx as e, createTextVNode as u, toDisplayString as l, createVNode as a, unref as t, createCommentVNode as p, renderSlot as g, mergeModels as B } from "vue";
import { Bookmark as C, BookmarkCheck as y, ChevronDown as x, Bell as h } from "@lucide/vue";
import { PopoverRoot as w, PopoverTrigger as L, PopoverPortal as z, PopoverContent as P } from "reka-ui";
import k from "../../../components/actions/Button/Button.vue.js";
const V = { class: "flex flex-wrap items-center gap-3" }, $ = {
  key: 0,
  class: "rounded-inner bg-surface-muted px-1.5 text-body-sm"
}, T = /* @__PURE__ */ v({
  __name: "BookmarkActions",
  props: /* @__PURE__ */ B({
    notificationCount: { default: 0 },
    bookmarkLabel: { default: "Bookmark" },
    bookmarkedLabel: { default: "Bookmarked" },
    notificationsLabel: { default: "Notifications" },
    bookmarkVariant: { default: "primary" }
  }, {
    bookmarked: { type: Boolean, default: !1 },
    bookmarkedModifiers: {},
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: ["update:bookmarked", "update:open"],
  setup(o) {
    const i = c(o, "bookmarked"), f = c(o, "open");
    return (m, n) => (r(), b("div", V, [
      i.value ? (r(), s(k, {
        key: 1,
        class: "!border-1.5 !border-ink",
        "aria-pressed": !0,
        onClick: n[1] || (n[1] = (d) => i.value = !1)
      }, {
        leading: e(() => [
          a(t(y), {
            class: "size-4",
            "aria-hidden": "true"
          })
        ]),
        default: e(() => [
          u(" " + l(o.bookmarkedLabel), 1)
        ]),
        _: 1
      })) : (r(), s(k, {
        key: 0,
        variant: o.bookmarkVariant,
        onClick: n[0] || (n[0] = (d) => i.value = !0)
      }, {
        leading: e(() => [
          a(t(C), {
            class: "size-4",
            "aria-hidden": "true"
          })
        ]),
        default: e(() => [
          u(" " + l(o.bookmarkLabel), 1)
        ]),
        _: 1
      }, 8, ["variant"])),
      i.value && m.$slots.notifications ? (r(), s(t(w), {
        key: 2,
        open: f.value,
        "onUpdate:open": n[2] || (n[2] = (d) => f.value = d)
      }, {
        default: e(() => [
          a(t(L), { "as-child": "" }, {
            default: e(() => [
              a(k, { variant: "accent-outline" }, {
                leading: e(() => [
                  a(t(h), {
                    class: "size-4",
                    "aria-hidden": "true"
                  })
                ]),
                trailing: e(() => [
                  a(t(x), {
                    class: "size-3.5",
                    "aria-hidden": "true"
                  })
                ]),
                default: e(() => [
                  u(" " + l(o.notificationsLabel) + " ", 1),
                  o.notificationCount ? (r(), b("span", $, l(o.notificationCount), 1)) : p("", !0)
                ]),
                _: 1
              })
            ]),
            _: 1
          }),
          a(t(z), null, {
            default: e(() => [
              a(t(P), {
                align: "end",
                "side-offset": 8,
                class: "z-50 w-[min(92vw,448px)] rounded-control border border-line-strong bg-surface p-5 shadow-lg"
              }, {
                default: e(() => [
                  g(m.$slots, "notifications")
                ]),
                _: 3
              })
            ]),
            _: 3
          })
        ]),
        _: 3
      }, 8, ["open"])) : p("", !0)
    ]));
  }
});
export {
  T as default
};
