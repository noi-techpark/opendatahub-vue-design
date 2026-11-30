import { ref as u, watch as c, onBeforeUnmount as d } from "vue";
const f = (i) => {
  const t = u(0);
  let e;
  const r = c(
    i,
    (n) => {
      e?.disconnect(), e = void 0, n != null && (t.value = n.getBoundingClientRect().width, !(typeof ResizeObserver > "u") && (e = new ResizeObserver((s) => {
        const o = s[0]?.contentRect;
        o != null && (t.value = o.width);
      }), e.observe(n)));
    },
    { flush: "post", immediate: !0 }
  );
  return d(() => {
    r(), e?.disconnect();
  }), t;
};
export {
  f as useElementWidth
};
