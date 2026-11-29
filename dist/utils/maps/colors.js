function i(n, t = document.documentElement) {
  const e = getComputedStyle(t).getPropertyValue(`--color-${n}`).trim().split(/\s+/).map(Number);
  return e.length === 3 && e.every(Number.isFinite) ? e : [0, 0, 0];
}
function m(n, t) {
  return `#${i(n, t).map((r) => Math.round(r).toString(16).padStart(2, "0")).join("")}`;
}
function l(n, t) {
  return `rgb(${i(n, t).join(", ")})`;
}
function d(n, t = document.documentElement) {
  return getComputedStyle(t).getPropertyValue(`--color-${n}`).trim() !== "";
}
function a(n) {
  const t = n.trim(), r = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);
  if (r)
    return (r[1].length === 3 ? [...r[1]].map((o) => o + o) : r[1].match(/../g)).map((o) => parseInt(o, 16));
  const e = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(t);
  return e ? [Number(e[1]), Number(e[2]), Number(e[3])] : void 0;
}
function c([n, t, r]) {
  const e = (u) => {
    const o = u / 255;
    return o <= 0.03928 ? o / 12.92 : ((o + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * e(n) + 0.7152 * e(t) + 0.0722 * e(r);
}
function s(n, t) {
  const [r, e] = [c(n), c(t)].sort((u, o) => o - u);
  return (r + 0.05) / (e + 0.05);
}
function g(n) {
  const t = a(n);
  return !!t && s(t, [255, 255, 255]) >= 3 && s(t, [24, 24, 28]) >= 3;
}
export {
  s as contrastRatio,
  g as holdsOnBothBasemaps,
  a as parseColor,
  i as tokenChannels,
  l as tokenCss,
  d as tokenExists,
  m as tokenHex
};
