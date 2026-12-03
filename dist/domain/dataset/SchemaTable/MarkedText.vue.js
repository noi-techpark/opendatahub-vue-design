import { defineComponent as m, computed as d, openBlock as c, createElementBlock as s, Fragment as a, renderList as p, toDisplayString as l, createTextVNode as f } from "vue";
const h = {
  key: 0,
  class: "rounded-inner bg-environment/40 text-inherit"
}, _ = /* @__PURE__ */ m({
  __name: "MarkedText",
  props: {
    text: {},
    needle: {}
  },
  setup(i) {
    const n = i, x = (r) => r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), u = d(() => {
      const r = n.needle.trim();
      if (!r) return [{ text: n.text, match: !1 }];
      const o = [];
      let e = 0;
      for (const t of n.text.matchAll(new RegExp(x(r), "giu")))
        t.index > e && o.push({ text: n.text.slice(e, t.index), match: !1 }), o.push({ text: t[0], match: !0 }), e = t.index + t[0].length;
      return e < n.text.length && o.push({ text: n.text.slice(e), match: !1 }), o;
    });
    return (r, o) => (c(!0), s(a, null, p(u.value, (e, t) => (c(), s(a, { key: t }, [
      e.match ? (c(), s("mark", h, l(e.text), 1)) : (c(), s(a, { key: 1 }, [
        f(l(e.text), 1)
      ], 64))
    ], 64))), 128));
  }
});
export {
  _ as default
};
