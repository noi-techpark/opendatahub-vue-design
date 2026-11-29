import { defineComponent as c, openBlock as o, createElementBlock as a, Fragment as d, renderList as l, createElementVNode as r, normalizeClass as g, toDisplayString as t } from "vue";
const f = { class: "inline-flex gap-1" }, u = { "aria-hidden": "true" }, m = { class: "sr-only" }, x = /* @__PURE__ */ c({
  __name: "NoticeCounts",
  props: {
    errors: {},
    warnings: {},
    info: {},
    labels: { default: () => ({ errors: "errors", warnings: "warnings", info: "info notices" }) }
  },
  setup(s) {
    const n = s, i = [
      { key: "errors", letter: "E", active: "bg-danger-soft text-danger" },
      { key: "warnings", letter: "W", active: "bg-warning-soft text-warning" },
      { key: "info", letter: "I", active: "bg-surface-muted text-ink-muted" }
    ];
    return (k, y) => (o(), a("span", f, [
      (o(), a(d, null, l(i, (e) => r("span", {
        key: e.key,
        class: g([
          "inline-flex h-6 items-center gap-1 rounded-control px-1.5 text-body-sm font-bold tracking-wide",
          n[e.key] > 0 ? e.active : "bg-surface-muted text-ink-muted"
        ])
      }, [
        r("span", u, t(n[e.key]) + " " + t(e.letter), 1),
        r("span", m, t(n[e.key]) + " " + t(s.labels[e.key]), 1)
      ], 2)), 64))
    ]));
  }
});
export {
  x as default
};
