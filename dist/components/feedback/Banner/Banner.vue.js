import { defineComponent as r, openBlock as s, createElementBlock as n, createElementVNode as o, renderSlot as t, createVNode as a, unref as i, createCommentVNode as c } from "vue";
import { Info as l } from "@lucide/vue";
const d = {
  role: "status",
  class: "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-control bg-surface-muted px-4 py-3.5 text-body text-ink sm:px-5"
}, m = {
  class: "flex size-5 shrink-0 items-center justify-center self-start text-ink sm:self-center [&>svg]:size-5",
  "aria-hidden": "true"
}, f = { class: "min-w-[min(100%,16rem)] flex-1" }, p = {
  key: 0,
  class: "shrink-0"
}, k = /* @__PURE__ */ r({
  __name: "Banner",
  setup(u) {
    return (e, _) => (s(), n("div", d, [
      o("span", m, [
        t(e.$slots, "icon", {}, () => [
          a(i(l))
        ])
      ]),
      o("p", f, [
        t(e.$slots, "default")
      ]),
      e.$slots.action ? (s(), n("div", p, [
        t(e.$slots, "action")
      ])) : c("", !0)
    ]));
  }
});
export {
  k as default
};
