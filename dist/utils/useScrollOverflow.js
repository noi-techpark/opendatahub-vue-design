import { ref as d, onMounted as v, watch as a, onBeforeUnmount as m, computed as b } from "vue";
const l = (n) => {
  const r = n && "$el" in n ? n.$el : n;
  return r instanceof HTMLElement ? r : void 0;
};
function L(n) {
  const r = d({ start: !1, end: !1 });
  let s, i;
  function o() {
    const e = l(n.value);
    e && (r.value = { start: e.scrollLeft > 1, end: e.scrollLeft + e.clientWidth < e.scrollWidth - 1 });
  }
  function c(e) {
    s?.disconnect(), s?.observe(e);
    for (const t of Array.from(e.children)) s?.observe(t);
  }
  function f() {
    u();
    const e = l(n.value);
    e && (e.addEventListener("scroll", o, { passive: !0 }), typeof ResizeObserver < "u" && (s = new ResizeObserver(o), c(e)), typeof MutationObserver < "u" && (i = new MutationObserver(() => {
      c(e), o();
    }), i.observe(e, { childList: !0 })), o());
  }
  function u() {
    s?.disconnect(), i?.disconnect(), l(n.value)?.removeEventListener("scroll", o);
  }
  return v(f), a(n, (e, t) => {
    l(t)?.removeEventListener("scroll", o), f();
  }, { flush: "post" }), m(u), { overflow: b(() => {
    const { start: e, end: t } = r.value;
    return e && t ? "both" : e ? "start" : t ? "end" : "none";
  }), measure: o };
}
export {
  L as useScrollOverflow
};
