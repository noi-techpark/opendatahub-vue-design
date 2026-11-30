import { defineComponent as r, openBlock as a, createElementBlock as i, createElementVNode as n, toDisplayString as s, Fragment as d, renderList as c, createVNode as m, unref as l } from "vue";
import { fill as o } from "../model/text.js";
import u from "./ChartSwatch.vue.js";
const h = ["data-side"], f = { class: "font-semibold tabular-nums" }, p = { class: "min-w-0 truncate" }, x = { class: "shrink-0 whitespace-nowrap" }, V = /* @__PURE__ */ r({
  __name: "ChartTooltip",
  props: {
    entries: {},
    readings: {},
    time: {},
    side: {},
    withDetail: {},
    withValue: {}
  },
  setup(e) {
    return (w, g) => (a(), i("div", {
      class: "pointer-events-none absolute z-10 flex max-w-[min(20rem,65%)] flex-col gap-0.5 rounded-inner border border-line bg-surface px-2 py-1.5 text-caption shadow-md",
      "data-side": e.side,
      "aria-hidden": "true",
      "data-testid": "chart-tooltip"
    }, [
      n("p", f, s(e.time), 1),
      (a(!0), i(d, null, c(e.entries, (t) => (a(), i("p", {
        key: t.key,
        class: "flex min-w-0 items-center gap-1.5",
        "data-testid": "chart-tooltip-reading"
      }, [
        m(u, { entry: t }, null, 8, ["entry"]),
        n("span", p, s(t.text.label), 1),
        n("span", x, s(t.text.detail ? l(o)(e.withDetail, {
          detail: t.text.detail,
          value: e.readings[t.key] ?? "–"
        }) : l(o)(e.withValue, { value: e.readings[t.key] ?? "–" })), 1)
      ]))), 128))
    ], 8, h));
  }
});
export {
  V as default
};
