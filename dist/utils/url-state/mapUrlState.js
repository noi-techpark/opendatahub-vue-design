import { computed as U, watch as H } from "vue";
import { fieldKey as i } from "./codecs.js";
import { selectionKey as h, parseSelectionKey as I, mapView as J } from "./geo.js";
const c = J(), P = 1500, k = (n, l) => [...n, l].slice(-16);
function ee(n, l) {
  const { layers: z, view: K, selection: S } = l.fields;
  if (typeof process < "u" && process.env.NODE_ENV !== "production" && (/* @__PURE__ */ new Set([z, K, S])).size !== 3) throw new Error("Map URL fields must have distinct names");
  const D = (e) => e[z], a = (e) => e[K], u = (e) => e[S], O = (e, t) => ({ [e]: t }), r = a(n.state.value);
  let d = r ? i(c, r) : void 0, v = !r, m, p, s, V, w = [], y = [];
  const W = U({
    get() {
      const e = D(n.state.value), t = l.allLayers?.();
      return e && t ? e.filter((o) => t.includes(o)) : e;
    },
    set(e) {
      const t = l.allLayers?.(), o = e && t && t.length === e.length && t.every((f) => e.includes(f));
      n.set(O(z, o ? void 0 : e));
    }
  }), Z = U({
    get: () => {
      const e = u(n.state.value);
      return e ? h(e) : void 0;
    },
    set(e) {
      const t = e === void 0 && V !== void 0;
      V = void 0;
      const o = u(n.state.value);
      e !== (o ? h(o) : void 0) && (y = k(y, e)), n.set(O(S, e ? I(e) : void 0), t ? { history: "replace" } : void 0);
    }
  });
  function _(e) {
    const t = u(n.state.value);
    e.code === "selection-not-found" && t && h(t) === e.message && (V = e.message);
  }
  function L() {
    s && clearTimeout(s.timer), s = void 0;
  }
  function j() {
    const e = s?.dropped;
    s = void 0, e && M(e);
  }
  function M(e) {
    const t = i(c, e);
    d = t, v ? (v = !1, m = t, p = e) : (t !== m || a(n.state.value)) && (t !== i(c, a(n.state.value)) && (w = k(w, t)), n.set(O(K, e)));
  }
  function T(e, t) {
    const o = e.indexOf(t);
    return o < 0 ? { own: [], found: !1 } : { own: e.slice(o + 1), found: !0 };
  }
  function q(e) {
    const t = { center: e.center, zoom: e.zoom };
    if (s && i(c, t) !== s.key) {
      s.dropped = t;
      return;
    }
    L(), M(t);
  }
  function A(e) {
    if (!v || l.fit) return;
    const { lng: t, lat: o } = e.getCenter();
    p = { center: [t, o], zoom: e.getZoom() }, m = d = i(c, p), v = !1;
  }
  function B(e) {
    const t = () => {
      const o = u(n.committed.value);
      return o ? h(o) : void 0;
    };
    H(
      () => [a(n.committed.value), t()],
      ([o, f], [b, G]) => {
        const C = f !== G, N = o ? i(c, o) !== i(c, b) : b !== void 0, x = C ? T(y, f) : void 0, E = N ? T(w, i(c, o)) : void 0;
        x && (y = x.own), E && (w = E.own);
        const R = C && !x.found && f === void 0;
        if ((!N || E.found) && !R) return;
        const g = o ?? p;
        if (!g) {
          m ??= d;
          return;
        }
        const F = i(c, g);
        F === d && !R || (d = F, L(), e.value && (s = { key: F, timer: setTimeout(j, P) }, e.value.flyTo({ center: g.center, zoom: g.zoom })));
      },
      // After the render: the map eases to a selection the link brings while it takes its props, and the link's view must be what it ends at.
      { flush: "post" }
    );
  }
  return { initial: r ? { center: r.center, zoom: r.zoom } : {}, visible: W, selected: Z, onState: q, onReady: A, onError: _, follow: B };
}
export {
  ee as mapUrlState
};
