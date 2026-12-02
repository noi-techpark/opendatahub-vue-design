const M = (o) => {
  for (let t = 0; t < 12; t++) {
    const n = o * 10 ** t;
    if (Math.abs(n - Math.round(n)) < 1e-9 * n) return t;
  }
  return 12;
}, l = [1, 2, 2.5, 5, 10], f = { lo: 0, hi: 1, step: 0.5, ticks: [0, 0.5, 1] }, h = (o, t, n) => {
  const e = M(t), s = (r) => Number(r.toFixed(e)), c = Array.from({ length: n + 1 }, (r, u) => s(o + u * t));
  return { lo: c[0], hi: c[n], step: t, ticks: c };
}, d = (o, t) => {
  if (o !== t) return { min: o, max: t };
  const n = o === 0 ? 1 : Math.abs(o) * 0.1;
  return { min: o - n, max: t + n };
}, b = (o, t, n) => {
  if (!Number.isFinite(o) || !Number.isFinite(t) || o > t)
    return f;
  const e = d(o, t), s = (e.max - e.min) / Math.max(1, n);
  if (!Number.isFinite(s) || s <= 0) return f;
  const c = 10 ** Math.floor(Math.log10(s)), r = (l.find((a) => a >= s / c) ?? 10) * c, u = Math.floor(e.min / r) * r, i = Math.round((Math.ceil(e.max / r) * r - u) / r);
  return h(u, r, Math.max(1, i));
}, g = (o, t, n) => {
  if (!Number.isFinite(o) || !Number.isFinite(t) || o > t)
    return f;
  const e = d(o, t), s = (e.max - e.min) / n;
  if (!Number.isFinite(s) || s <= 0) return f;
  let c = 10 ** Math.floor(Math.log10(s));
  for (let r = 0; r < 3; r++, c *= 10)
    for (const u of l) {
      const i = u * c, a = Math.floor(e.min / i) * i;
      if (a + n * i >= e.max - i * 1e-9)
        return h(a, i, n);
    }
  return b(o, t, n);
}, F = (o, t) => o >= 0 && o <= (t - o) * 0.5 ? 0 : o, N = 0.05, A = (o, t) => {
  const n = (t - o) * N;
  return !Number.isFinite(n) || n <= 0 ? { min: o, max: t } : {
    min: o >= 0 ? Math.max(0, o - n) : o - n,
    max: t <= 0 ? Math.min(0, t + n) : t + n
  };
}, p = 2, O = (o) => {
  const t = [];
  for (const n of o)
    t.length < p && !t.includes(n.unit) && t.push(n.unit);
  return {
    units: t,
    hidden: o.filter((n) => !t.includes(n.unit))
  };
};
export {
  p as MAX_UNITS,
  g as alignedScale,
  M as decimalsOf,
  F as floorAtZero,
  O as groupByUnit,
  b as niceScale,
  A as withHeadroom
};
