import { encodeLayerFilter as h, decodeLayerFilter as u } from "../maps/layerFilters.js";
import { simplifyShape as f, parseShape as m, validateShape as y } from "../maps/shape.js";
import { decimal as a, toNumber as d, list as g, text as x } from "./codecs.js";
const c = (r) => r >= -180 && r <= 180, p = (r) => r >= -90 && r <= 90;
function z(r = {}) {
  return {
    default: void 0,
    history: r.history ?? "replace",
    parse(t) {
      const e = (t[0] ?? "").split(",").map(d);
      if (e.length !== 4 || e.some((l) => l === void 0)) return;
      const [o, i, n, s] = e;
      return c(o) && c(n) && p(i) && p(s) && i <= s ? [o, i, n, s] : void 0;
    },
    format: (t) => t ? [t.map((e) => a(e, 5)).join(",")] : []
  };
}
const w = (r) => r.replace(/, /g, ",").replace(/^([A-Z]+) \(/, "$1(");
function E(r = {}) {
  return {
    default: void 0,
    history: r.history ?? "push",
    parse(t) {
      const e = m((t[0] ?? "").trim()).shape;
      return e && !y(e) ? e : void 0;
    },
    format(t) {
      const e = t ? f(t).wkt : void 0;
      return e ? [w(e)] : [];
    }
  };
}
function L(r = {}) {
  return g(x({ pattern: /^[^\s,]+$/, maxLength: 120 }), { optional: !0, history: r.history ?? "replace" });
}
const v = (r) => Math.max(0, Math.ceil(Math.log10(2 ** r * 512 / 360))) + 1;
function M(r = {}) {
  return {
    default: void 0,
    history: r.history ?? "replace",
    parse(t) {
      const e = (t[0] ?? "").split("/").map(d);
      if (e.length !== 3 || e.some((s) => s === void 0)) return;
      const [o, i, n] = e;
      return o >= 0 && o <= 24 && p(i) && c(n) ? { zoom: o, center: [n, i] } : void 0;
    },
    format(t) {
      if (!t) return [];
      const e = Number(t.zoom.toFixed(2)), o = v(e);
      return [[a(e, 2), a(t.center[1], o), a(t.center[0], o)].join("/")];
    }
  };
}
const $ = typeof process < "u" && process.env.NODE_ENV !== "production", b = ({ layer: r, id: t }) => `${r}:${t}`;
function F(r) {
  const t = r.indexOf(":");
  return t > 0 && t < r.length - 1 ? { layer: r.slice(0, t), id: r.slice(t + 1) } : void 0;
}
function j(r = {}) {
  return {
    default: void 0,
    history: r.history ?? "push",
    parse: (t) => F(t[0] ?? ""),
    format(t) {
      if (!t?.id) return [];
      if (t.layer.includes(":")) {
        if ($) throw new Error(`selection: the layer id "${t.layer}" holds a colon, which ends the layer in <layer>:<id>`);
        return [];
      }
      return [b(t)];
    }
  };
}
function D(r = {}) {
  return {
    default: {},
    history: r.history ?? "push",
    parse: (t) => u(t[0] ?? ""),
    format(t) {
      const e = h(t);
      return e ? [e] : [];
    }
  };
}
export {
  z as bbox,
  v as coordinateDigits,
  D as layerFilter,
  L as layerIds,
  M as mapView,
  F as parseSelectionKey,
  j as selection,
  b as selectionKey,
  E as shape
};
