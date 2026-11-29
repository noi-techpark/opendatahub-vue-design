const u = 12, c = { cluster: "cluster", count: "count", members: "members", counts: "counts", key: "key" };
function n(t) {
  return t.flatMap((e) => [...e.source ? [e] : [], ...n(e.children ?? [])]);
}
function o(t) {
  return t.flatMap((e) => [e, ...o(e.children ?? [])]);
}
export {
  o as allLayers,
  u as defaultCalloutMinZoom,
  c as defaultTileProperties,
  n as leafLayers
};
