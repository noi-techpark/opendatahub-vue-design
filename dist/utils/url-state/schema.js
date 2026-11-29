import { fieldKey as A, isDefault as L } from "./codecs.js";
const E = 8192;
function v(e = "") {
  if (e instanceof URLSearchParams) return new URLSearchParams(e);
  if (typeof e == "string") return new URLSearchParams(e.replace(/^[?#]/, ""));
  const o = new URLSearchParams();
  for (const [i, n] of Object.entries(e))
    if (n !== void 0)
      for (const s of Array.isArray(n) ? n : [n]) o.append(i, s ?? "");
  return o;
}
function b(e) {
  const o = {};
  for (const i of new Set(e.keys())) {
    const n = e.getAll(i);
    o[i] = n.length === 1 ? n[0] : n;
  }
  return o;
}
function Q(e) {
  return e.toString().replace(/%2C/g, ",").replace(/%2F/g, "/").replace(/%3A/g, ":");
}
const I = {
  parseQuery: (e) => b(v(e)),
  stringifyQuery(e) {
    const o = new URLSearchParams();
    for (const [i, n] of Object.entries(e ?? {}))
      if (n !== void 0)
        for (const s of Array.isArray(n) ? n : [n]) o.append(i, s === null ? "" : String(s));
    return Q(o);
  }
}, $ = (e, o) => e.path === o.path && e.hash === o.hash;
function j(e, o = {}) {
  const i = o.prefix ?? "", n = Object.keys(e), s = (r) => `${i}${r}`, P = new Set(n.map(s)), O = () => Object.fromEntries(n.map((r) => [r, e[r].default]));
  function R(r) {
    const h = v(r), u = {};
    for (const c of n) {
      const t = e[c], m = h.getAll(s(c));
      u[c] = (m.length ? t.parse(m) : void 0) ?? t.default;
    }
    return u;
  }
  function U(r, h) {
    const u = v(h), c = /* @__PURE__ */ new Map();
    for (const a of n) {
      const l = e[a], f = s(a), d = a in r, g = r[a] ?? l.default;
      c.set(f, d ? L(l, g) ? [] : l.format(g) : u.getAll(f));
    }
    const t = [], m = /* @__PURE__ */ new Set();
    for (const [a, l] of u)
      if (!P.has(a)) t.push([a, l]);
      else if (!m.has(a)) {
        m.add(a);
        for (const f of c.get(a)) t.push([a, f]);
      }
    return n.forEach((a, l) => {
      const f = s(a);
      if (m.has(f) || !c.get(f).length) return;
      const d = (p) => t.some(([x]) => x === p), g = n.slice(0, l).map(s).reverse().find(d), w = n.slice(l + 1).map(s).find(d);
      let y = t.length;
      g ? y = t.map(([p]) => p).lastIndexOf(g) + 1 : w && (y = t.findIndex(([p]) => p === w)), t.splice(y, 0, ...c.get(f).map((p) => [f, p])), m.add(f);
    }), new URLSearchParams(t);
  }
  function S(r, h) {
    const u = n.filter((t) => A(e[t], r[t]) !== A(e[t], h[t])), c = u.length ? u.some((t) => e[t].history === "push") ? "push" : "replace" : void 0;
    return { changed: u, history: c };
  }
  return {
    fields: e,
    prefix: i,
    nameOf: s,
    defaults: O,
    read: R,
    write: U,
    diff: S,
    equal: (r, h) => S(r, h).changed.length === 0,
    withPrefix: (r) => j(e, { prefix: r })
  };
}
export {
  j as defineUrlSchema,
  $ as isQueryOnlyChange,
  Q as serialize,
  v as toParams,
  b as toQueryRecord,
  E as urlBudget,
  I as urlQuery
};
