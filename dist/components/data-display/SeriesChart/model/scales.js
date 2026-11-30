const M = (n) => {
  for (let t = 0; t < 12; t++) {
    const o = n * 10 ** t;
    if (Math.abs(o - Math.round(o)) < 1e-9 * o) return t;
  }
  return 12;
}, f = [1, 2, 2.5, 5, 10], l = { lo: 0, hi: 1, step: 0.5, ticks: [0, 0.5, 1] }, d = (n, t, o) => {
  const e = M(t), s = (r) => Number(r.toFixed(e)), c = Array.from({ length: o + 1 }, (r, u) => s(n + u * t));
  return { lo: c[0], hi: c[o], step: t, ticks: c };
}, h = (n, t) => {
  if (n !== t) return { min: n, max: t };
  const o = n === 0 ? 1 : Math.abs(n) * 0.1;
  return { min: n - o, max: t + o };
}, b = (n, t, o) => {
  if (!Number.isFinite(n) || !Number.isFinite(t) || n > t)
    return l;
  const e = h(n, t), s = (e.max - e.min) / Math.max(1, o);
  if (!Number.isFinite(s) || s <= 0) return l;
  const c = 10 ** Math.floor(Math.log10(s)), r = (f.find((a) => a >= s / c) ?? 10) * c, u = Math.floor(e.min / r) * r, i = Math.round((Math.ceil(e.max / r) * r - u) / r);
  return d(u, r, Math.max(1, i));
}, g = (n, t, o) => {
  if (!Number.isFinite(n) || !Number.isFinite(t) || n > t)
    return l;
  const e = h(n, t), s = (e.max - e.min) / o;
  if (!Number.isFinite(s) || s <= 0) return l;
  let c = 10 ** Math.floor(Math.log10(s));
  for (let r = 0; r < 3; r++, c *= 10)
    for (const u of f) {
      const i = u * c, a = Math.floor(e.min / i) * i;
      if (a + o * i >= e.max - i * 1e-9)
        return d(a, i, o);
    }
  return b(n, t, o);
}, p = (n, t) => n >= 0 && n <= (t - n) * 0.5 ? 0 : n, N = 2, F = (n) => {
  const t = [];
  for (const o of n)
    t.length < N && !t.includes(o.unit) && t.push(o.unit);
  return {
    units: t,
    hidden: n.filter((o) => !t.includes(o.unit))
  };
};
export {
  N as MAX_UNITS,
  g as alignedScale,
  M as decimalsOf,
  p as floorAtZero,
  F as groupByUnit,
  b as niceScale
};
