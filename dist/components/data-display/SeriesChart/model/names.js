import { unitText as w } from "./labels.js";
import { createChartText as y } from "./text.js";
const c = ["label", "detail"], h = ["code", "provider"], x = (t, n) => ({
  label: t.forecast ? n("legendForecast", { label: t.label }) : t.label,
  detail: t.detail || void 0,
  code: t.code || void 0,
  provider: t.provider || void 0
}), E = (t) => {
  if (t.length < 2) return {};
  const n = {};
  for (const a of [...c, ...h]) {
    const o = t[0][a];
    o != null && t.every((r) => r[a] === o) && (n[a] = o);
  }
  return n;
}, d = (t, n) => n.flatMap((a) => t[a] == null ? [] : [t[a]]), N = (t) => new Set(t.map((n) => n.join("\0"))).size === t.length, j = (t, n, a) => {
  const o = t.map((e) => x(e, n)), r = E(o), i = a.distinct ? c.filter((e) => r[e] == null) : [...c], f = [];
  let s = o.map((e) => d(e, i));
  for (const e of h) {
    if (N(s)) break;
    r[e] != null || o.every((l) => l[e] == null) || (f.push(e), i.push(e), s = o.map((l) => d(l, i)));
  }
  const S = [...c, ...f];
  s = s.map((e, l) => e.length === 0 ? d(o[l], S) : e);
  const p = (e) => e.reduce((l, u) => n("legendDetail", { label: l, detail: u })), v = /* @__PURE__ */ new Map();
  return t.forEach((e, l) => {
    const [u = "", ...b] = s[l], m = w(e), T = p(d(o[l], [...c, ...f])), g = p(d(o[l], [...c, ...h]));
    v.set(e.key, {
      label: u,
      detail: b.length > 0 ? p(b) : void 0,
      unit: m,
      name: T,
      title: m ? n("legendUnit", { name: g, unit: m }) : g
    });
  }), { shared: r, texts: v };
}, k = (t, n = {}) => {
  const { t: a } = y({ labels: n, locale: void 0 });
  return E(t.map((o) => x(o, a)));
};
export {
  j as seriesNames,
  k as sharedNames
};
