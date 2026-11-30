const s = {
  /** A round sign on a post, the sign with an open centre. */
  stop: "M12 1.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13zm0 3.5a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM11 14h2v8h-2z",
  /** A gabled building with a door. */
  station: "M12 2L1.5 10H4v11h16V10h2.5L12 2zm-2.5 10h5v9h-5z"
}, a = "", h = (o) => `${a}${o}`;
function r(o) {
  if (!o.startsWith(a)) return;
  const n = o.slice(a.length);
  return n in s ? n : void 0;
}
function m(o, n, l, e, t) {
  o.save(), o.translate(l - t / 2, e - t / 2), o.scale(t / 24, t / 24), o.fill(new Path2D(s[n]), "evenodd"), o.restore();
}
export {
  m as drawSymbol,
  s as mapSymbolPaths,
  h as symbolGlyph,
  r as symbolOf
};
