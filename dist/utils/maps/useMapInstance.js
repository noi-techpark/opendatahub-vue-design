import { ref as p, onMounted as M, onBeforeUnmount as O, shallowRef as A } from "vue";
import { attributionPlan as j, keepLinksInTab as B, escapeText as z, hasOsmCredit as F, osmCredit as H } from "./attribution.js";
const N = "https://tiles.openfreemap.org/styles/positron", d = {};
function J(n) {
  Object.assign(d, n);
}
function K() {
  return d.styleUrl ?? N;
}
function Q(n, a) {
  const e = A(), i = A(), c = p("loading"), m = p(), b = [];
  let u = !1, y = !1, v, g;
  function R(t) {
    b.push(t), u && e.value && i.value && t(e.value, i.value);
  }
  function x(t) {
    e.value && (u = !1, e.value.setStyle(t));
  }
  return M(async () => {
    const t = n.value;
    if (t)
      try {
        const o = await import("maplibre-gl");
        if (d.workerUrl && o.setWorkerUrl(d.workerUrl), y) return;
        const { style: L, center: U, zoom: T, minZoom: W, maxZoom: q, locale: E, attribution: I } = a(), s = j(I), r = new o.Map({ container: t, style: L, center: U ?? [10, 30], zoom: T ?? 1, minZoom: W, maxZoom: q, locale: E, attributionControl: !1 });
        r.addControl(new o.NavigationControl({ showCompass: !1 }), "top-right");
        const h = t.querySelector(".maplibregl-control-container");
        h && (g = B(h)), r.on("style.load", () => {
          u = !0, c.value = "ready";
          for (const l of b) l(r, o);
        }), r.on("error", (l) => {
          u || c.value === "error" || (c.value = "error", m.value = l.error?.message);
        });
        let f = new o.AttributionControl({ compact: s.compact, customAttribution: s.custom ? z(s.custom) : void 0 });
        r.addControl(f, "bottom-right");
        const w = () => {
          const l = k(t);
          l?.classList.remove("maplibregl-compact-show"), l?.removeAttribute("open");
        };
        let C;
        const S = () => {
          s.foldedAtStart && w(), s.foldAfter && !C && (C = setTimeout(w, s.foldAfter));
        };
        S();
        const Z = () => {
          const l = k(t);
          l && !F(l) && (r.removeControl(f), f = new o.AttributionControl({ compact: s.compact, customAttribution: [...s.custom ? [z(s.custom)] : [], H] }), r.addControl(f, "bottom-right")), S();
        };
        r.on("style.load", () => r.once("idle", Z)), i.value = o, e.value = r, typeof ResizeObserver < "u" && (v = new ResizeObserver(() => r.resize()), v.observe(t));
      } catch (o) {
        c.value = "error", m.value = o instanceof Error ? o.message : String(o);
      }
  }), O(() => {
    y = !0, v?.disconnect(), g?.(), e.value?.remove(), e.value = void 0;
  }), { map: e, maplibre: i, status: c, failure: m, onStyleLoad: R, setStyle: x };
}
function V(n) {
  const a = p(0);
  let e;
  return M(() => {
    !n.value || typeof ResizeObserver > "u" || (a.value = n.value.clientWidth, e = new ResizeObserver(([i]) => {
      a.value = i?.contentRect.width ?? 0;
    }), e.observe(n.value));
  }), O(() => e?.disconnect()), a;
}
const k = (n) => n.querySelector(".maplibregl-ctrl-attrib");
export {
  J as configureMap,
  K as configuredMapStyle,
  N as defaultMapStyle,
  V as useElementWidth,
  Q as useMapInstance
};
