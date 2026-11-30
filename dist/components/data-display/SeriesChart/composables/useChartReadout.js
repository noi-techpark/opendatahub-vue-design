import { computed as s } from "vue";
import { segmentAt as R } from "../model/bands.js";
import { numberAt as f } from "../model/cursor.js";
import { legendText as b, formatValue as C } from "../model/labels.js";
import { useChartCursor as M } from "./useChartCursor.js";
const O = 3, w = (g, o, i) => {
  const u = (e, r) => i.value.t(e, r), k = s(() => i.value.locale), t = M(), { drawnEntries: v, lineEntries: y, segmentsOf: h, inRange: a } = g, x = s(() => a(t.value) ? o.x(t.value) : null), l = s(() => a(t.value) ? i.value.dateTime(t.value) : void 0), E = s(() => {
    const e = t.value;
    return a(e) ? y.value.flatMap((r) => {
      const n = f(r.series.points, e, r.threshold), p = o.axisFor(r.series.unit);
      return n == null || p == null ? [] : [
        {
          key: r.series.key,
          style: r.style,
          x: o.x(n.t),
          y: p.y(n.value)
        }
      ];
    }) : [];
  }), c = s(
    () => v.value.map((e) => ({
      key: e.series.key,
      kind: e.series.kind,
      style: e.style,
      text: b(e.series, u)
    }))
  ), T = (e, r) => {
    if (e.series.kind === "number") {
      const n = f(e.series.points, r, e.threshold);
      return n == null ? "–" : C(n.value, e.series.unit, k.value);
    }
    return R(h(e), r)?.value ?? "–";
  }, m = s(() => {
    const e = t.value;
    return a(e) ? Object.fromEntries(v.value.map((r) => [r.series.key, T(r, e)])) : {};
  }), d = (e) => u("cursorValue", {
    time: e,
    readings: c.value.map(
      (r) => u("reading", {
        name: r.text.name,
        value: m.value[r.key] ?? "–"
      })
    ).join(u("separator"))
  }), A = s(() => l.value == null ? u("hint") : c.value.length > O ? l.value : d(l.value));
  return {
    cursor: t,
    cursorX: x,
    cursorTime: l,
    cursorMarks: E,
    legendEntries: c,
    readings: m,
    fullReading: d,
    valueText: A
  };
};
export {
  O as VALUE_TEXT_MAX_SERIES,
  w as useChartReadout
};
