import { computed as s } from "vue";
import { segmentAt as V } from "../model/bands.js";
import { formatValue as A } from "../model/labels.js";
import { useChartCursor as C } from "./useChartCursor.js";
const M = 3, j = (f, c, l, g) => {
  const a = (e, r) => l.value.t(e, r), y = s(() => l.value.locale), t = C(), { drawnEntries: m, lineEntries: k, segmentsOf: E, inRange: i } = f, h = s(() => i(t.value) ? c.x(t.value) : null), o = s(() => i(t.value) ? l.value.dateTime(t.value) : void 0), x = s(() => {
    const e = t.value;
    return i(e) ? k.value.flatMap((r) => {
      const n = r.policy.read(r.series.points, e), u = c.axisFor(r.series.unit);
      return n == null || u == null ? [] : [
        {
          key: r.series.key,
          style: r.style,
          x: c.x(n.held ? e : n.point.t),
          y: u.y(n.point.value)
        }
      ];
    }) : [];
  }), v = s(
    () => m.value.map((e) => ({
      key: e.series.key,
      kind: e.series.kind,
      style: e.style,
      text: g.value.texts.get(e.series.key)
    }))
  ), T = (e, r) => {
    if (e.series.kind === "number") {
      const n = e.policy.read(e.series.points, r);
      if (n == null) return "–";
      const u = A(n.point.value, e.series.unit, y.value);
      return n.held ? a("heldValue", { value: u, time: l.value.since(n.point.t, r) }) : u;
    }
    return V(E(e), r)?.value ?? "–";
  }, d = s(() => {
    const e = t.value;
    return i(e) ? Object.fromEntries(m.value.map((r) => [r.series.key, T(r, e)])) : {};
  }), p = (e) => a("cursorValue", {
    time: e,
    readings: v.value.map(
      (r) => a("reading", {
        name: r.text.name,
        value: d.value[r.key] ?? "–"
      })
    ).join(a("separator"))
  }), R = s(() => o.value == null ? a("hint") : v.value.length > M ? o.value : p(o.value));
  return {
    cursor: t,
    cursorX: h,
    cursorTime: o,
    cursorMarks: x,
    legendEntries: v,
    readings: d,
    fullReading: p,
    valueText: R
  };
};
export {
  M as VALUE_TEXT_MAX_SERIES,
  j as useChartReadout
};
