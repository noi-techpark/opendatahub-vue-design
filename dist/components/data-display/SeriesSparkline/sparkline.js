import { gapPolicy as h } from "../SeriesChart/model/gaps.js";
import { gapThreshold as a, clipToRange as f, extent as u, lineRuns as d } from "../SeriesChart/model/lines.js";
const x = 60, T = (c, o, e, i) => {
  const t = h(i, a(c, e)), n = f(c, o, t);
  if (n.length === 0) return "";
  const { min: r, max: p } = u(n), l = o.to - o.from || 1, { runs: m } = d(n, t.threshold, x);
  return t.path(
    m,
    (s) => (s - o.from) / l * 100,
    (s) => p === r ? 12 : 22 - (s - r) / (p - r) * 20,
    2
  );
};
export {
  x as SPARKLINE_BUCKETS,
  T as sparklinePath
};
