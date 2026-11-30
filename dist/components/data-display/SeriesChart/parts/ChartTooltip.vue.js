import { defineComponent as d, openBlock as a, createElementBlock as i, createElementVNode as n, toDisplayString as s, Fragment as r, renderList as c, createVNode as m, unref as l } from "vue";
import { fill as o } from "../model/text.js";
import u from "../../SeriesSwatch/SeriesSwatch.vue.js";
const h = ["data-side"], f = { class: "font-semibold tabular-nums" }, p = { class: "min-w-0 truncate" }, k = { class: "shrink-0 whitespace-nowrap" }, V = /* @__PURE__ */ d({
  __name: "ChartTooltip",
  props: {
    entries: {},
    readings: {},
    time: {},
    side: {},
    withDetail: {},
    withValue: {}
  },
  setup(t) {
    return (x, w) => (a(), i("div", {
      class: "pointer-events-none absolute z-10 flex max-w-[min(20rem,65%)] flex-col gap-0.5 rounded-inner border border-line bg-surface px-2 py-1.5 text-caption shadow-md",
      "data-side": t.side,
      "aria-hidden": "true",
      "data-testid": "chart-tooltip"
    }, [
      n("p", f, s(t.time), 1),
      (a(!0), i(r, null, c(t.entries, (e) => (a(), i("p", {
        key: e.key,
        class: "flex min-w-0 items-center gap-1.5",
        "data-testid": "chart-tooltip-reading"
      }, [
        m(u, {
          kind: e.kind,
          look: e.style
        }, null, 8, ["kind", "look"]),
        n("span", p, s(e.text.label), 1),
        n("span", k, s(e.text.detail ? l(o)(t.withDetail, {
          detail: e.text.detail,
          value: t.readings[e.key] ?? "–"
        }) : l(o)(t.withValue, { value: t.readings[e.key] ?? "–" })), 1)
      ]))), 128))
    ], 8, h));
  }
});
export {
  V as default
};
