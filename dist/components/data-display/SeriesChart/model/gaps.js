import { numberAt as h } from "./cursor.js";
import { linePath as s, interpolate as i, stepPath as c, lowerBound as f } from "./lines.js";
const d = (e, t, n) => {
  const o = h(e, t, n);
  return o == null ? void 0 : { point: o, held: !1 };
}, u = (e, t, n, o) => {
  const l = f(e, t), r = e[l], a = e[l - 1];
  return r?.t === t ? { point: r, held: !1 } : a != null && r != null ? o(a, r) : d(e, t, n);
}, p = {
  break: (e) => ({
    threshold: e,
    valueBetween: i,
    path: s,
    read: (t, n) => d(t, n, e),
    dots: !1
  }),
  hold: (e) => ({
    threshold: 1 / 0,
    valueBetween: (t) => t.value,
    path: c,
    read: (t, n) => u(t, n, e, (o) => ({ point: o, held: !0 })),
    dots: !0
  }),
  connect: (e) => ({
    threshold: 1 / 0,
    valueBetween: i,
    path: s,
    read: (t, n) => u(t, n, e, (o, l) => ({ point: l.t - n < n - o.t ? l : o, held: !1 })),
    dots: !0
  })
}, w = (e, t) => p[e](t);
export {
  w as gapPolicy
};
