import { defineComponent as o, computed as s, openBlock as e, createElementBlock as n, normalizeStyle as a, Fragment as c, renderList as p, toDisplayString as m } from "vue";
const x = /* @__PURE__ */ o({
  __name: "Wordmark",
  props: {
    lines: {},
    minLines: { default: 1 }
  },
  setup(t) {
    const i = t, l = s(() => `calc(${i.minLines}em + 8px)`);
    return (u, d) => (e(), n("span", {
      class: "inline-flex w-fit flex-col justify-center rounded-control border border-primary px-2 py-[3px] text-title-sm uppercase leading-none text-primary",
      style: a({ minHeight: l.value })
    }, [
      (e(!0), n(c, null, p(t.lines, (r) => (e(), n("span", {
        key: r,
        class: "block"
      }, m(r), 1))), 128))
    ], 4));
  }
});
export {
  x as default
};
