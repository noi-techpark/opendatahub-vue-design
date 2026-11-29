const l = 49, r = 0.58, E = 0.92;
function L(n) {
  const o = Math.max(0.58, Math.min(0.92, 0.92 - (n - 6) * 0.3400000000000001 / 12)), M = 49 * o, s = Math.ceil((49 + M) / 2 + 18), a = [];
  let t = s, c = 0;
  for (; a.length < n; ) {
    const i = Math.max(2, Math.floor(2 * Math.PI * t / (M + 4))), h = Math.min(i, n - a.length);
    for (let e = 0; e < h; e++) {
      const A = (h === 2 ? -Math.PI / 4 : -Math.PI / 2) + 2 * Math.PI * e / h;
      a.push({ dx: Math.round(t * Math.cos(A) * 10) / 10, dy: Math.round(t * Math.sin(A) * 10) / 10, scale: o });
    }
    c = t, t += Math.ceil(M + 6);
  }
  return { satellites: a, extent: c, inner: s };
}
export {
  l as HEAD,
  E as MAX_SCALE,
  r as MIN_SCALE,
  L as ringLayout
};
