const h = (n, e, t, c) => {
  const o = [];
  for (let l = 0; l < n.length; l++) {
    const m = n[l];
    if (m == null) continue;
    const { t: a, value: r } = m, u = n[l + 1], d = u != null && u.t - a <= c ? u.t : a + e * 1e3, i = Math.max(a, t.from), f = Math.min(d, t.to);
    if (f <= i) continue;
    const s = o[o.length - 1];
    s != null && s.value === r && s.to === i ? s.to = f : o.push({ from: i, to: f, value: r });
  }
  return o;
}, g = (n) => {
  const e = [...new Set(n.map((t) => t.value))].sort();
  return new Map(e.map((t, c) => [t, c]));
}, p = (n, e, t) => n >= e.length * t + 8, v = (n, e) => n.find((t) => t.from <= e && e < t.to) ?? n.find((t) => t.to === e);
export {
  h as bandSegments,
  g as bandTintIndex,
  p as labelFits,
  v as segmentAt
};
