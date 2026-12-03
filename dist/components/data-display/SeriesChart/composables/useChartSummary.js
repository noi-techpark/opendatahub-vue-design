import { computed as n } from "vue";
import { summarize as h, formatNumber as w, formatValue as T } from "../model/labels.js";
import { countInRange as C } from "../model/lines.js";
const x = (r, v, d, a, l) => {
  const s = (t, e) => a.value.t(t, e), i = n(() => a.value.locale), { drawnEntries: c, groups: y } = v, g = n(() => y.value.hidden.map((t) => l.value.texts.get(t.key).name).join(s("separator"))), f = n(() => {
    const t = c.value.reduce((e, u) => e + C(u.series.points, r.range), 0);
    return a.value.count(
      t,
      d.lines.value.some((e) => e.decimated)
    );
  }), b = n(
    () => s("tableCaption", {
      from: a.value.dateTime(r.range.from),
      to: a.value.dateTime(r.range.to)
    })
  ), k = n(
    () => c.value.map((t) => {
      const e = h(t.series, r.range), u = l.value.texts.get(t.series.key).name;
      if (e == null)
        return {
          key: t.series.key,
          label: u,
          count: "0",
          range: "–",
          latest: "–"
        };
      const p = t.series.kind === "number" ? t.series.unit : "", o = (m) => typeof m == "number" ? T(m, p, i.value) : m;
      return {
        key: t.series.key,
        label: u,
        count: w(e.count, i.value, 0),
        range: e.kind === "number" ? s("tableBetween", {
          min: o(e.min),
          max: o(e.max)
        }) : e.values.join(", "),
        latest: s("tableLatestAt", {
          value: o(e.latest.value),
          time: a.value.dateTime(e.latest.t)
        })
      };
    })
  );
  return { hiddenNames: g, countText: f, summaryCaption: b, summaryRows: k };
};
export {
  x as useChartSummary
};
