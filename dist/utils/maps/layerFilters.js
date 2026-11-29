const l = { clauses: 16, values: 100, length: 4096 }, h = /^[A-Za-z0-9_]{1,64}$/, g = /\/\{z\}\/\{x\}\/\{y\}\.pbf(?:\?([^#]*))?$/, y = 200;
function O(n) {
  const r = g.exec(n);
  if (!r) return;
  const t = (r[1] ?? "").split("&").find((e) => e.startsWith("keys="));
  return `${n.slice(0, r.index)}/filters${t ? `?${t}` : ""}`;
}
const L = (n, r) => n.replace(/\?keys=[^&#]*/, `?keys=${r.map(encodeURIComponent).join(",")}`);
function k(n) {
  const r = /^(.*)\/layers\/filters\?keys=([^&#]*)$/.exec(n);
  if (!r) return [];
  let t;
  try {
    t = decodeURIComponent(r[2]);
  } catch {
    return [];
  }
  return t.split(",").filter(Boolean).map((e) => ({ key: e, url: `${r[1]}/layer/${encodeURIComponent(e)}/filters` }));
}
const j = (n) => n.replace(/[\\|;:]/g, (r) => `\\${r}`);
function p(n) {
  const r = /* @__PURE__ */ Object.create(null);
  for (const t of Object.keys(n).sort()) {
    const e = [...new Set(n[t])].sort();
    e.length && (r[t] = e);
  }
  return r;
}
function d(n) {
  return Object.entries(p(n)).map(([r, t]) => `${r}:${t.map(j).join("|")}`).join(";");
}
function m(n, r) {
  const t = [];
  let e = "";
  for (let s = 0; s < n.length; s++) {
    const o = n[s];
    if (o === "\\") {
      const c = n[s + 1];
      if (c === void 0 || !"\\|;:".includes(c)) return;
      e += o + c, s++;
    } else o === r ? (t.push(e), e = "") : e += o;
  }
  return t.push(e), t;
}
const $ = (n) => n.replace(/\\(.)/g, "$1"), v = (n) => {
  try {
    return encodeURIComponent(n).length;
  } catch {
    return 1 / 0;
  }
}, b = /[\u0000-\u001f\u007f-\u009f]/;
function w(n) {
  if (v(n) > l.length || b.test(n)) return;
  if (n === "") return /* @__PURE__ */ Object.create(null);
  const r = m(n, ";");
  if (!r || r.length > l.clauses) return;
  const t = /* @__PURE__ */ Object.create(null);
  for (const e of r) {
    const s = e.indexOf(":"), o = e.slice(0, s);
    if (s < 0 || !h.test(o) || Object.hasOwn(t, o)) return;
    const c = m(e.slice(s + 1), "|");
    if (!c || c.length > l.values || c.some((i) => m(i, ":").length > 1)) return;
    t[o] = c.map($);
  }
  return p(t);
}
function A(n) {
  const r = p(n), t = Object.keys(r);
  if (t.length > l.clauses) return "clauses";
  if (t.some((e) => r[e].length > l.values)) return "values";
  if (v(d(r)) > l.length) return "length";
}
function U(n, r) {
  const t = new Map([...r].map((s) => typeof s == "string" ? [s, "enum"] : [s.name, s.type])), e = /* @__PURE__ */ Object.create(null);
  for (const [s, o] of Object.entries(p(n))) {
    const c = t.get(s), i = c === "bool" ? o.filter((u) => u === "true" || u === "false") : c ? o : [];
    i.length && (e[s] = i);
  }
  return e;
}
function I(n, r) {
  if (!r) return n;
  const t = d(r), [e, s] = n.split(/\?(.*)/s, 2), o = (s ?? "").split("&").filter((c) => c && !c.startsWith("filter="));
  return t && o.push(`filter=${encodeURIComponent(t)}`), o.length ? `${e}?${o.join("&")}` : e;
}
function F(n) {
  const r = n && typeof n == "object" ? n.filters : void 0;
  return Array.isArray(r) ? r.flatMap((t) => {
    if (!t || typeof t != "object") return [];
    const { name: e, type: s, values: o, other: c } = t;
    if (typeof e != "string" || !h.test(e) || s !== "bool" && s !== "enum" || !Array.isArray(o)) return [];
    const i = o.flatMap((u) => {
      const { value: a, count: f } = u ?? {};
      return typeof a == "string" && typeof f == "number" && Number.isFinite(f) && f >= 0 && (s === "enum" || a === "true" || a === "false") ? [{ value: a, count: f }] : [];
    });
    return [{ name: e, type: s, values: i.slice(0, y), other: typeof c == "number" && Number.isFinite(c) && c > 0 ? c : 0 }];
  }) : [];
}
async function M(n, r = fetch, t) {
  const e = await r(n, { signal: t, headers: { accept: "application/json" } });
  if (!e.ok) throw Object.assign(new Error(`${n}: ${e.status}`), { status: e.status });
  return F(await e.json());
}
function C(n) {
  const r = /* @__PURE__ */ new Map();
  for (const t of n.flat()) {
    const e = r.get(t.name) ?? { type: t.type, counts: /* @__PURE__ */ new Map(), other: 0 };
    t.type === "enum" && (e.type = "enum");
    for (const { value: s, count: o } of t.values) e.counts.set(s, (e.counts.get(s) ?? 0) + o);
    e.other += t.other, r.set(t.name, e);
  }
  return [...r.entries()].sort(([t], [e]) => t < e ? -1 : t > e ? 1 : 0).map(([t, { type: e, counts: s, other: o }]) => {
    const c = [...s.entries()].map(([i, u]) => ({ value: i, count: u })).sort((i, u) => u.count - i.count || (i.value < u.value ? -1 : i.value > u.value ? 1 : 0));
    return { name: t, type: e, values: c.slice(0, y), other: o + c.slice(y).reduce((i, { count: u }) => i + u, 0) };
  });
}
export {
  w as decodeLayerFilter,
  d as encodeLayerFilter,
  M as fetchLayerFilters,
  O as filtersUrl,
  k as keyFiltersUrls,
  L as keysFiltersUrl,
  l as layerFilterLimits,
  A as layerFilterProblem,
  C as mergeLayerFilters,
  p as normalizeLayerFilter,
  F as parseLayerFilters,
  U as restrictLayerFilter,
  I as withLayerFilter
};
