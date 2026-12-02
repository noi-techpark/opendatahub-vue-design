import { gapThreshold as h, clipToRange as a, extent as m, lineRuns as u, linePath as f, interpolate as d } from "../SeriesChart/model/lines.js";
const x = 60, R = (s, t, c) => {
  const r = h(s, c), n = a(s, t, { threshold: r, valueBetween: d });
  if (n.length === 0) return "";
  const { min: e, max: l } = m(n), i = t.to - t.from || 1, { runs: p } = u(n, r, x);
  return f(
    p,
    (o) => (o - t.from) / i * 100,
    (o) => l === e ? 12 : 22 - (o - e) / (l - e) * 20,
    2
  );
};
export {
  x as SPARKLINE_BUCKETS,
  R as sparklinePath
};
