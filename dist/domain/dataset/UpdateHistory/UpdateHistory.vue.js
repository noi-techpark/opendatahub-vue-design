import { defineComponent as u, openBlock as a, createElementBlock as o, toDisplayString as t, createCommentVNode as i, createElementVNode as s, createVNode as r, normalizeClass as d, Fragment as f, renderList as h, createBlock as b, resolveDynamicComponent as g, createTextVNode as l } from "vue";
import { Info as k, FileText as y, Database as _, Layers as w } from "@lucide/vue";
import c from "../../../components/data-display/Avatar/Avatar.vue.js";
const v = { class: "overflow-hidden rounded-control border border-line bg-surface" }, z = {
  key: 0,
  class: "sr-only"
}, C = { class: "flex flex-wrap items-center gap-x-3 gap-y-2 bg-surface-muted px-4 py-3.5 sm:px-5" }, L = { class: "font-bold" }, V = { class: "min-w-0 text-ink-muted" }, N = {
  key: 0,
  class: "rounded-control border border-line bg-surface px-2 py-0.5 font-mono text-caption"
}, B = { class: "ml-auto whitespace-nowrap text-ink-muted" }, D = { class: "order-1 flex items-center gap-2.5 font-bold md:order-none" }, E = { class: "order-3 col-span-2 min-w-0 break-words font-mono text-body-sm text-ink-muted md:order-none md:col-span-1" }, F = { class: "order-4 col-span-2 flex flex-wrap items-center gap-2 text-body-sm md:order-none md:col-span-1" }, T = { class: "order-2 whitespace-nowrap text-right text-body-sm text-ink-muted md:order-none" }, m = "rounded-full border border-accent px-2 py-px text-tag uppercase text-accent", j = /* @__PURE__ */ u({
  __name: "UpdateHistory",
  props: {
    latest: {},
    entries: {},
    verifiedLabel: { default: "Verified" },
    caption: {}
  },
  setup(e) {
    const p = { schema: w, data: _, licence: y, metadata: k };
    return (H, I) => (a(), o("div", v, [
      e.caption ? (a(), o("p", z, t(e.caption), 1)) : i("", !0),
      s("div", C, [
        r(c, {
          initials: e.latest.initials,
          tone: "dark",
          size: "sm",
          class: "!size-8 !text-caption"
        }, null, 8, ["initials"]),
        s("span", L, t(e.latest.author), 1),
        s("span", V, t(e.latest.message), 1),
        e.latest.hash ? (a(), o("code", N, t(e.latest.hash), 1)) : i("", !0),
        e.latest.verified ? (a(), o("span", {
          key: 1,
          class: d(m)
        }, t(e.verifiedLabel), 1)) : i("", !0),
        s("span", B, t(e.latest.time), 1)
      ]),
      s("ol", null, [
        (a(!0), o(f, null, h(e.entries, (n, x) => (a(), o("li", {
          key: x,
          class: "grid grid-cols-2 items-center gap-x-4 gap-y-1.5 border-t border-line px-4 py-3.5 sm:px-5 md:grid-cols-[132px_minmax(0,1fr)_200px_110px]"
        }, [
          s("span", D, [
            (a(), b(g(p[n.kind ?? "data"]), {
              class: "size-[18px] shrink-0",
              "aria-hidden": "true"
            })),
            l(" " + t(n.kind ?? "data"), 1)
          ]),
          s("span", E, t(n.message), 1),
          s("span", F, [
            r(c, {
              initials: n.initials,
              tone: "dark",
              size: "sm",
              class: "!size-6 !bg-ink-muted !text-2xs"
            }, null, 8, ["initials"]),
            l(" " + t(n.author) + " ", 1),
            n.verified ? (a(), o("span", {
              key: 0,
              class: d(m)
            }, t(e.verifiedLabel), 1)) : i("", !0)
          ]),
          s("span", T, t(n.time), 1)
        ]))), 128))
      ])
    ]));
  }
});
export {
  j as default
};
