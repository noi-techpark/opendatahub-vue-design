const m = 3;
function r(n, e, i) {
  const o = n.filter((t) => (t.minzoom ?? 0) > e);
  if (o.length !== 0)
    return {
      titles: [...new Set(o.map((t) => i(t.layerId)))],
      minzoom: Math.min(...o.map((t) => t.minzoom))
    };
}
function a(n, e, i) {
  const o = n.length > 3 ? [...n.slice(0, 2), i(n.length - 2)] : [...n];
  return new Intl.ListFormat(e, { style: "long", type: "conjunction" }).format(o);
}
export {
  m as NAMED_LAYERS,
  a as layersPhrase,
  r as zoomNotice
};
