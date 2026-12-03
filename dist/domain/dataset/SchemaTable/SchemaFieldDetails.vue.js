import { defineComponent as F, ref as $, computed as r, openBlock as a, createElementBlock as s, normalizeStyle as p, createElementVNode as i, toDisplayString as o, createVNode as C, createBlock as x, createCommentVNode as c, Fragment as h, createTextVNode as y, renderList as L, withCtx as N, unref as O } from "vue";
import S from "../../../components/actions/Button/Button.vue.js";
import k from "../../../components/actions/CopyButton/CopyButton.vue.js";
import { fillTemplate as m } from "../../../utils/fillTemplate.js";
const T = { class: "mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-body-sm" }, A = { class: "rounded-inner bg-surface-muted px-1.5 py-px font-mono" }, B = {
  key: 0,
  class: "mb-2.5 flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-ink-muted"
}, E = { key: 0 }, D = { key: 1 }, P = { class: "mb-1 text-body-sm font-bold" }, z = {
  key: 0,
  class: "font-normal text-ink-muted"
}, K = { class: "flex max-w-[30rem] flex-col gap-[3px] text-caption" }, M = { class: "relative min-w-0 flex-1 px-1.5 py-px font-mono" }, U = { class: "relative" }, j = { class: "w-16 flex-none text-right tabular-nums text-ink-muted" }, g = 5, J = /* @__PURE__ */ F({
  __name: "SchemaFieldDetails",
  props: {
    field: {},
    labels: {},
    link: {},
    indent: {},
    format: { type: Function },
    plural: { type: Function }
  },
  setup(e) {
    const t = e, u = $(!1), n = r(() => t.field.topValues ?? []), w = r(() => u.value ? n.value : n.value.slice(0, g)), V = r(() => Math.max(1, ...n.value.map((l) => l.count))), v = r(() => {
      const l = t.field.topValuesTotal;
      return l !== void 0 && l > n.value.length ? m(t.labels.topValuesKept, { shown: t.format(n.value.length), total: t.format(l) }) : void 0;
    }), b = r(() => {
      const l = t.field.distinct;
      if (l === void 0) return;
      if (typeof l == "string") return m(t.labels.distinctOther, { count: l });
      const f = t.plural(l) === "one" ? t.labels.distinctOne : t.labels.distinctOther;
      return m(f, { count: t.format(l) });
    });
    return (l, f) => (a(), s("div", {
      role: "cell",
      "aria-colspan": "5",
      class: "pb-3.5 pr-2 pt-1.5",
      style: p({ paddingLeft: `${e.indent}px` })
    }, [
      i("div", T, [
        i("code", A, o(e.field.id), 1),
        C(k, {
          variant: "link",
          value: e.field.id,
          label: e.labels.copyPath,
          "copied-label": e.labels.copied,
          "failed-label": e.labels.copyFailed
        }, null, 8, ["value", "label", "copied-label", "failed-label"]),
        e.link ? (a(), x(k, {
          key: 0,
          variant: "link",
          value: e.link,
          label: e.labels.copyLink,
          "copied-label": e.labels.copied,
          "failed-label": e.labels.copyFailed
        }, null, 8, ["value", "label", "copied-label", "failed-label"])) : c("", !0)
      ]),
      e.field.subtype || b.value ? (a(), s("p", B, [
        e.field.subtype ? (a(), s("span", E, o(e.field.subtype), 1)) : c("", !0),
        b.value ? (a(), s("span", D, o(b.value), 1)) : c("", !0)
      ])) : c("", !0),
      n.value.length ? (a(), s(h, { key: 1 }, [
        i("p", P, [
          y(o(e.labels.topValues) + " ", 1),
          v.value ? (a(), s("span", z, "· " + o(v.value), 1)) : c("", !0)
        ]),
        i("ul", K, [
          (a(!0), s(h, null, L(w.value, (d) => (a(), s("li", {
            key: d.value,
            class: "flex items-baseline gap-3"
          }, [
            i("span", M, [
              i("span", {
                class: "absolute inset-y-0 left-0 bg-accent/15",
                "aria-hidden": "true",
                style: p({ width: `${d.count / V.value * 100}%` })
              }, null, 4),
              i("span", U, o(d.value), 1)
            ]),
            i("span", j, o(e.format(d.count)), 1)
          ]))), 128))
        ]),
        n.value.length > g ? (a(), x(S, {
          key: 0,
          variant: "link",
          class: "mt-1.5 text-body-sm",
          "aria-expanded": u.value,
          onClick: f[0] || (f[0] = (d) => u.value = !u.value)
        }, {
          default: N(() => [
            y(o(u.value ? e.labels.showFewerValues : O(m)(e.labels.showAllValues, { count: e.format(n.value.length) })), 1)
          ]),
          _: 1
        }, 8, ["aria-expanded"])) : c("", !0)
      ], 64)) : c("", !0)
    ], 4));
  }
});
export {
  J as default
};
