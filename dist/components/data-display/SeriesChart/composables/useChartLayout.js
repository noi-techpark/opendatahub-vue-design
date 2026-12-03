import { computed as n } from "vue";
import { bandTintIndex as z, labelFits as J } from "../model/bands.js";
import { formatTick as Q } from "../model/labels.js";
import { extent as V, createArrayMemo as tt, countInRange as et, lowerBound as O, lineRuns as nt } from "../model/lines.js";
import { niceScale as at, alignedScale as ot, withHeadroom as lt, floorAtZero as st } from "../model/scales.js";
import { bandTint as ut } from "../model/seriesStyle.js";
import { timeTicks as ct } from "../model/timeTicks.js";
const rt = 20, it = 200, mt = 96, N = 22, vt = 18, ht = 14, ft = 14, R = rt + 18, dt = 2, gt = 6, Tt = 7.2, _t = 7.5, Pt = (o, M, y, d) => {
  const X = (e, t) => d.value.t(e, t), E = n(() => d.value.locale), { groups: w, lineEntries: H, bandEntries: g, clipped: A, segmentsOf: C, drawKey: W } = M, F = tt(), P = n(() => Math.max(240, Math.round(y.width.value))), T = n(() => w.value.units.length > 0), b = n(() => M.inRange(o.now) && o.now < o.range.to), v = n(() => T.value || b.value ? 22 : 4), I = n(() => T.value ? vt : ht), L = n(() => g.value.length === 0 ? 0 : I.value + g.value.length * R - ft), i = n(() => T.value ? o.fill ? Math.max(mt, Math.floor(y.height.value - v.value - L.value - N)) : it : 0), K = n(() => Math.max(2, Math.floor(i.value / 45))), _ = n(() => {
    let e = 0;
    return w.value.units.map((t, a) => {
      const u = H.value.filter((f) => f.series.unit === t).flatMap(A), { min: l, max: c } = V(u), s = lt(st(l, c), c), r = a === 0 ? at(s.min, s.max, K.value) : ot(s.min, s.max, e);
      e = r.ticks.length - 1;
      const q = r.hi - r.lo || 1;
      return {
        unit: t,
        name: t,
        side: a === 0 ? "left" : "right",
        scale: r,
        labels: r.ticks.map((f) => Q(f, r.step, E.value)),
        y: (f) => v.value + i.value - (f - r.lo) / q * i.value
      };
    });
  }), k = (e) => {
    const t = _.value.find((u) => u.side === e);
    if (t == null) return 12;
    const a = Math.max(t.name.length, ...t.labels.map((u) => u.length));
    return Math.max(28, Math.ceil(a * Tt) + 12);
  }, x = n(() => k("left")), S = n(() => k("right")), h = n(() => Math.max(1, P.value - x.value - S.value)), B = n(() => v.value + i.value + I.value), p = n(() => v.value + i.value + L.value), U = n(() => p.value + N), m = (e) => x.value + (e - o.range.from) / Math.max(1, o.range.to - o.range.from) * h.value, G = (e) => _.value.find((t) => t.unit === e), $ = (e, t) => {
    const a = e.series.points;
    return !(o.dots ?? e.policy.dots) || t || et(a, o.range) > h.value / gt ? [] : a.slice(O(a, o.range.from), O(a, o.range.to + 1));
  }, D = n(() => {
    const e = Math.max(10, Math.floor(h.value / dt));
    return H.value.map((t) => {
      const a = G(t.series.unit), { runs: u, decimated: l } = F(
        t.series.points,
        `${W.value}|${e}`,
        () => nt(A(t), t.policy.threshold, e)
      ), c = a ? $(t, l).map((s) => ({ x: m(s.t), y: a.y(s.value) })) : [];
      return {
        key: t.series.key,
        style: t.style,
        decimated: l,
        d: a ? t.policy.path(u, m, a.y) : "",
        dots: c
      };
    });
  }), Y = n(
    () => g.value.map((e, t) => {
      const a = C(e), u = z(a);
      return {
        key: e.series.key,
        label: e.series.label,
        y: B.value + t * R,
        segments: a.map((l) => {
          const c = m(l.from), s = Math.max(1, m(l.to) - c);
          return {
            ...l,
            x: c,
            width: s,
            tint: ut(u.get(l.value) ?? 0),
            labelled: J(s, l.value, _t),
            title: X("bandSpan", {
              value: l.value,
              from: d.value.dateTime(l.from),
              to: d.value.dateTime(l.to)
            })
          };
        })
      };
    })
  ), Z = n(() => ct(o.range, h.value, E.value)), j = n(() => b.value && o.now != null ? m(o.now) : null);
  return {
    width: P,
    height: U,
    top: v,
    axisY: p,
    ml: x,
    mr: S,
    plotW: h,
    plotH: i,
    x: m,
    axes: _,
    axisFor: G,
    lines: D,
    lanes: Y,
    ticks: Z,
    nowX: j
  };
};
export {
  rt as LANE_HEIGHT,
  mt as MIN_PLOT_HEIGHT,
  Pt as useChartLayout
};
