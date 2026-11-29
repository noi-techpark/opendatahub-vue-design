import { defaultMaxBands as I, defaultBandHeight as R, abbreviate as v, bandRows as D, bandGeometry as $, splitY as g, bandText as T, headTop as j, discCenterX as M, discCenterY as w, discRadius as S, bandsFor as k } from "./bands.js";
import { pinWidth as c, pinHeight as P, drawPin as C, shadowed as F, outline as O, countPatch as E } from "./pinImage.js";
import { MAX_JSON as J } from "./tiles.js";
const y = 0.4, N = "bands", X = "bandsjson", H = 16e3;
function q(n, t) {
  const [l, a = "", ...r] = n.split("|"), s = t.get(a);
  if (!s || l !== N && l !== X) return;
  let o = r.join("|"), f, u;
  if (l === N) f = o.split(",").map(Number);
  else {
    if (u = Number(r[0]), o = r.slice(1).join("|"), !Number.isFinite(u) || o.length > Math.min(H, J)) return;
    let i;
    try {
      i = JSON.parse(o);
    } catch {
      return;
    }
    if (!i || typeof i != "object") return;
    f = s.layers.map((h) => Number(i[h.id]) || 0);
  }
  if (!(f.length !== s.layers.length || f.some((i) => !Number.isFinite(i) || i < 0)))
    return { entries: s.layers.map((i, h) => ({ letter: i.letter, color: i.color, layerId: i.id, count: f[h] })), total: u };
}
function V(n) {
  const t = new Path2D();
  return t.arc(M, w, S, Math.PI, Math.PI * 2), t.arc(M, w + n, S, 0, Math.PI), t.closePath(), t;
}
function B(n, t, l, a) {
  const r = new Path2D(O);
  n.save(), n.beginPath(), n.rect(0, 0, c, g + y), n.clip(), l(r), n.restore(), t && a(g - y, g + t + y), n.save(), n.translate(0, t), n.beginPath(), n.rect(0, g - y, c, P), n.clip(), l(r), n.restore();
}
function G(n, t, l) {
  if (typeof document > "u") return;
  const a = document.createElement("canvas");
  a.width = Math.ceil(c * l), a.height = Math.ceil((P + n) * l);
  const r = a.getContext("2d", { willReadFrequently: !0 });
  if (r)
    return r.scale(l, l), r.lineWidth = 3, r.strokeStyle = t.focus, B(
      r,
      n,
      (s) => r.stroke(s),
      (s, o) => r.stroke(new Path2D(`M4 ${s}V${o}M65 ${s}V${o}`))
    ), r.getImageData(0, 0, a.width, a.height);
}
function K(n, t = I, l = R) {
  const a = n.filter((r) => r.count > 0).length;
  return a < 2 ? 0 : $(k(a, t), l).extra;
}
function U(n, t, l, a = I, r = R, s) {
  const o = n.filter((e) => e.count > 0), f = s ?? o.reduce((e, d) => e + d.count, 0);
  if (o.length < 2) return C({ state: "normal", color: o[0]?.color ?? "", initial: o[0]?.letter ?? "", count: v(f) }, t, l);
  const u = D(o, a), { extra: i, height: h, band: b, font: A } = $(u.length, r);
  return F(
    (e) => {
      e.fillStyle = t.surface, B(
        e,
        i,
        (d) => e.fill(d),
        (d, p) => e.fillRect(4, d, 61, p - d)
      ), e.save(), e.clip(V(i)), u.forEach((d, p) => {
        const m = j + p * b;
        e.fillStyle = d.more ? t.dimmed : d.entry.color || t.neutral, e.fillRect(9, m, 52, b + (p === u.length - 1 ? 1 : 0)), p && (e.fillStyle = t.surface, e.fillRect(9, m - 0.4, 52, 0.8)), e.fillStyle = t.letter, e.font = `700 ${A}px ${t.font}`, e.textAlign = "center", e.textBaseline = "middle", e.fillText(T(d), c / 2, m + b / 2 + 0.5);
      }), e.restore(), e.save(), e.translate(0, i), e.fillStyle = t.surface, e.fill(new Path2D(E)), e.fillStyle = t.ink, e.font = `400 10px ${t.font}`, e.textAlign = "center", e.textBaseline = "middle", e.fillText(v(f), c / 2, P * 0.65), e.restore();
    },
    c,
    h,
    l,
    "normal"
  );
}
export {
  H as MAX_COUNTS,
  X as bandsJsonPrefix,
  N as bandsPrefix,
  U as drawBands,
  G as drawRing,
  K as extraOf,
  q as parseBandsImageId
};
