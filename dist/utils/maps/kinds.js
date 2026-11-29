import { tokenExists as m, tokenCss as p } from "./colors.js";
import { kindColor as c } from "./pin.js";
const k = ["map-kind-1", "map-kind-2", "map-kind-3", "map-kind-4", "map-kind-5", "map-kind-6", "map-kind-7", "map-kind-8"];
function u(t, r) {
  return m(t, r) ? p(t, r) : t;
}
function b(t, r, n) {
  const o = r?.[t]?.color;
  return o ? u(o, n) : c(t);
}
function g(t, r, n) {
  const o = r?.[t]?.color;
  return o ? u(o, n) : c(t, 70, 40);
}
function d(t) {
  const r = /^hsl\(\s*(-?[\d.]+)/.exec(t);
  if (r) return (Number(r[1]) % 360 + 360) % 360;
  const n = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(t);
  if (!n) return;
  const [o, e, s] = [Number(n[1]) / 255, Number(n[2]) / 255, Number(n[3]) / 255], i = Math.max(o, e, s), a = i - Math.min(o, e, s);
  return a === 0 ? void 0 : ((i === o ? (e - s) / a % 6 : i === e ? (s - o) / a + 2 : (o - e) / a + 4) * 60 + 360) % 360;
}
function x(t, r = 30) {
  const n = Object.entries(t).flatMap(([e, s]) => {
    const i = d(s);
    return i === void 0 ? [] : [[e, i]];
  }), o = [];
  for (let e = 0; e < n.length; e++)
    for (let s = e + 1; s < n.length; s++) {
      const i = Math.abs(n[e][1] - n[s][1]);
      Math.min(i, 360 - i) < r && o.push([n[e][0], n[s][0]]);
    }
  return o;
}
export {
  x as closeKinds,
  d as hueOf,
  k as mapKindTokens,
  b as pinColorOf,
  u as resolveColor,
  g as shapeColorOf
};
