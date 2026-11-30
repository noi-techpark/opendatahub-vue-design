import { defaultMaxBands as B, defaultBandHeight as I, abbreviate as P, bandRows as A, bandGeometry as R, splitY as p, headTop as D, discCenterX as S, discCenterY as w, discRadius as N, bandText as O, bandsFor as j } from "./bands.js";
import { pinWidth as c, pinHeight as v, drawPin as k, shadowed as C, outline as F, countPatch as E } from "./pinImage.js";
import { symbolOf as J, drawSymbol as X } from "./symbols.js";
import { MAX_JSON as H } from "./tiles.js";
const g = 0.4, T = "bands", V = "bandsjson", W = 16e3;
function U(e, t) {
  const [l, i = "", ...r] = e.split("|"), s = t.get(i);
  if (!s || l !== T && l !== V) return;
  let a = r.join("|"), f, d;
  if (l === T) f = a.split(",").map(Number);
  else {
    if (d = Number(r[0]), a = r.slice(1).join("|"), !Number.isFinite(d) || a.length > Math.min(W, H)) return;
    let o;
    try {
      o = JSON.parse(a);
    } catch {
      return;
    }
    if (!o || typeof o != "object") return;
    f = s.layers.map((h) => Number(o[h.id]) || 0);
  }
  if (!(f.length !== s.layers.length || f.some((o) => !Number.isFinite(o) || o < 0)))
    return { entries: s.layers.map((o, h) => ({ letter: o.letter, color: o.color, layerId: o.id, count: f[h] })), total: d };
}
function Y(e) {
  const t = new Path2D();
  return t.arc(S, w, N, Math.PI, Math.PI * 2), t.arc(S, w + e, N, 0, Math.PI), t.closePath(), t;
}
function $(e, t, l, i) {
  const r = new Path2D(F);
  e.save(), e.beginPath(), e.rect(0, 0, c, p + g), e.clip(), l(r), e.restore(), t && i(p - g, p + t + g), e.save(), e.translate(0, t), e.beginPath(), e.rect(0, p - g, c, v), e.clip(), l(r), e.restore();
}
function L(e, t, l) {
  if (typeof document > "u") return;
  const i = document.createElement("canvas");
  i.width = Math.ceil(c * l), i.height = Math.ceil((v + e) * l);
  const r = i.getContext("2d", { willReadFrequently: !0 });
  if (r)
    return r.scale(l, l), r.lineWidth = 3, r.strokeStyle = t.focus, $(
      r,
      e,
      (s) => r.stroke(s),
      (s, a) => r.stroke(new Path2D(`M4 ${s}V${a}M65 ${s}V${a}`))
    ), r.getImageData(0, 0, i.width, i.height);
}
function _(e, t, l, i, r) {
  e.textBaseline = "middle";
  const s = t.more ? void 0 : J(t.entry.letter);
  if (!s) {
    e.textAlign = "center", e.fillText(O(t), l, i + 0.5);
    return;
  }
  const a = P(t.entry.count), f = r + 2, d = 2, o = l - (f + d + e.measureText(a).width) / 2;
  X(e, s, o + f / 2, i, f), e.textAlign = "left", e.fillText(a, o + f + d, i + 0.5);
}
function Q(e, t = B, l = I) {
  const i = e.filter((r) => r.count > 0).length;
  return i < 2 ? 0 : R(j(i, t), l).extra;
}
function Z(e, t, l, i = B, r = I, s) {
  const a = e.filter((n) => n.count > 0), f = s ?? a.reduce((n, u) => n + u.count, 0);
  if (a.length < 2) return k({ state: "normal", color: a[0]?.color ?? "", initial: a[0]?.letter ?? "", count: P(f) }, t, l);
  const d = A(a, i), { extra: o, height: h, band: m, font: M } = R(d.length, r);
  return C(
    (n) => {
      n.fillStyle = t.surface, $(
        n,
        o,
        (u) => n.fill(u),
        (u, y) => n.fillRect(4, u, 61, y - u)
      ), n.save(), n.clip(Y(o)), d.forEach((u, y) => {
        const b = D + y * m;
        n.fillStyle = u.more ? t.dimmed : u.entry.color || t.neutral, n.fillRect(9, b, 52, m + (y === d.length - 1 ? 1 : 0)), y && (n.fillStyle = t.surface, n.fillRect(9, b - 0.4, 52, 0.8)), n.fillStyle = t.letter, n.font = `700 ${M}px ${t.font}`, _(n, u, c / 2, b + m / 2, M);
      }), n.restore(), n.save(), n.translate(0, o), n.fillStyle = t.surface, n.fill(new Path2D(E)), n.fillStyle = t.ink, n.font = `400 10px ${t.font}`, n.textAlign = "center", n.textBaseline = "middle", n.fillText(P(f), c / 2, v * 0.65), n.restore();
    },
    c,
    h,
    l,
    "normal"
  );
}
export {
  W as MAX_COUNTS,
  V as bandsJsonPrefix,
  T as bandsPrefix,
  Z as drawBands,
  L as drawRing,
  Q as extraOf,
  U as parseBandsImageId
};
