import { computed as t } from "vue";
import { bandSegments as b } from "../model/bands.js";
import { chartState as y } from "../model/labels.js";
import { createArrayMemo as o, finiteNumbers as k, finiteTimes as M, gapThreshold as S, clipToRange as $ } from "../model/lines.js";
import { groupByUnit as E } from "../model/scales.js";
import { seriesStyle as R } from "../model/seriesStyle.js";
const K = (n) => {
  const c = o(), g = o(), d = o(), r = t(
    () => n.series.map((e, v) => {
      const l = c(e.points, `${e.period}|${e.points.length}`, () => {
        const m = e.kind === "number" ? k(e.points) : M(e.points);
        return { points: m, threshold: S(m, e.period) };
      });
      return {
        series: { ...e, points: l.points },
        style: R(e.styleIndex ?? v),
        threshold: l.threshold
      };
    })
  ), u = t(
    () => y({
      series: r.value.map((e) => e.series),
      range: n.range,
      loading: n.loading ?? !1,
      error: n.error
    })
  ), a = t(() => E(r.value.map((e) => e.series).filter((e) => e.kind === "number"))), f = (e) => e.series.kind === "string" || a.value.units.includes(e.series.unit), s = t(() => r.value.filter(f)), p = t(() => s.value.filter((e) => e.series.kind === "number")), h = t(() => s.value.filter((e) => e.series.kind === "string")), i = t(() => `${n.range.from}|${n.range.to}`);
  return {
    state: u,
    groups: a,
    drawnEntries: s,
    lineEntries: p,
    bandEntries: h,
    rangeKey: i,
    clipped: (e) => g(e.series.points, i.value, () => $(e.series.points, n.range, e.threshold)),
    segmentsOf: (e) => d(e.series.points, i.value, () => b(e.series.points, e.series.period, n.range)),
    inRange: (e) => e != null && e >= n.range.from && e <= n.range.to
  };
};
export {
  K as useChartSeries
};
