import { defineComponent as m, useModel as p, computed as b, openBlock as n, createElementBlock as a, createElementVNode as s, Fragment as f, renderList as h, normalizeStyle as x, normalizeClass as g, unref as y, createTextVNode as v, toDisplayString as r, createCommentVNode as k, mergeModels as w } from "vue";
import { focusRing as M } from "../../../utils/classes.js";
const $ = ["aria-label"], L = ["aria-pressed", "aria-label", "onClick"], C = {
  class: "absolute left-full top-1/2 ml-1.5 -translate-y-1/2 whitespace-nowrap rounded-inner bg-surface px-1 text-caption font-normal text-ink",
  "aria-hidden": "true"
}, N = { class: "absolute bottom-3 right-3 text-eyebrow uppercase text-ink-muted" }, V = {
  key: 0,
  class: "mt-3 text-body-sm text-ink-muted"
}, _ = /* @__PURE__ */ m({
  __name: "MapPanel",
  props: /* @__PURE__ */ w({
    areas: {},
    placeholderLabel: { default: "Map · wireframe" },
    caption: {},
    areaLabel: { default: "locations" }
  }, {
    selected: {},
    selectedModifiers: {}
  }),
  emits: ["update:selected"],
  setup(t) {
    const c = t, l = p(t, "selected"), d = b(() => Math.max(1, ...c.areas.map((o) => o.count)));
    function i(o) {
      return Math.round(22 + 32 * Math.sqrt(o / d.value));
    }
    function u(o) {
      l.value = l.value === o ? void 0 : o;
    }
    return (o, z) => (n(), a("div", null, [
      s("div", {
        class: "relative aspect-[351/620] min-h-[360px] w-full md:aspect-video xl:aspect-[351/620] overflow-hidden rounded-control border border-line-strong/20 bg-surface-muted",
        role: "group",
        "aria-label": t.placeholderLabel
      }, [
        (n(!0), a(f, null, h(t.areas, (e) => (n(), a("button", {
          key: e.id,
          type: "button",
          "aria-pressed": l.value === e.id,
          "aria-label": `${e.label}: ${e.count} ${t.areaLabel}`,
          class: g([
            "group absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-1.5 border-ink text-body-sm font-bold transition-colors",
            l.value === e.id ? "bg-ink text-primary-on" : "bg-surface hover:bg-surface-muted",
            "pointer-coarse:min-h-touch pointer-coarse:min-w-touch",
            y(M)
          ]),
          style: x({
            left: `${e.x}%`,
            top: `${e.y}%`,
            width: `${i(e.count)}px`,
            height: `${i(e.count)}px`
          }),
          onClick: (B) => u(e.id)
        }, [
          v(r(e.count) + " ", 1),
          s("span", C, r(e.label), 1)
        ], 14, L))), 128)),
        s("p", N, r(t.placeholderLabel), 1)
      ], 8, $),
      t.caption ? (n(), a("p", V, r(t.caption), 1)) : k("", !0)
    ]));
  }
});
export {
  _ as default
};
