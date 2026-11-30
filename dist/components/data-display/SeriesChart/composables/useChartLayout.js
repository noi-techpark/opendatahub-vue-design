import { computed as t } from "vue";
import { bandTintIndex as Y, labelFits as Z } from "../model/bands.js";
import { formatTick as j, unitName as q } from "../model/labels.js";
import { extent as z, linePath as D, createArrayMemo as J, lineRuns as Q } from "../model/lines.js";
import { niceScale as V, alignedScale as ee, floorAtZero as te } from "../model/scales.js";
import { bandTint as ne } from "../model/seriesStyle.js";
import { timeTicks as ae } from "../model/timeTicks.js";
const le = 20, oe = 200, R = le + 18, se = 2, ue = 7.2, re = 7.5, de = (o, y, X, h) => {
  const b = (n, e) => h.value.t(n, e), k = t(() => h.value.locale), { groups: p, lineEntries: E, bandEntries: d, clipped: w, segmentsOf: I, rangeKey: N } = y, F = J(), _ = t(() => Math.max(240, Math.round(X.value))), M = t(() => p.value.units.length > 0), H = t(() => y.inRange(o.now) && o.now < o.range.to), g = t(() => M.value || H.value ? 22 : 4), r = t(() => M.value ? oe : 0), G = t(() => Math.max(2, Math.floor(r.value / 45))), x = t(() => {
    let n = 0;
    return p.value.units.map((e, l) => {
      const s = E.value.filter((v) => v.series.unit === e).flatMap(w), { min: a, max: i } = z(s), m = te(a, i), u = l === 0 ? V(m, i, G.value) : ee(m, i, n);
      n = u.ticks.length - 1;
      const U = u.hi - u.lo || 1;
      return {
        unit: e,
        name: q(e, b),
        side: l === 0 ? "left" : "right",
        scale: u,
        labels: u.ticks.map((v) => j(v, u.step, k.value)),
        y: (v) => g.value + r.value - (v - u.lo) / U * r.value
      };
    });
  }), P = (n) => {
    const e = x.value.find((s) => s.side === n);
    if (e == null) return 12;
    const l = Math.max(e.name.length, ...e.labels.map((s) => s.length));
    return Math.max(28, Math.ceil(l * ue) + 12);
  }, T = t(() => P("left")), A = t(() => P("right")), f = t(() => Math.max(1, _.value - T.value - A.value)), C = t(() => g.value + r.value + (M.value ? 18 : 14)), S = t(
    () => d.value.length === 0 ? g.value + r.value : C.value + d.value.length * R - 14
  ), K = t(() => S.value + 22), c = (n) => T.value + (n - o.range.from) / Math.max(1, o.range.to - o.range.from) * f.value, L = (n) => x.value.find((e) => e.unit === n), O = t(() => {
    const n = Math.max(10, Math.floor(f.value / se));
    return E.value.map((e) => {
      const l = L(e.series.unit), { runs: s, decimated: a } = F(
        e.series.points,
        `${N.value}|${n}`,
        () => Q(w(e), e.threshold, n)
      );
      return {
        key: e.series.key,
        style: e.style,
        decimated: a,
        d: l ? D(s, c, l.y) : ""
      };
    });
  }), W = t(
    () => d.value.map((n, e) => {
      const l = I(n), s = Y(l);
      return {
        key: n.series.key,
        label: n.series.label,
        y: C.value + e * R,
        segments: l.map((a) => {
          const i = c(a.from), m = Math.max(1, c(a.to) - i);
          return {
            ...a,
            x: i,
            width: m,
            tint: ne(s.get(a.value) ?? 0),
            labelled: Z(m, a.value, re),
            title: b("bandSpan", {
              value: a.value,
              from: h.value.dateTime(a.from),
              to: h.value.dateTime(a.to)
            })
          };
        })
      };
    })
  ), $ = t(() => ae(o.range, f.value, k.value)), B = t(() => H.value && o.now != null ? c(o.now) : null);
  return {
    width: _,
    height: K,
    top: g,
    axisY: S,
    ml: T,
    mr: A,
    plotW: f,
    plotH: r,
    x: c,
    axes: x,
    axisFor: L,
    lines: O,
    lanes: W,
    ticks: $,
    nowX: B
  };
};
export {
  le as LANE_HEIGHT,
  de as useChartLayout
};
