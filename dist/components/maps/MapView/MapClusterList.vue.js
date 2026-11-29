import { defineComponent as f, openBlock as o, createElementBlock as i, Fragment as x, renderList as k, createElementVNode as s, normalizeClass as y, unref as g, toDisplayString as n, createCommentVNode as r, createBlock as b, withCtx as d, createTextVNode as m, createVNode as h } from "vue";
import { focusRing as v } from "../../../utils/classes.js";
import c from "../../actions/Button/Button.vue.js";
const p = { class: "flex flex-col gap-3" }, C = {
  key: 0,
  class: "-mx-1 max-h-64 divide-y divide-line overflow-auto"
}, z = ["aria-pressed", "onClick"], L = {
  key: 1,
  class: "text-body-sm text-ink-muted"
}, B = { class: "flex flex-wrap gap-2" }, D = /* @__PURE__ */ f({
  __name: "MapClusterList",
  props: {
    members: {},
    zoomLabel: {},
    moreLabel: {},
    partial: {},
    more: { type: Boolean },
    loading: { type: Boolean },
    selected: {}
  },
  emits: ["choose", "zoom", "more"],
  setup(e, { emit: u }) {
    const a = u;
    return (w, l) => (o(), i("div", p, [
      e.members.length ? (o(), i("ul", C, [
        (o(!0), i(x, null, k(e.members, (t) => (o(), i("li", {
          key: t.id
        }, [
          s("button", {
            type: "button",
            "aria-pressed": e.selected === t.id,
            class: y([
              "block w-full rounded-inner px-2 py-2 text-left text-body hover:bg-surface-muted pointer-coarse:min-h-touch",
              e.selected === t.id ? "bg-ink text-primary-on hover:bg-ink" : "text-ink",
              g(v)
            ]),
            onClick: (N) => a("choose", t)
          }, n(t.label), 11, z)
        ]))), 128))
      ])) : r("", !0),
      e.partial ? (o(), i("p", L, n(e.partial), 1)) : r("", !0),
      s("div", B, [
        e.more ? (o(), b(c, {
          key: 0,
          size: "sm",
          loading: e.loading,
          onClick: l[0] || (l[0] = (t) => a("more"))
        }, {
          default: d(() => [
            m(n(e.moreLabel), 1)
          ]),
          _: 1
        }, 8, ["loading"])) : r("", !0),
        h(c, {
          size: "sm",
          variant: "primary",
          onClick: l[1] || (l[1] = (t) => a("zoom"))
        }, {
          default: d(() => [
            m(n(e.zoomLabel), 1)
          ]),
          _: 1
        })
      ])
    ]));
  }
});
export {
  D as default
};
