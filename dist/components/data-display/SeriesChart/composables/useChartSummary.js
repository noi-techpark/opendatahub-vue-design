import { computed as r } from "vue";
import { legendText as c, summarize as T, formatNumber as h, formatValue as w } from "../model/labels.js";
import { countInRange as C } from "../model/lines.js";
const z = (o, d, v, t) => {
  const n = (a, e) => t.value.t(a, e), l = r(() => t.value.locale), { drawnEntries: i, groups: f } = d, g = r(() => f.value.hidden.map((a) => c(a, n).name).join(n("separator"))), y = r(() => {
    const a = i.value.reduce((e, s) => e + C(s.series.points, o.range), 0);
    return t.value.count(
      a,
      v.lines.value.some((e) => e.decimated)
    );
  }), b = r(
    () => n("tableCaption", {
      from: t.value.dateTime(o.range.from),
      to: t.value.dateTime(o.range.to)
    })
  ), p = r(
    () => i.value.map((a) => {
      const e = T(a.series, o.range), s = c(a.series, n).name;
      if (e == null)
        return {
          key: a.series.key,
          label: s,
          count: "0",
          range: "–",
          latest: "–"
        };
      const k = a.series.kind === "number" ? a.series.unit : "", u = (m) => typeof m == "number" ? w(m, k, l.value) : m;
      return {
        key: a.series.key,
        label: s,
        count: h(e.count, l.value, 0),
        range: e.kind === "number" ? n("tableBetween", {
          min: u(e.min),
          max: u(e.max)
        }) : e.values.join(", "),
        latest: n("tableLatestAt", {
          value: u(e.latest.value),
          time: t.value.dateTime(e.latest.t)
        })
      };
    })
  );
  return { hiddenNames: g, countText: y, summaryCaption: b, summaryRows: p };
};
export {
  z as useChartSummary
};
