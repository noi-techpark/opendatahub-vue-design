import { computed as t } from "vue";
import { bandSegments as v } from "../model/bands.js";
import { chartState as b } from "../model/labels.js";
import { gapPolicy as k } from "../model/gaps.js";
import { createArrayMemo as o, finiteNumbers as $, finiteTimes as M, gapThreshold as S, clipToRange as w } from "../model/lines.js";
import { groupByUnit as E } from "../model/scales.js";
import { seriesStyle as R } from "../model/seriesStyle.js";
const P = (n) => {
  const c = o(), g = o(), d = o(), i = t(
    () => n.series.map((e, y) => {
      const l = c(e.points, `${e.period}|${e.points.length}`, () => {
        const m = e.kind === "number" ? $(e.points) : M(e.points);
        return { points: m, threshold: S(m, e.period) };
      });
      return {
        series: { ...e, points: l.points },
        style: R(e.styleIndex ?? y),
        policy: k(n.gaps, l.threshold)
      };
    })
  ), u = t(
    () => b({
      series: i.value.map((e) => e.series),
      range: n.range,
      loading: n.loading ?? !1,
      error: n.error
    })
  ), a = t(() => E(i.value.map((e) => e.series).filter((e) => e.kind === "number"))), p = (e) => e.series.kind === "string" || a.value.units.includes(e.series.unit), r = t(() => i.value.filter(p)), f = t(() => r.value.filter((e) => e.series.kind === "number")), h = t(() => r.value.filter((e) => e.series.kind === "string")), s = t(() => `${n.range.from}|${n.range.to}|${n.gaps}`);
  return {
    state: u,
    groups: a,
    drawnEntries: r,
    lineEntries: f,
    bandEntries: h,
    drawKey: s,
    clipped: (e) => g(e.series.points, s.value, () => w(e.series.points, n.range, e.policy)),
    segmentsOf: (e) => d(e.series.points, s.value, () => v(e.series.points, e.series.period, n.range, e.policy.threshold)),
    inRange: (e) => e != null && e >= n.range.from && e <= n.range.to
  };
};
export {
  P as useChartSeries
};
