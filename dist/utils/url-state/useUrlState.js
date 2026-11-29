import { ref as H, shallowRef as J, computed as x, watch as _, getCurrentScope as N, onScopeDispose as Q } from "vue";
import { urlBudget as ee, toParams as te, serialize as k, toQueryRecord as ne } from "./schema.js";
const C = "odh-url-state", F = /* @__PURE__ */ new WeakMap(), G = /* @__PURE__ */ new WeakMap(), U = (a, g) => JSON.stringify(a.getAll(g));
function se(a, g = {}) {
  const { router: n, debounce: I = 250, budget: S = ee } = g, q = Object.keys(a.fields), P = H(typeof window > "u" ? "" : window.location.search), u = J({}), f = J([]), w = H(!1);
  let m, R;
  const v = () => n ? n.currentRoute.value.path : window.location.pathname, y = () => te(n ? n.currentRoute.value.query : window.location.search), W = () => n ? n.currentRoute.value.hash : window.location.hash, b = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), z = (e) => q.forEach((t) => b.set(a.nameOf(t), U(e, a.nameOf(t))));
  (n || typeof window < "u") && z(y());
  const A = x(() => a.read(n ? n.currentRoute.value.query : P.value)), M = x(() => {
    let e = A.value;
    for (const { patch: t } of f.value) e = { ...e, ...t };
    return { ...e, ...u.value };
  });
  function T() {
    m && clearTimeout(m), m = void 0;
  }
  function K(e) {
    if (e in u.value) {
      const t = { ...u.value };
      delete t[e], u.value = t, Object.keys(t).length || T();
    }
    for (const t of f.value) delete t.patch[e];
    f.value = [...f.value];
  }
  function B(e) {
    w.value && (w.value = v().length + k(e).length + W().length + 1 > S);
    for (const t of q) {
      const s = a.nameOf(t), o = U(e, s);
      o !== b.get(s) && (b.set(s, o), h.get(s) === o ? h.delete(s) : K(t));
    }
  }
  function V(e, t) {
    const { patch: s } = e, o = y(), c = a.write(s, o), l = k(c);
    if (l === k(o)) return;
    const i = W(), d = v().length + i.length + 1, r = d + l.length;
    if (r > S && r > d + k(o).length) {
      w.value = !0, g.onOverflow?.(r);
      return;
    }
    if (w.value = r > S, n) {
      for (const Z of Object.keys(s)) {
        const j = a.nameOf(Z), $ = U(c, j);
        $ !== b.get(j) && (h.set(j, $), e.wrote.set(j, $));
      }
      return Promise.resolve(n[t]({ query: ne(c), hash: i }));
    }
    window.history[t === "push" ? "pushState" : "replaceState"](window.history.state, "", `${window.location.pathname}${l ? `?${l}` : ""}${i}`), P.value = window.location.search, z(c), window.dispatchEvent(new Event(C));
  }
  function D(e, t, s) {
    const o = { patch: { ...e }, wrote: /* @__PURE__ */ new Map() }, c = () => s === v() && Object.keys(o.patch).length ? V(o, t) : void 0;
    if (!n) {
      c();
      return;
    }
    f.value = [...f.value, o];
    const l = (F.get(n) ?? Promise.resolve()).then(c, c);
    F.set(n, l.catch(() => {
    })), l.catch(() => {
    }).finally(() => {
      f.value = f.value.filter((i) => i !== o);
      for (const [i, d] of o.wrote) h.get(i) === d && h.delete(i);
    });
  }
  function p() {
    T();
    const e = u.value, t = R;
    u.value = {}, R = void 0, Object.keys(e).length && t === v() && D(e, "replace", t);
  }
  function L(e, t = {}) {
    const s = M.value, o = { ...s };
    for (const r of Object.keys(e)) o[r] = e[r] ?? a.fields[r].default;
    const { changed: c, history: l } = a.diff(s, o);
    if (!c.length) return;
    const i = Object.fromEntries(c.map((r) => [r, o[r]]));
    if ((t.history ?? l) === "replace") {
      u.value = { ...u.value, ...i }, R ??= v(), T(), m = setTimeout(p, I);
      return;
    }
    const d = { ...u.value };
    for (const r of c) delete d[r];
    u.value = d;
    for (const r of O) r();
    D(i, "push", v());
  }
  function X(e) {
    return x({
      get: () => M.value[e],
      set: (t) => L({ [e]: t })
    });
  }
  function Y(e) {
    L(Object.fromEntries((e ?? q).map((t) => [t, void 0])));
  }
  const O = G.get(n ?? globalThis) ?? /* @__PURE__ */ new Set();
  G.set(n ?? globalThis, O), O.add(p);
  const E = () => {
    P.value = window.location.search, B(y());
  };
  return n ? _(() => n.currentRoute.value.query, () => B(y()), { flush: "sync" }) : typeof window < "u" && (window.addEventListener("popstate", E), window.addEventListener(C, E), N() && Q(() => {
    window.removeEventListener("popstate", E), window.removeEventListener(C, E);
  })), N() && Q(() => {
    p(), O.delete(p);
  }), { schema: a, state: M, committed: A, set: L, model: X, reset: Y, flush: p, overflow: w };
}
export {
  C as urlStateEvent,
  se as useUrlState
};
