import { computed as n } from "vue";
import { bandTintIndex as Z, labelFits as j } from "../model/bands.js";
import { formatTick as q, unitName as z } from "../model/labels.js";
import { extent as J, createArrayMemo as Q, countInRange as V, lowerBound as X, lineRuns as tt } from "../model/lines.js";
import { niceScale as et, alignedScale as nt, withHeadroom as at, floorAtZero as ot } from "../model/scales.js";
import { bandTint as lt } from "../model/seriesStyle.js";
import { timeTicks as st } from "../model/timeTicks.js";
const ut = 20, it = 200, I = ut + 18, rt = 2, ct = 6, mt = 7.2, vt = 7.5, Tt = (l, T, L, g) => {
  const w = (e, t) => g.value.t(e, t), E = n(() => g.value.locale), { groups: b, lineEntries: k, bandEntries: f, clipped: p, segmentsOf: N, drawKey: O } = T, F = Q(), _ = n(() => Math.max(240, Math.round(L.value))), x = n(() => b.value.units.length > 0), H = n(() => T.inRange(l.now) && l.now < l.range.to), d = n(() => x.value || H.value ? 22 : 4), c = n(() => x.value ? it : 0), G = n(() => Math.max(2, Math.floor(c.value / 45))), y = n(() => {
    let e = 0;
    return b.value.units.map((t, a) => {
      const u = k.value.filter((h) => h.series.unit === t).flatMap(p), { min: o, max: i } = J(u), s = at(ot(o, i), i), r = a === 0 ? et(s.min, s.max, G.value) : nt(s.min, s.max, e);
      e = r.ticks.length - 1;
      const Y = r.hi - r.lo || 1;
      return {
        unit: t,
        name: z(t, w),
        side: a === 0 ? "left" : "right",
        scale: r,
        labels: r.ticks.map((h) => q(h, r.step, E.value)),
        y: (h) => d.value + c.value - (h - r.lo) / Y * c.value
      };
    });
  }), P = (e) => {
    const t = y.value.find((u) => u.side === e);
    if (t == null) return 12;
    const a = Math.max(t.name.length, ...t.labels.map((u) => u.length));
    return Math.max(28, Math.ceil(a * mt) + 12);
  }, M = n(() => P("left")), R = n(() => P("right")), v = n(() => Math.max(1, _.value - M.value - R.value)), A = n(() => d.value + c.value + (x.value ? 18 : 14)), C = n(
    () => f.value.length === 0 ? d.value + c.value : A.value + f.value.length * I - 14
  ), K = n(() => C.value + 22), m = (e) => M.value + (e - l.range.from) / Math.max(1, l.range.to - l.range.from) * v.value, S = (e) => y.value.find((t) => t.unit === e), B = (e, t) => {
    const a = e.series.points;
    return !e.policy.dots || t || V(a, l.range) > v.value / ct ? [] : a.slice(X(a, l.range.from), X(a, l.range.to + 1));
  }, W = n(() => {
    const e = Math.max(10, Math.floor(v.value / rt));
    return k.value.map((t) => {
      const a = S(t.series.unit), { runs: u, decimated: o } = F(
        t.series.points,
        `${O.value}|${e}`,
        () => tt(p(t), t.policy.threshold, e)
      ), i = a ? B(t, o).map((s) => ({ x: m(s.t), y: a.y(s.value) })) : [];
      return {
        key: t.series.key,
        style: t.style,
        decimated: o,
        d: a ? t.policy.path(u, m, a.y) : "",
        dots: i
      };
    });
  }), $ = n(
    () => f.value.map((e, t) => {
      const a = N(e), u = Z(a);
      return {
        key: e.series.key,
        label: e.series.label,
        y: A.value + t * I,
        segments: a.map((o) => {
          const i = m(o.from), s = Math.max(1, m(o.to) - i);
          return {
            ...o,
            x: i,
            width: s,
            tint: lt(u.get(o.value) ?? 0),
            labelled: j(s, o.value, vt),
            title: w("bandSpan", {
              value: o.value,
              from: g.value.dateTime(o.from),
              to: g.value.dateTime(o.to)
            })
          };
        })
      };
    })
  ), D = n(() => st(l.range, v.value, E.value)), U = n(() => H.value && l.now != null ? m(l.now) : null);
  return {
    width: _,
    height: K,
    top: d,
    axisY: C,
    ml: M,
    mr: R,
    plotW: v,
    plotH: c,
    x: m,
    axes: y,
    axisFor: S,
    lines: W,
    lanes: $,
    ticks: D,
    nowX: U
  };
};
export {
  ut as LANE_HEIGHT,
  Tt as useChartLayout
};
