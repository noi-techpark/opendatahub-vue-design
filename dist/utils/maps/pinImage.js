import { tokenCss as g, tokenExists as M, parseColor as v, contrastRatio as T } from "./colors.js";
const S = "M54.8432 53.2249C61.0773 47.6404 65 39.5283 65 30.5C65 13.6553 51.3447 0 34.5 0C17.6553 0 4 13.6553 4 30.5C4 39.5283 7.92275 47.6404 14.1568 53.2249C14.1776 53.246 14.1984 53.2669 14.2194 53.2879L24.591 63.6595C30.0636 69.1321 38.9364 69.1321 44.409 63.6595L54.7806 53.2879C54.8016 53.2669 54.8224 53.246 54.8432 53.2249Z", F = "M59.4324 30.7162C59.4324 44.3666 48.3666 55.4324 34.7162 55.4324C21.0658 55.4324 10 44.3666 10 30.7162C10 17.0658 21.0658 6 34.7162 6C48.3666 6 59.4324 17.0658 59.4324 30.7162Z", L = "M23.5 55.5L11.5 43.5L9.5 39.5H60.5L59.5 43L52.5 53.5L45 56.5L31 58L23.5 55.5Z", h = 69, m = 76, N = Math.ceil(Math.hypot(h, m));
function Z(t) {
  return {
    surface: g("surface", t),
    ink: g("ink", t),
    letter: g(M("map-letter", t) ? "map-letter" : "ink", t),
    neutral: g("map-pin", t),
    dimmed: g("map-pin-dimmed", t),
    focus: g("focus", t),
    font: getComputedStyle(t).fontFamily || "system-ui, sans-serif"
  };
}
const b = "pin", w = "cpin";
function E({ state: t, color: e, initial: i, count: o, compact: l }) {
  return `${l ? w : b}|${t}|${e}|${i}|${o}`;
}
function O(t) {
  const [e, i, o = "", ...l] = t.split("|"), n = l.pop();
  if (!(e !== b && e !== w || i !== "normal" && i !== "dim" && i !== "active" && i !== "ring" || n === void 0))
    return { state: i, color: o, initial: l.join("|"), count: n, ...e === w ? { compact: !0 } : {} };
}
function f(t, e = h, i = m) {
  const o = document.createElement("canvas");
  return o.width = Math.ceil(e * t), o.height = Math.ceil(i * t), o;
}
function W(t, e, i) {
  const o = new Path2D(S), l = e.color || i.neutral;
  t.fillStyle = i.surface, t.fill(o), e.state === "active" && (t.lineWidth = 1, t.strokeStyle = l, t.stroke(o)), t.fillStyle = e.state === "dim" ? i.dimmed : l, t.fill(new Path2D(F));
  const n = e.compact && e.count && e.count !== "1" ? e.count : e.initial;
  n && (t.fillStyle = i.letter, t.font = `700 ${e.compact && n === e.count ? n.length <= 2 ? 22 : n.length === 3 ? 20 : 17 : 18}px ${i.font}`, t.textAlign = "center", t.textBaseline = "middle", t.fillText(n, h / 2, m * 0.33)), t.fillStyle = i.surface, t.fill(new Path2D(L)), e.count && !e.compact && (t.fillStyle = i.ink, t.font = `400 10px ${i.font}`, t.textAlign = "center", t.textBaseline = "middle", t.fillText(e.count, h / 2, m * 0.65));
}
function $(t, e, i, o, l) {
  if (typeof document > "u") return;
  const n = f(o, e, i), r = f(o, e, i), a = n.getContext("2d", { willReadFrequently: !0 }), u = r.getContext("2d", { willReadFrequently: !0 });
  if (!(!a || !u))
    return a.scale(o, o), t(a), u.shadowColor = "rgba(0, 0, 0, 0.25)", u.shadowBlur = 4 * o, u.shadowOffsetY = 4 * o, l === "active" && (u.filter = "saturate(2)"), u.drawImage(n, 0, 0), u.getImageData(0, 0, r.width, r.height);
}
function Y(t, e, i) {
  if (!(typeof document > "u")) {
    if (t.state === "ring") {
      const o = f(i), l = o.getContext("2d", { willReadFrequently: !0 });
      return l ? (l.scale(i, i), l.lineWidth = 3, l.strokeStyle = e.focus, l.stroke(new Path2D(S)), l.getImageData(0, 0, o.width, o.height)) : void 0;
    }
    return $((o) => W(o, t, e), h, m, i, t.state);
  }
}
const q = "dot", p = "live";
function x(t) {
  const [e, i, o = "", l = "", n = ""] = t.split("|");
  if (!(e !== q && e !== p || i !== "normal" && i !== "dim" && i !== "active"))
    return { state: i, color: o, initial: l, count: n, ...e === p ? { live: !0 } : {} };
}
function A(t) {
  if (t === "" || t === "1") return 16;
  const e = Number.parseInt(t, 10);
  return !Number.isFinite(e) || e < 10 ? 28 : e < 100 ? 36 : 46;
}
function X(t, e, i) {
  const o = A(t.count), l = o + 10;
  return $(
    (n) => {
      const r = l / 2;
      t.live && (n.beginPath(), n.arc(r, r, o / 2 + 1.5, 0, Math.PI * 2), n.fillStyle = e.ink, n.fill()), n.beginPath(), n.arc(r, r, o / 2, 0, Math.PI * 2), n.fillStyle = e.surface, n.fill(), n.beginPath(), n.arc(r, r, o / 2 - 2, 0, Math.PI * 2), n.fillStyle = t.state === "dim" ? e.dimmed : t.color || e.neutral, n.fill(), t.state === "active" && (n.lineWidth = 1, n.strokeStyle = t.color || e.neutral, n.stroke());
      const a = o > 16 ? t.count : t.initial;
      a && (n.fillStyle = e.letter, n.font = `700 ${o > 16 ? 12 : 10}px ${e.font}`, n.textAlign = "center", n.textBaseline = "middle", n.fillText(a, r, r + 0.5));
    },
    l,
    l,
    i,
    t.state
  );
}
const k = "arrow", G = (t) => t.startsWith(`${k}|`) ? { color: t.slice(k.length + 1) } : void 0;
function J(t, e, i) {
  if (typeof document > "u") return;
  const o = 40, l = f(i, o, o), n = l.getContext("2d", { willReadFrequently: !0 });
  if (n)
    return n.scale(i, i), n.beginPath(), n.moveTo(o / 2, 1), n.lineTo(o / 2 + 7, 13), n.lineTo(o / 2 - 7, 13), n.closePath(), n.fillStyle = t || e.neutral, n.fill(), n.lineWidth = 1.5, n.strokeStyle = e.surface, n.stroke(), n.getImageData(0, 0, l.width, l.height);
}
const P = "ringdot", K = (t) => `${P}|${t}`, Q = (t) => t.startsWith(`${P}|`) ? { diameter: Number(t.slice(P.length + 1)) || 16 } : void 0;
function U(t, e, i) {
  if (typeof document > "u") return;
  const o = t + 14, l = f(i, o, o), n = l.getContext("2d", { willReadFrequently: !0 });
  if (n)
    return n.scale(i, i), n.beginPath(), n.arc(o / 2, o / 2, t / 2 + 3, 0, Math.PI * 2), n.lineWidth = 3, n.strokeStyle = e.focus, n.stroke(), n.getImageData(0, 0, l.width, l.height);
}
const B = "callout", D = "cdot";
function V(t) {
  const [e, i, ...o] = t.split("|");
  if (!(e !== B && e !== D || i !== "normal" && i !== "dim"))
    return { dot: e === D, state: i, color: o.join("|") };
}
const c = 6, H = { width: 40, height: 31, bodyHeight: 24, tail: 5, rim: 1.5 };
function j(t, e) {
  const i = v(t), o = v(e.surface), l = v(e.ink);
  if (!i || !o || !l) return e.surface;
  for (let n = 17; n > 0; n--) {
    const r = o.map((a, u) => Math.round(a + (i[u] - a) * n / 100));
    if (T(r, l) >= 4.5) return `rgb(${r.join(", ")})`;
  }
  return e.surface;
}
function _(t) {
  const e = (i) => i * t;
  return {
    stretchX: [
      [e(13), e(15)],
      [e(25), e(27)]
    ],
    stretchY: [[e(11), e(13)]],
    content: [e(12), e(3), e(28), e(21)]
  };
}
function tt(t, e, i, o) {
  if (typeof document > "u") return;
  const { width: l, height: n, bodyHeight: r, tail: a, rim: u } = H, y = f(o, l, n), d = y.getContext("2d", { willReadFrequently: !0 });
  if (!d) return;
  d.scale(o, o);
  const C = t === "dim" ? i.dimmed : e || i.neutral, I = (s, R) => {
    d.beginPath(), d.roundRect(s, s, l - 2 * s, r - 2 * s, r / 2 - s), d.moveTo(l / 2 - a + s, r - s - 1), d.lineTo(l / 2, n - s), d.lineTo(l / 2 + a - s, r - s - 1), d.closePath(), d.fillStyle = R, d.fill();
  };
  return I(0, C), I(u, j(C, i)), d.getImageData(0, 0, y.width, y.height);
}
function et(t, e, i, o) {
  if (typeof document > "u") return;
  const l = f(o, c, c), n = l.getContext("2d", { willReadFrequently: !0 });
  if (!n) return;
  n.scale(o, o);
  const r = (a, u) => {
    n.beginPath(), n.arc(c / 2, c / 2, a, 0, Math.PI * 2), n.fillStyle = u, n.fill();
  };
  return t === "dim" ? (r(c / 2, i.ink), r(c / 2 - 1, i.dimmed)) : r(c / 2, e || i.neutral), n.getImageData(0, 0, l.width, l.height);
}
export {
  H as callout,
  c as calloutDotDiameter,
  _ as calloutStretch,
  j as calloutTint,
  f as canvasOf,
  L as countPatch,
  F as disc,
  A as dotDiameter,
  K as dotRingImageId,
  J as drawArrow,
  tt as drawCallout,
  et as drawCalloutDot,
  X as drawDot,
  U as drawDotRing,
  Y as drawPin,
  S as outline,
  G as parseArrowImageId,
  V as parseCalloutImageId,
  x as parseDotImageId,
  Q as parseDotRingImageId,
  O as parsePinImageId,
  N as pinClusterRadius,
  m as pinHeight,
  E as pinImageId,
  Z as pinTheme,
  h as pinWidth,
  $ as shadowed
};
