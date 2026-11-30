import { tokenCss as g, tokenExists as F, parseColor as v, contrastRatio as L } from "./colors.js";
import { symbolOf as k, drawSymbol as D } from "./symbols.js";
const $ = "M54.8432 53.2249C61.0773 47.6404 65 39.5283 65 30.5C65 13.6553 51.3447 0 34.5 0C17.6553 0 4 13.6553 4 30.5C4 39.5283 7.92275 47.6404 14.1568 53.2249C14.1776 53.246 14.1984 53.2669 14.2194 53.2879L24.591 63.6595C30.0636 69.1321 38.9364 69.1321 44.409 63.6595L54.7806 53.2879C54.8016 53.2669 54.8224 53.246 54.8432 53.2249Z", W = "M59.4324 30.7162C59.4324 44.3666 48.3666 55.4324 34.7162 55.4324C21.0658 55.4324 10 44.3666 10 30.7162C10 17.0658 21.0658 6 34.7162 6C48.3666 6 59.4324 17.0658 59.4324 30.7162Z", q = "M23.5 55.5L11.5 43.5L9.5 39.5H60.5L59.5 43L52.5 53.5L45 56.5L31 58L23.5 55.5Z", h = 69, m = 76, E = Math.ceil(Math.hypot(h, m));
function Y(t) {
  return {
    surface: g("surface", t),
    ink: g("ink", t),
    letter: g(F("map-letter", t) ? "map-letter" : "ink", t),
    neutral: g("map-pin", t),
    dimmed: g("map-pin-dimmed", t),
    focus: g("focus", t),
    font: getComputedStyle(t).fontFamily || "system-ui, sans-serif"
  };
}
const R = "pin", w = "cpin";
function X({ state: t, color: n, initial: i, count: o, compact: l }) {
  return `${l ? w : R}|${t}|${n}|${i}|${o}`;
}
function G(t) {
  const [n, i, o = "", ...l] = t.split("|"), e = l.pop();
  if (!(n !== R && n !== w || i !== "normal" && i !== "dim" && i !== "active" && i !== "ring" || e === void 0))
    return { state: i, color: o, initial: l.join("|"), count: e, ...n === w ? { compact: !0 } : {} };
}
function f(t, n = h, i = m) {
  const o = document.createElement("canvas");
  return o.width = Math.ceil(n * t), o.height = Math.ceil(i * t), o;
}
function A(t, n, i) {
  const o = new Path2D($), l = n.color || i.neutral;
  t.fillStyle = i.surface, t.fill(o), n.state === "active" && (t.lineWidth = 1, t.strokeStyle = l, t.stroke(o)), t.fillStyle = n.state === "dim" ? i.dimmed : l, t.fill(new Path2D(W));
  const e = n.compact && n.count && n.count !== "1" ? n.count : n.initial, r = e === n.initial ? k(e) : void 0;
  r ? (t.fillStyle = i.letter, D(t, r, h / 2, m * 0.33, 28)) : e && (t.fillStyle = i.letter, t.font = `700 ${n.compact && e === n.count ? e.length <= 2 ? 22 : e.length === 3 ? 20 : 17 : 18}px ${i.font}`, t.textAlign = "center", t.textBaseline = "middle", t.fillText(e, h / 2, m * 0.33)), t.fillStyle = i.surface, t.fill(new Path2D(q)), n.count && !n.compact && (t.fillStyle = i.ink, t.font = `400 10px ${i.font}`, t.textAlign = "center", t.textBaseline = "middle", t.fillText(n.count, h / 2, m * 0.65));
}
function M(t, n, i, o, l) {
  if (typeof document > "u") return;
  const e = f(o, n, i), r = f(o, n, i), u = e.getContext("2d", { willReadFrequently: !0 }), a = r.getContext("2d", { willReadFrequently: !0 });
  if (!(!u || !a))
    return u.scale(o, o), t(u), a.shadowColor = "rgba(0, 0, 0, 0.25)", a.shadowBlur = 4 * o, a.shadowOffsetY = 4 * o, l === "active" && (a.filter = "saturate(2)"), a.drawImage(e, 0, 0), a.getImageData(0, 0, r.width, r.height);
}
function J(t, n, i) {
  if (!(typeof document > "u")) {
    if (t.state === "ring") {
      const o = f(i), l = o.getContext("2d", { willReadFrequently: !0 });
      return l ? (l.scale(i, i), l.lineWidth = 3, l.strokeStyle = n.focus, l.stroke(new Path2D($)), l.getImageData(0, 0, o.width, o.height)) : void 0;
    }
    return M((o) => A(o, t, n), h, m, i, t.state);
  }
}
const B = "dot", p = "live";
function K(t) {
  const [n, i, o = "", l = "", e = ""] = t.split("|");
  if (!(n !== B && n !== p || i !== "normal" && i !== "dim" && i !== "active"))
    return { state: i, color: o, initial: l, count: e, ...n === p ? { live: !0 } : {} };
}
function H(t) {
  if (t === "" || t === "1") return 16;
  const n = Number.parseInt(t, 10);
  return !Number.isFinite(n) || n < 10 ? 28 : n < 100 ? 36 : 46;
}
function Q(t, n, i) {
  const o = H(t.count), l = o + 10;
  return M(
    (e) => {
      const r = l / 2;
      t.live && (e.beginPath(), e.arc(r, r, o / 2 + 1.5, 0, Math.PI * 2), e.fillStyle = n.ink, e.fill()), e.beginPath(), e.arc(r, r, o / 2, 0, Math.PI * 2), e.fillStyle = n.surface, e.fill(), e.beginPath(), e.arc(r, r, o / 2 - 2, 0, Math.PI * 2), e.fillStyle = t.state === "dim" ? n.dimmed : t.color || n.neutral, e.fill(), t.state === "active" && (e.lineWidth = 1, e.strokeStyle = t.color || n.neutral, e.stroke());
      const u = o > 16 ? t.count : t.initial;
      if (!u) return;
      e.fillStyle = n.letter;
      const a = o > 16 ? void 0 : k(u);
      if (a) {
        D(e, a, r, r, 11);
        return;
      }
      e.font = `700 ${o > 16 ? 12 : 10}px ${n.font}`, e.textAlign = "center", e.textBaseline = "middle", e.fillText(u, r, r + 0.5);
    },
    l,
    l,
    i,
    t.state
  );
}
const b = "arrow", U = (t) => t.startsWith(`${b}|`) ? { color: t.slice(b.length + 1) } : void 0;
function V(t, n, i) {
  if (typeof document > "u") return;
  const o = 40, l = f(i, o, o), e = l.getContext("2d", { willReadFrequently: !0 });
  if (e)
    return e.scale(i, i), e.beginPath(), e.moveTo(o / 2, 1), e.lineTo(o / 2 + 7, 13), e.lineTo(o / 2 - 7, 13), e.closePath(), e.fillStyle = t || n.neutral, e.fill(), e.lineWidth = 1.5, e.strokeStyle = n.surface, e.stroke(), e.getImageData(0, 0, l.width, l.height);
}
const P = "ringdot", _ = (t) => `${P}|${t}`, x = (t) => t.startsWith(`${P}|`) ? { diameter: Number(t.slice(P.length + 1)) || 16 } : void 0;
function tt(t, n, i) {
  if (typeof document > "u") return;
  const o = t + 14, l = f(i, o, o), e = l.getContext("2d", { willReadFrequently: !0 });
  if (e)
    return e.scale(i, i), e.beginPath(), e.arc(o / 2, o / 2, t / 2 + 3, 0, Math.PI * 2), e.lineWidth = 3, e.strokeStyle = n.focus, e.stroke(), e.getImageData(0, 0, l.width, l.height);
}
const j = "callout", S = "cdot";
function et(t) {
  const [n, i, ...o] = t.split("|");
  if (!(n !== j && n !== S || i !== "normal" && i !== "dim"))
    return { dot: n === S, state: i, color: o.join("|") };
}
const c = 6, z = { width: 40, height: 31, bodyHeight: 24, tail: 5, rim: 1.5 };
function N(t, n) {
  const i = v(t), o = v(n.surface), l = v(n.ink);
  if (!i || !o || !l) return n.surface;
  for (let e = 17; e > 0; e--) {
    const r = o.map((u, a) => Math.round(u + (i[a] - u) * e / 100));
    if (L(r, l) >= 4.5) return `rgb(${r.join(", ")})`;
  }
  return n.surface;
}
function nt(t) {
  const n = (i) => i * t;
  return {
    stretchX: [
      [n(13), n(15)],
      [n(25), n(27)]
    ],
    stretchY: [[n(11), n(13)]],
    content: [n(12), n(3), n(28), n(21)]
  };
}
function it(t, n, i, o) {
  if (typeof document > "u") return;
  const { width: l, height: e, bodyHeight: r, tail: u, rim: a } = z, y = f(o, l, e), d = y.getContext("2d", { willReadFrequently: !0 });
  if (!d) return;
  d.scale(o, o);
  const C = t === "dim" ? i.dimmed : n || i.neutral, I = (s, T) => {
    d.beginPath(), d.roundRect(s, s, l - 2 * s, r - 2 * s, r / 2 - s), d.moveTo(l / 2 - u + s, r - s - 1), d.lineTo(l / 2, e - s), d.lineTo(l / 2 + u - s, r - s - 1), d.closePath(), d.fillStyle = T, d.fill();
  };
  return I(0, C), I(a, N(C, i)), d.getImageData(0, 0, y.width, y.height);
}
function ot(t, n, i, o) {
  if (typeof document > "u") return;
  const l = f(o, c, c), e = l.getContext("2d", { willReadFrequently: !0 });
  if (!e) return;
  e.scale(o, o);
  const r = (u, a) => {
    e.beginPath(), e.arc(c / 2, c / 2, u, 0, Math.PI * 2), e.fillStyle = a, e.fill();
  };
  return t === "dim" ? (r(c / 2, i.ink), r(c / 2 - 1, i.dimmed)) : r(c / 2, n || i.neutral), e.getImageData(0, 0, l.width, l.height);
}
export {
  z as callout,
  c as calloutDotDiameter,
  nt as calloutStretch,
  N as calloutTint,
  f as canvasOf,
  q as countPatch,
  W as disc,
  H as dotDiameter,
  _ as dotRingImageId,
  V as drawArrow,
  it as drawCallout,
  ot as drawCalloutDot,
  Q as drawDot,
  tt as drawDotRing,
  J as drawPin,
  $ as outline,
  U as parseArrowImageId,
  et as parseCalloutImageId,
  K as parseDotImageId,
  x as parseDotRingImageId,
  G as parsePinImageId,
  E as pinClusterRadius,
  m as pinHeight,
  X as pinImageId,
  Y as pinTheme,
  h as pinWidth,
  M as shadowed
};
