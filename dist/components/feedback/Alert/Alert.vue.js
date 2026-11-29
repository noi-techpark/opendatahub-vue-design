import { defineComponent as d, computed as g, openBlock as t, createElementBlock as n, normalizeClass as s, createBlock as u, resolveDynamicComponent as f, createElementVNode as m, toDisplayString as b, createCommentVNode as x, renderSlot as C } from "vue";
import { CircleAlert as k, TriangleAlert as p, CircleCheck as h, Info as w } from "@lucide/vue";
const y = ["role"], v = { class: "min-w-0 flex-1" }, A = {
  key: 0,
  class: "font-bold"
}, E = /* @__PURE__ */ d({
  __name: "Alert",
  props: {
    tone: { default: "info" },
    title: {}
  },
  setup(e) {
    const o = e, r = { info: w, success: h, warning: p, danger: k }, c = {
      info: "border-line bg-surface",
      success: "border-success bg-success-soft",
      warning: "border-warning bg-warning-soft",
      danger: "border-danger bg-danger-soft"
    }, a = {
      info: "text-ink",
      success: "text-success",
      warning: "text-warning",
      danger: "text-danger"
    }, l = g(() => o.tone === "danger" ? "alert" : "status");
    return (i, B) => (t(), n("div", {
      role: l.value,
      class: s(["flex items-start gap-3 rounded-control border px-4 py-3.5 text-body text-ink", c[e.tone]])
    }, [
      (t(), u(f(r[e.tone]), {
        class: s(["mt-px size-5 shrink-0", a[e.tone]]),
        "aria-hidden": "true"
      }, null, 8, ["class"])),
      m("div", v, [
        e.title ? (t(), n("p", A, b(e.title), 1)) : x("", !0),
        C(i.$slots, "default")
      ])
    ], 10, y));
  }
});
export {
  E as default
};
