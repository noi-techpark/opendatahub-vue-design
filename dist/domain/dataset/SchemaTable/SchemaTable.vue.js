import { defineComponent as U, useModel as q, ref as K, computed as f, useId as X, watch as Y, nextTick as G, openBlock as i, createElementBlock as d, normalizeClass as r, unref as M, createElementVNode as a, createTextVNode as _, toDisplayString as u, renderSlot as J, Fragment as b, renderList as Q, normalizeStyle as C, createCommentVNode as h, createBlock as Z, resolveDynamicComponent as ee, withCtx as te, createVNode as x, mergeModels as oe } from "vue";
import { wrapAnywhere as ae } from "../../../utils/classes.js";
import { fillTemplate as le } from "../../../utils/fillTemplate.js";
import { useElementSize as re } from "../../../utils/useElementSize.js";
import ne from "../TypeBadge/TypeBadge.vue.js";
import $ from "./MarkedText.vue.js";
import se from "./SchemaFieldDetails.vue.js";
const ie = ["aria-label", "data-layout"], ce = { role: "rowgroup" }, de = { role: "columnheader" }, ue = {
  role: "columnheader",
  class: "sr-only"
}, pe = { role: "rowgroup" }, fe = ["data-field", "onClick"], ve = {
  key: 1,
  class: "ml-1.5 flex-none font-sans text-tag uppercase text-danger"
}, me = ["aria-label", "aria-expanded", "aria-controls", "data-tip", "onClick"], be = 760, L = 16, E = 12, he = 6, xe = 0.05, ge = 0.1, S = "grid-cols-[minmax(220px,30%)_116px_104px_minmax(0,1fr)_24px] gap-x-3.5", ye = "grid-cols-[minmax(0,1fr)_auto_auto_20px] gap-x-2", we = "bg-[repeating-linear-gradient(to_right,transparent_0_7px,rgb(var(--color-line))_7px_8px,transparent_8px_16px)]", ke = "relative inline-flex size-5 items-center justify-center rounded-full border p-0 before:absolute before:-inset-y-1.5 before:-left-5 before:-right-[3px] before:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", _e = "after:pointer-events-none after:absolute after:bottom-[calc(100%+6px)] after:right-0 after:z-10 after:whitespace-nowrap after:rounded-inner after:bg-ink after:px-2 after:py-[3px] after:font-sans after:text-caption after:text-surface after:opacity-0 after:transition-opacity after:content-[attr(data-tip)] hover:after:opacity-100 focus-visible:after:opacity-100", $e = /* @__PURE__ */ U({
  __name: "SchemaTable",
  props: /* @__PURE__ */ oe({
    fields: {},
    caption: { default: "Fields of the distribution" },
    labels: { default: () => ({}) },
    locale: { default: void 0 },
    highlight: { default: "" },
    linkFor: { type: Function, default: void 0 },
    scrollTo: { default: void 0 }
  }, {
    open: { default: void 0 },
    openModifiers: {}
  }),
  emits: ["update:open"],
  setup(v) {
    const O = {
      field: "Field",
      type: "Type",
      filled: "Filled",
      description: "Description",
      noData: "no data",
      deprecated: "Deprecated",
      details: "Details",
      hideDetails: "Hide details",
      detailsFor: "Details for {path}",
      copyPath: "Copy path",
      copyLink: "Copy link",
      copied: "Copied",
      copyFailed: "Copy failed",
      distinctOne: "{count} distinct value",
      distinctOther: "{count} distinct values",
      topValues: "Most frequent values",
      topValuesKept: "first {shown} of {total} kept",
      showAllValues: "Show all {count} values",
      showFewerValues: "Show fewer values"
    }, s = v, c = q(v, "open"), T = K(), { width: F } = re(T), l = f(() => F.value > 0 && F.value < be), n = f(() => ({ ...O, ...s.labels })), P = f(() => new Intl.NumberFormat(s.locale)), V = f(() => new Intl.PluralRules(s.locale)), A = (e) => P.value.format(e), z = (e) => V.value.select(e) === "one" ? "one" : "other", D = f(() => new Intl.NumberFormat(s.locale, { style: "percent", maximumFractionDigits: 1 })), B = (e) => e < xe ? `<${D.value.format(ge / 100)}` : D.value.format(e / 100), j = f(() => {
      const e = /* @__PURE__ */ new Map();
      return s.fields.map((o) => {
        const t = o.parent === void 0 ? 0 : (e.get(o.parent) ?? -1) + 1;
        e.set(o.id, t);
        const p = o.nullPercent === void 0 ? void 0 : Math.max(0, 100 - o.nullPercent);
        return { field: o, depth: t, indent: Math.min(t, he), filled: p, empty: o.nullPercent !== void 0 && o.nullPercent >= 100 };
      });
    }), N = `${X()}-details`;
    function I(e) {
      c.value = c.value === e ? void 0 : e;
    }
    function R(e, o) {
      e.target.closest("button, a, input, select, textarea") || window.getSelection()?.toString() || I(o);
    }
    const g = /* @__PURE__ */ new Map(), W = (e, o) => {
      o instanceof Element ? g.set(e, o) : g.delete(e);
    }, H = f(() => s.scrollTo !== void 0 && s.fields.some((e) => e.id === s.scrollTo));
    let y;
    return Y(
      [() => s.scrollTo, H],
      async ([e, o]) => {
        if (e === void 0) {
          y = void 0;
          return;
        }
        !o || y === e || (y = e, await G(), g.get(e)?.scrollIntoView({ block: "center" }));
      },
      { immediate: !0, flush: "post" }
    ), (e, o) => (i(), d("div", {
      ref_key: "root",
      ref: T,
      role: "table",
      "aria-label": v.caption,
      "data-layout": l.value ? "compact" : "wide",
      class: r(["w-full", M(ae)])
    }, [
      a("div", ce, [
        a("div", {
          role: "row",
          class: r([
            "items-center border-b border-line text-caption font-bold text-ink-muted",
            l.value ? e.$slots["field-help"] ? "flex px-1 py-1.5" : "sr-only" : `grid px-2 py-1.5 ${S}`
          ])
        }, [
          a("div", de, [
            _(u(n.value.field) + " ", 1),
            J(e.$slots, "field-help")
          ]),
          a("div", {
            role: "columnheader",
            class: r(l.value ? "sr-only" : "")
          }, u(n.value.type), 3),
          a("div", {
            role: "columnheader",
            class: r(l.value ? "sr-only" : "")
          }, u(n.value.filled), 3),
          a("div", {
            role: "columnheader",
            class: r(l.value ? "sr-only" : "")
          }, u(n.value.description), 3),
          a("div", ue, u(n.value.details), 1)
        ], 2)
      ]),
      a("div", pe, [
        (i(!0), d(b, null, Q(j.value, ({ field: t, indent: p, filled: w, empty: k }) => (i(), d(b, {
          key: t.id
        }, [
          a("div", {
            ref_for: !0,
            ref: (m) => W(t.id, m),
            role: "row",
            "data-field": t.id,
            class: r([
              "group grid cursor-pointer items-center border-b py-[5px] text-body-sm leading-5 hover:bg-surface-sunken",
              l.value ? `${ye} pr-1` : `${S} px-2`,
              c.value === t.id ? "border-b-transparent bg-surface-sunken shadow-[inset_3px_0_0_rgb(var(--color-accent))]" : "border-line"
            ]),
            style: C(l.value ? { paddingLeft: `${p * E + 4}px` } : void 0),
            onClick: (m) => R(m, t.id)
          }, [
            a("div", {
              role: "cell",
              class: r([
                "flex min-w-0 items-center self-stretch font-mono",
                l.value ? "col-start-1 row-start-1" : "",
                k ? "text-ink-muted" : ""
              ])
            }, [
              !l.value && p > 0 ? (i(), d("span", {
                key: 0,
                "aria-hidden": "true",
                class: r(["-my-[5px] flex-none self-stretch", we]),
                style: C({ width: `${p * L}px` })
              }, null, 6)) : h("", !0),
              (i(), Z(ee(t.deprecated ? "s" : "span"), {
                class: r(["px-0.5 decoration-ink-muted", t.group ? "font-bold" : "", t.deprecated ? "text-ink-muted" : ""])
              }, {
                default: te(() => [
                  x($, {
                    text: t.name,
                    needle: v.highlight
                  }, null, 8, ["text", "needle"])
                ]),
                _: 2
              }, 1032, ["class"])),
              t.deprecated ? (i(), d("span", ve, u(n.value.deprecated), 1)) : h("", !0)
            ], 2),
            a("div", {
              role: "cell",
              class: r(["flex justify-self-start", l.value ? "col-start-3 row-start-1" : ""])
            }, [
              x(ne, {
                type: t.type
              }, null, 8, ["type"])
            ], 2),
            a("div", {
              role: "cell",
              class: r([
                "flex items-center tabular-nums",
                l.value ? "col-start-2 row-start-1 gap-1.5 text-caption" : "gap-2",
                k ? "text-ink-muted" : ""
              ])
            }, [
              k ? (i(), d(b, { key: 0 }, [
                _(u(n.value.noData), 1)
              ], 64)) : w !== void 0 ? (i(), d(b, { key: 1 }, [
                a("span", {
                  "aria-hidden": "true",
                  class: r(["h-1 flex-none overflow-hidden rounded-full bg-line", l.value ? "w-7" : "w-10"])
                }, [
                  a("span", {
                    class: "block h-full min-w-0.5 bg-accent",
                    style: C({ width: `${w}%` })
                  }, null, 4)
                ], 2),
                _(" " + u(B(w)), 1)
              ], 64)) : h("", !0)
            ], 2),
            a("div", {
              role: "cell",
              class: r(["min-w-0 text-ink-muted", l.value ? "col-span-4 row-start-2" : ""])
            }, [
              x($, {
                text: t.description ?? "",
                needle: v.highlight
              }, null, 8, ["text", "needle"])
            ], 2),
            a("div", {
              role: "cell",
              class: r(["flex justify-self-end", l.value ? "col-start-4 row-start-1" : ""])
            }, [
              a("button", {
                type: "button",
                "aria-label": M(le)(n.value.detailsFor, { path: t.id }),
                "aria-expanded": c.value === t.id,
                "aria-controls": c.value === t.id ? N : void 0,
                "data-tip": c.value === t.id ? n.value.hideDetails : n.value.details,
                class: r([
                  ke,
                  _e,
                  c.value === t.id ? "border-ink bg-ink text-surface" : "border-ink-subtle bg-surface text-ink-muted hover:border-ink hover:text-ink group-hover:border-ink group-hover:text-ink"
                ]),
                onClick: (m) => I(t.id)
              }, [...o[0] || (o[0] = [
                a("span", {
                  "aria-hidden": "true",
                  class: "font-serif text-body-sm font-bold italic leading-none"
                }, "i", -1)
              ])], 10, me)
            ], 2)
          ], 14, fe),
          c.value === t.id ? (i(), d("div", {
            key: 0,
            id: N,
            role: "row",
            class: "block border-b border-line bg-surface-sunken"
          }, [
            x(se, {
              field: t,
              labels: n.value,
              link: v.linkFor?.(t.id),
              indent: l.value ? p * E + 8 : p * L + 26,
              format: A,
              plural: z
            }, null, 8, ["field", "labels", "link", "indent"])
          ])) : h("", !0)
        ], 64))), 128))
      ])
    ], 10, ie));
  }
});
export {
  $e as default
};
