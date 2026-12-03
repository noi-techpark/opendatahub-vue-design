const o = 640, M = 24, I = (E, t) => E >= (t ? 616 : 640), L = 9, N = 8, R = (E, t, n, e = 8) => {
  if (E.length <= e) return [...E];
  if (n == null) return E.slice(0, e);
  const s = new Map(t.map((_) => [_.key, Math.abs(_.y - n)])), D = Number.MAX_VALUE;
  return [...E].sort((_, c) => (s.get(_.key) ?? D) - (s.get(c.key) ?? D)).slice(0, e);
};
export {
  L as LEGEND_LONG_FROM,
  o as LEGEND_WIDE_FROM,
  M as LEGEND_WIDE_HYSTERESIS,
  N as READ_AT_MOST,
  I as legendIsWide,
  R as nearestEntries
};
