import { defineComponent as C, ref as _, openBlock as n, createElementBlock as i, createElementVNode as o, Fragment as w, renderList as x, toDisplayString as m, createCommentVNode as L, renderSlot as z, createVNode as r, normalizeClass as f, withCtx as v, unref as p } from "vue";
import { ChevronUp as D, ChevronDown as $ } from "@lucide/vue";
import h from "../../actions/IconButton/IconButton.vue.js";
const N = ["aria-label"], S = { class: "min-w-0 basis-full sm:basis-0 sm:flex-1" }, U = { class: "truncate text-body font-semibold" }, V = {
  key: 0,
  class: "truncate text-body-sm text-ink-muted"
}, B = { class: "ml-auto flex shrink-0" }, E = {
  class: "sr-only",
  role: "status",
  "aria-live": "polite"
}, R = /* @__PURE__ */ C({
  __name: "ReorderList",
  props: {
    items: {},
    label: {},
    moveUpLabel: { default: "Move {label} up" },
    moveDownLabel: { default: "Move {label} down" },
    movedText: { default: "{label} moved to position {position} of {total}." }
  },
  emits: ["move"],
  setup(t, { emit: g }) {
    const c = t, y = g, b = _(""), d = (a, s) => a.replace(/\{(\w+)\}/g, (l, e) => String(s[e] ?? ""));
    function u(a, s, l) {
      const e = s + l;
      e < 0 || e >= c.items.length || (y("move", a.id, e), b.value = d(c.movedText, { label: a.label, position: e + 1, total: c.items.length }));
    }
    return (a, s) => (n(), i("div", null, [
      o("ol", {
        "aria-label": t.label,
        class: "divide-y divide-line rounded-control border border-line bg-surface"
      }, [
        (n(!0), i(w, null, x(t.items, (l, e) => (n(), i("li", {
          key: l.id,
          class: "flex flex-wrap items-center gap-x-2 gap-y-1.5 px-3 py-2"
        }, [
          o("div", S, [
            o("p", U, m(l.label), 1),
            l.description ? (n(), i("p", V, m(l.description), 1)) : L("", !0)
          ]),
          z(a.$slots, "actions", {
            item: l,
            index: e
          }),
          o("span", B, [
            r(h, {
              label: d(t.moveUpLabel, { label: l.label }),
              size: "md",
              class: f({ "pointer-events-none opacity-40": e === 0 }),
              "aria-disabled": e === 0,
              onClick: (k) => u(l, e, -1)
            }, {
              default: v(() => [
                r(p(D), {
                  class: "size-4",
                  "aria-hidden": "true"
                })
              ]),
              _: 1
            }, 8, ["label", "class", "aria-disabled", "onClick"]),
            r(h, {
              label: d(t.moveDownLabel, { label: l.label }),
              size: "md",
              class: f({ "pointer-events-none opacity-40": e === t.items.length - 1 }),
              "aria-disabled": e === t.items.length - 1,
              onClick: (k) => u(l, e, 1)
            }, {
              default: v(() => [
                r(p($), {
                  class: "size-4",
                  "aria-hidden": "true"
                })
              ]),
              _: 1
            }, 8, ["label", "class", "aria-disabled", "onClick"])
          ])
        ]))), 128))
      ], 8, N),
      o("p", E, m(b.value), 1)
    ]));
  }
});
export {
  R as default
};
