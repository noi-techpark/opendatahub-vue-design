import { defineComponent as l, openBlock as a, createElementBlock as i, createElementVNode as o, toDisplayString as n, Fragment as r, renderList as c, createVNode as m, unref as s, createCommentVNode as u } from "vue";
import { fill as d } from "../model/text.js";
import h from "../../SeriesSwatch/SeriesSwatch.vue.js";
const f = ["data-side"], k = { class: "font-semibold tabular-nums" }, x = { class: "min-w-0 truncate" }, p = { class: "shrink-0 whitespace-nowrap" }, w = {
  key: 0,
  class: "text-ink-muted",
  "data-testid": "chart-tooltip-more"
}, D = /* @__PURE__ */ l({
  __name: "ChartTooltip",
  props: {
    entries: {},
    readings: {},
    time: {},
    side: {},
    withDetail: {},
    withValue: {},
    more: {}
  },
  setup(e) {
    return (g, b) => (a(), i("div", {
      class: "pointer-events-none absolute z-10 flex max-w-[min(20rem,65%)] flex-col gap-0.5 rounded-inner border border-line bg-surface px-2 py-1.5 text-caption shadow-md",
      "data-side": e.side,
      "aria-hidden": "true",
      "data-testid": "chart-tooltip"
    }, [
      o("p", k, n(e.time), 1),
      (a(!0), i(r, null, c(e.entries, (t) => (a(), i("p", {
        key: t.key,
        class: "flex min-w-0 items-center gap-1.5",
        "data-testid": "chart-tooltip-reading"
      }, [
        m(h, {
          kind: t.kind,
          look: t.style
        }, null, 8, ["kind", "look"]),
        o("span", x, n(t.text.label), 1),
        o("span", p, n(t.text.detail ? s(d)(e.withDetail, {
          detail: t.text.detail,
          value: e.readings[t.key] ?? "–"
        }) : s(d)(e.withValue, { value: e.readings[t.key] ?? "–" })), 1)
      ]))), 128)),
      e.more ? (a(), i("p", w, n(e.more), 1)) : u("", !0)
    ], 8, f));
  }
});
export {
  D as default
};
