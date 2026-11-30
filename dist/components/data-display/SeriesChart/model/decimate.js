const M = (h, d) => {
  const l = h.filter((t) => Number.isFinite(t.value) && Number.isFinite(t.t)), o = l.length, f = Math.max(1, Math.floor(d));
  if (o <= f * 2)
    return { points: l, total: o, decimated: !1 };
  const c = f - 1, u = (o - 2) / c, n = (t) => l[t], a = [n(0)];
  for (let t = 0; t < c; t++) {
    const r = 1 + Math.floor(t * u), m = t === c - 1 ? o - 1 : 1 + Math.floor((t + 1) * u);
    let i = r, s = r;
    for (let e = r + 1; e < m; e++)
      n(e).value < n(i).value && (i = e), n(e).value > n(s).value && (s = e);
    const p = i === s ? [i] : i < s ? [i, s] : [s, i];
    for (const e of p) a.push(n(e));
  }
  return a.push(n(o - 1)), { points: a, total: o, decimated: a.length < o };
};
export {
  M as decimateMinMax
};
