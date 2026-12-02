import { computed as s } from "vue";
import { segmentAt as R } from "../model/bands.js";
import { legendText as V, formatValue as A } from "../model/labels.js";
import { useChartCursor as C } from "./useChartCursor.js";
const M = 3, j = (f, c, u) => {
  const a = (e, r) => u.value.t(e, r), g = s(() => u.value.locale), t = C(), { drawnEntries: d, lineEntries: y, segmentsOf: k, inRange: i } = f, E = s(() => i(t.value) ? c.x(t.value) : null), o = s(() => i(t.value) ? u.value.dateTime(t.value) : void 0), h = s(() => {
    const e = t.value;
    return i(e) ? y.value.flatMap((r) => {
      const n = r.policy.read(r.series.points, e), l = c.axisFor(r.series.unit);
      return n == null || l == null ? [] : [
        {
          key: r.series.key,
          style: r.style,
          x: c.x(n.held ? e : n.point.t),
          y: l.y(n.point.value)
        }
      ];
    }) : [];
  }), v = s(
    () => d.value.map((e) => ({
      key: e.series.key,
      kind: e.series.kind,
      style: e.style,
      text: V(e.series, a)
    }))
  ), x = (e, r) => {
    if (e.series.kind === "number") {
      const n = e.policy.read(e.series.points, r);
      if (n == null) return "–";
      const l = A(n.point.value, e.series.unit, g.value);
      return n.held ? a("heldValue", { value: l, time: u.value.since(n.point.t, r) }) : l;
    }
    return R(k(e), r)?.value ?? "–";
  }, m = s(() => {
    const e = t.value;
    return i(e) ? Object.fromEntries(d.value.map((r) => [r.series.key, x(r, e)])) : {};
  }), p = (e) => a("cursorValue", {
    time: e,
    readings: v.value.map(
      (r) => a("reading", {
        name: r.text.name,
        value: m.value[r.key] ?? "–"
      })
    ).join(a("separator"))
  }), T = s(() => o.value == null ? a("hint") : v.value.length > M ? o.value : p(o.value));
  return {
    cursor: t,
    cursorX: E,
    cursorTime: o,
    cursorMarks: h,
    legendEntries: v,
    readings: m,
    fullReading: p,
    valueText: T
  };
};
export {
  M as VALUE_TEXT_MAX_SERIES,
  j as useChartReadout
};
