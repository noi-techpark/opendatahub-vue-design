import { ref as s, watch as h, onBeforeUnmount as d } from "vue";
const v = (u) => {
  const t = s(0), n = s(0);
  let e;
  const c = h(
    u,
    (o) => {
      if (e?.disconnect(), e = void 0, o == null) return;
      const r = o.getBoundingClientRect();
      t.value = r.width, n.value = r.height, !(typeof ResizeObserver > "u") && (e = new ResizeObserver((l) => {
        const i = l[0]?.contentRect;
        i != null && (t.value = i.width, n.value = i.height);
      }), e.observe(o));
    },
    { flush: "post", immediate: !0 }
  );
  return d(() => {
    c(), e?.disconnect();
  }), { width: t, height: n };
};
export {
  v as useElementSize
};
