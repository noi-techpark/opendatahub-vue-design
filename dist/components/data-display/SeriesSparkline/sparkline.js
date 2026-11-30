import { gapThreshold as p, clipToRange as m, extent as a, lineRuns as f, linePath as u } from "../SeriesChart/model/lines.js";
const d = 60, P = (e, t, l) => {
  const r = p(e, l), n = m(e, t, r);
  if (n.length === 0) return "";
  const { min: o, max: c } = a(n), h = t.to - t.from || 1, { runs: i } = f(n, r, d);
  return u(
    i,
    (s) => (s - t.from) / h * 100,
    (s) => c === o ? 12 : 22 - (s - o) / (c - o) * 20,
    2
  );
};
export {
  d as SPARKLINE_BUCKETS,
  P as sparklinePath
};
