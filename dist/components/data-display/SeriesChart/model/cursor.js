import { lowerBound as l } from "./lines.js";
const m = (r, t, o) => {
  const n = l(r, t), e = r[n - 1], s = r[n], u = e == null || s != null && s.t - t < t - e.t ? s : e;
  return u != null && Math.abs(u.t - t) <= o / 2 ? u : void 0;
}, c = (r, t) => Math.min(t.to, Math.max(t.from, r)), f = (r, t, o) => {
  const n = o.to - o.from, e = t ?? o.to, s = t == null ? 0 : n / 100;
  switch (r) {
    case "ArrowLeft":
    case "ArrowDown":
      return c(e - s, o);
    case "ArrowRight":
    case "ArrowUp":
      return c(e + s, o);
    case "PageDown":
      return c(e - n / 10, o);
    case "PageUp":
      return c(e + n / 10, o);
    case "Home":
      return o.from;
    case "End":
      return o.to;
    case "Escape":
      return t == null ? null : void 0;
    default:
      return null;
  }
};
export {
  c as clampTime,
  m as numberAt,
  f as stepCursor
};
