import { ref as p, onMounted as z, onBeforeUnmount as M, shallowRef as C } from "vue";
import { attributionPlan as j, escapeText as A, hasOsmCredit as q, osmCredit as B } from "./attribution.js";
const F = "https://tiles.openfreemap.org/styles/positron", d = {};
function P(n) {
  Object.assign(d, n);
}
function D() {
  return d.styleUrl ?? F;
}
function G(n, i) {
  const e = C(), a = C(), c = p("loading"), m = p(), b = [];
  let u = !1, y = !1, v;
  function O(r) {
    b.push(r), u && e.value && a.value && r(e.value, a.value);
  }
  function R(r) {
    e.value && (u = !1, e.value.setStyle(r));
  }
  return z(async () => {
    const r = n.value;
    if (r)
      try {
        const t = await import("maplibre-gl");
        if (d.workerUrl && t.setWorkerUrl(d.workerUrl), y) return;
        const { style: x, center: U, zoom: k, minZoom: L, maxZoom: T, locale: W, attribution: E } = i(), s = j(E), o = new t.Map({ container: r, style: x, center: U ?? [10, 30], zoom: k ?? 1, minZoom: L, maxZoom: T, locale: W, attributionControl: !1 });
        o.addControl(new t.NavigationControl({ showCompass: !1 }), "top-right"), o.on("style.load", () => {
          u = !0, c.value = "ready";
          for (const l of b) l(o, t);
        }), o.on("error", (l) => {
          u || c.value === "error" || (c.value = "error", m.value = l.error?.message);
        });
        let f = new t.AttributionControl({ compact: s.compact, customAttribution: s.custom ? A(s.custom) : void 0 });
        o.addControl(f, "bottom-right");
        const g = () => {
          const l = S(r);
          l?.classList.remove("maplibregl-compact-show"), l?.removeAttribute("open");
        };
        let h;
        const w = () => {
          s.foldedAtStart && g(), s.foldAfter && !h && (h = setTimeout(g, s.foldAfter));
        };
        w();
        const Z = () => {
          const l = S(r);
          l && !q(l) && (o.removeControl(f), f = new t.AttributionControl({ compact: s.compact, customAttribution: [...s.custom ? [A(s.custom)] : [], B] }), o.addControl(f, "bottom-right")), w();
        };
        o.on("style.load", () => o.once("idle", Z)), a.value = t, e.value = o, typeof ResizeObserver < "u" && (v = new ResizeObserver(() => o.resize()), v.observe(r));
      } catch (t) {
        c.value = "error", m.value = t instanceof Error ? t.message : String(t);
      }
  }), M(() => {
    y = !0, v?.disconnect(), e.value?.remove(), e.value = void 0;
  }), { map: e, maplibre: a, status: c, failure: m, onStyleLoad: O, setStyle: R };
}
function J(n) {
  const i = p(0);
  let e;
  return z(() => {
    !n.value || typeof ResizeObserver > "u" || (i.value = n.value.clientWidth, e = new ResizeObserver(([a]) => {
      i.value = a?.contentRect.width ?? 0;
    }), e.observe(n.value));
  }), M(() => e?.disconnect()), i;
}
const S = (n) => n.querySelector(".maplibregl-ctrl-attrib");
export {
  P as configureMap,
  D as configuredMapStyle,
  F as defaultMapStyle,
  J as useElementWidth,
  G as useMapInstance
};
