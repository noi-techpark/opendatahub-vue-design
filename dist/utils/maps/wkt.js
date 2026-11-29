const y = String.raw`[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?`, T = new RegExp(String.raw`^(${y})\s+(${y})$`), I = { POINT: "Point", LINESTRING: "LineString", POLYGON: "Polygon", MULTIPOLYGON: "MultiPolygon" }, d = /^(MULTI(POINT|LINESTRING)|GEOMETRYCOLLECTION|CIRCULARSTRING|COMPOUNDCURVE|CURVEPOLYGON|TRIANGLE|TIN|POLYHEDRALSURFACE)$/;
function O(n) {
  const t = T.exec(n.trim());
  if (!t) return "syntax";
  const r = Number(t[1]), o = Number(t[2]);
  return Math.abs(r) <= 180 && Math.abs(o) <= 90 ? [r, o] : "range";
}
function L(n) {
  const t = [];
  for (const r of n.split(",")) {
    const o = O(r);
    if (typeof o == "string") return o;
    t.push(o);
  }
  return t;
}
function u(n) {
  const t = [];
  let r = 0, o = 0;
  for (let e = 0; e < n.length; e++) {
    const s = n[e];
    if (s === "(")
      r === 0 && (o = e + 1), r++;
    else if (s === ")") {
      if (r--, r < 0) return;
      r === 0 && t.push(n.slice(o, e));
    } else if (r === 0 && s !== "," && !/\s/.test(s)) return;
  }
  return r === 0 ? t : void 0;
}
function h(n) {
  const t = n.trim();
  if (!t) return { error: "empty" };
  const r = /^([A-Za-z]+)\s*(.*)$/s.exec(t);
  if (!r) return { error: "syntax" };
  const o = r[1].toUpperCase(), e = r[2].trim();
  if (d.test(o)) return { error: "unsupported" };
  const s = I[o];
  if (!s) return { error: "syntax" };
  if (/^EMPTY$/i.test(e)) return { error: "empty" };
  const c = u(e);
  if (!c || c.length !== 1) return { error: "syntax" };
  if (s === "Point") {
    const i = O(c[0]);
    return typeof i == "string" ? { error: i } : { geometry: { type: "Point", coordinates: i } };
  }
  if (s === "LineString") {
    const i = L(c[0]);
    return typeof i == "string" ? { error: i } : i.length < 2 ? { error: "tooFewPositions" } : { geometry: { type: "LineString", coordinates: i } };
  }
  if (s === "Polygon") {
    const i = N(c[0]);
    return typeof i == "string" ? { error: i } : { geometry: { type: "Polygon", coordinates: i } };
  }
  const g = u(c[0]);
  if (!g?.length) return { error: "syntax" };
  const a = [];
  for (const i of g) {
    const f = N(i);
    if (typeof f == "string") return { error: f };
    a.push(f);
  }
  return { geometry: { type: "MultiPolygon", coordinates: a } };
}
function N(n) {
  const t = u(n);
  if (!t?.length) return "syntax";
  const r = [];
  for (const o of t) {
    const e = L(o);
    if (typeof e == "string") return e;
    if (e.length < 4) return "tooFewPositions";
    const [s, c] = [e[0], e[e.length - 1]];
    if (s[0] !== c[0] || s[1] !== c[1]) return "openRing";
    r.push(e);
  }
  return r;
}
const P = (n, t) => String(Number(n.toFixed(t))), p = (n, t) => n.map(([r, o]) => `${P(r, t)} ${P(o, t)}`).join(", "), l = (n, t) => `(${n.map((r) => `(${p(r, t)})`).join(", ")})`;
function E(n, t = 7) {
  return n.type === "Point" ? `POINT (${p([n.coordinates], t)})` : n.type === "LineString" ? `LINESTRING (${p(n.coordinates, t)})` : n.type === "Polygon" ? `POLYGON ${l(n.coordinates, t)}` : `MULTIPOLYGON (${n.coordinates.map((r) => l(r, t)).join(", ")})`;
}
export {
  h as parseWkt,
  E as toWkt
};
