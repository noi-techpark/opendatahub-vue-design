import { defaultTileProperties as s } from "./contract.js";
import { pinClusterRadius as y } from "./pinImage.js";
function _(t, e, n = y) {
  const r = [], i = (o) => !new RegExp(`[?&]${o}=`, "i").test(t);
  return e === !1 ? i("enableclustering") && r.push("enableclustering=false") : (i("clusterradius") && r.push(`clusterradius=${e.radius ?? n}`), i("clustermaxzoom") && r.push(`clustermaxzoom=${e.maxZoom ?? 16}`)), r.length ? `${t}${t.includes("?") ? "&" : "?"}${r.join("&")}` : t;
}
const m = /* @__PURE__ */ new Set(["data", "count", "cluster", "members", "counts", "key", "geom_type"]);
function b(t) {
  if (t && typeof t == "object") return t;
  if (!(typeof t != "string" || !t.trim().startsWith("{") || t.length > u))
    try {
      const e = JSON.parse(t);
      return e && typeof e == "object" ? e : void 0;
    } catch {
      return;
    }
}
function O(t) {
  const e = /* @__PURE__ */ Object.create(null);
  for (const [r, i] of Object.entries(t)) !m.has(r) && r !== "__proto__" && (e[r] = i);
  const n = b(t.data);
  if (n)
    for (const [r, i] of Object.entries(n)) r !== "__proto__" && (e[r] = i);
  else typeof t.data == "string" && t.data && !g(t.data) && (e.name = t.data);
  return e;
}
const g = (t) => typeof t == "string" && t.length > u, a = (t) => typeof t == "string" ? t.trim() || void 0 : typeof t == "number" ? String(t) : void 0;
function h(t, e, n = "id") {
  const r = [e && t[e], t.title, t.name, t.Shortname, t[n]];
  for (const i of r) {
    const o = a(i);
    if (o) return o;
  }
  return "";
}
const p = (t, e) => a(t[e]);
function k(t, e, n = "id", r = s, i) {
  let o = t[r.members];
  if (typeof o == "string") {
    if (o.length > u) return [];
    try {
      o = JSON.parse(o);
    } catch {
      return [];
    }
  }
  return Array.isArray(o) ? o.flatMap((c) => {
    if (!c || typeof c != "object") return [];
    const d = O(c), l = a(c[n]), f = (i ? p(d, i) : void 0) ?? l;
    return f ? [{ id: f, label: h(d, e, n) || f }] : [];
  }) : [];
}
function x(t, e = s) {
  const n = Number(t[e.count]);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
function S(t, e = s) {
  return t[e.cluster] === !0 || t[e.cluster] === "true" || Number(t[e.count]) > 1;
}
function $(t, e = s) {
  let n = t[e.counts];
  if (typeof n == "string") {
    if (n.length > u) return;
    try {
      n = JSON.parse(n);
    } catch {
      return;
    }
  }
  if (!n || typeof n != "object" || Array.isArray(n)) return;
  const r = /* @__PURE__ */ Object.create(null);
  for (const [i, o] of Object.entries(n)) Number.isFinite(Number(o)) && Number(o) > 0 && (r[i] = Number(o));
  return Object.keys(r).length ? r : void 0;
}
function v(t, e = s) {
  const n = t[e.key];
  return typeof n == "string" && n ? n.split(",") : [];
}
const u = 1e5;
export {
  u as MAX_JSON,
  x as countOf,
  $ as countsOf,
  S as isClusterFeature,
  g as isOversized,
  v as keysOf,
  h as labelOf,
  k as membersOf,
  p as recordIdOf,
  O as recordOf,
  a as trimmedText,
  _ as withClustering
};
