import { gapThreshold as d } from "./lines.js";
const p = (n, o, t) => {
  const c = d(n, o), e = [];
  for (let l = 0; l < n.length; l++) {
    const f = n[l];
    if (f == null) continue;
    const { t: a, value: h } = f, r = n[l + 1], i = r != null && r.t - a <= c ? r.t : a + o * 1e3, u = Math.max(a, t.from), m = Math.min(i, t.to);
    if (m <= u) continue;
    const s = e[e.length - 1];
    s != null && s.value === h && s.to === u ? s.to = m : e.push({ from: u, to: m, value: h });
  }
  return e;
}, v = (n) => {
  const o = [...new Set(n.map((t) => t.value))].sort();
  return new Map(o.map((t, c) => [t, c]));
}, x = (n, o, t) => n >= o.length * t + 8, b = (n, o) => n.find((t) => t.from <= o && o < t.to) ?? n.find((t) => t.to === o);
export {
  p as bandSegments,
  v as bandTintIndex,
  x as labelFits,
  b as segmentAt
};
