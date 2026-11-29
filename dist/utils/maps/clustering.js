import { defaultMaxBands as u, defaultBandHeight as h, bandedRadius as p, defaultRadiusMargin as m } from "./bands.js";
import { pinWidth as M, pinHeight as c } from "./pinImage.js";
const g = 14, f = 16, s = { pin: Math.round(Math.hypot(M, c)), compact: 60, dot: 40 }, x = (a) => Math.round(s[a.shape] * a.size);
function v(a, e, i) {
  return l(a, e, i).radius;
}
function l(a, e, i) {
  const r = { shape: e?.shape ?? "pin", size: e?.size ?? 1 }, t = a?.strategy ?? (i >= 2 ? "merged" : "per-layer"), n = a?.maxBands ?? u, o = a?.bandHeight ?? h, d = t === "merged" && i >= 2 && r.shape === "pin" ? p(i, { maxBands: n, bandHeight: o, radiusMargin: a?.radiusMargin ?? m }) : Math.round(s[r.shape] * r.size);
  return {
    strategy: t,
    radius: a?.radius ?? d,
    clientMaxZoom: a?.maxZoom ?? g,
    tileMaxZoom: a?.maxZoom ?? f,
    maxBands: n,
    bandHeight: o,
    marker: r
  };
}
function z(a) {
  const e = x(a.marker);
  if (!(a.radius >= e))
    return `MapView: the cluster radius ${a.radius}px is below the diagonal of the "${a.marker.shape}" marker (${e}px), so neighbouring markers and their counts overlap. Leave \`clustering.radius\` unset or raise it.`;
}
export {
  g as CLIENT_MAX_ZOOM,
  f as TILE_MAX_ZOOM,
  x as markerDiagonal,
  z as radiusWarning,
  l as resolveClustering,
  v as tileRadius
};
