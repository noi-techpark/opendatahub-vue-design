const A = 9, E = 8, M = (t, _, s, n = 8) => {
  if (t.length <= n) return [...t];
  if (s == null) return t.slice(0, n);
  const c = new Map(_.map((e) => [e.key, Math.abs(e.y - s)])), r = Number.MAX_VALUE;
  return [...t].sort((e, o) => (c.get(e.key) ?? r) - (c.get(o.key) ?? r)).slice(0, n);
};
export {
  A as LEGEND_LONG_FROM,
  E as READ_AT_MOST,
  M as nearestEntries
};
