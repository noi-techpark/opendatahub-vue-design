import { defineComponent as fe, useModel as ve, computed as u, reactive as A, onBeforeUnmount as pe, watch as D, watchEffect as he, ref as ye, useId as ge, openBlock as r, createElementBlock as c, createElementVNode as v, normalizeClass as g, unref as b, createTextVNode as be, toDisplayString as m, createCommentVNode as p, createVNode as Q, withDirectives as ke, Fragment as I, renderList as W, createBlock as Z, vShow as xe, mergeModels as ee } from "vue";
import { ChevronDown as _e } from "@lucide/vue";
import { focusRing as $ } from "../../../utils/classes.js";
import { leafLayers as we } from "../../../utils/maps/contract.js";
import { filtersUrl as Ve, keyFiltersUrls as Fe, keysFiltersUrl as Me, mergeLayerFilters as Ee, normalizeLayerFilter as T, restrictLayerFilter as te, layerFilterProblem as le, fetchLayerFilters as Ce } from "../../../utils/maps/layerFilters.js";
import Le from "../../forms/Checkbox/Checkbox.vue.js";
import Ne from "../../forms/SegmentedControl/SegmentedControl.vue.js";
import Oe from "../../forms/TextInput/TextInput.vue.js";
const Se = ["aria-label"], Ue = ["aria-expanded", "aria-controls"], Be = {
  key: 0,
  class: "font-normal text-ink-muted"
}, je = { class: "flex items-center gap-2" }, ze = {
  key: 0,
  "aria-hidden": "true",
  class: "rounded-inner bg-danger-soft px-1.5 text-caption font-bold text-danger"
}, Ae = { class: "flex flex-wrap items-baseline gap-x-2 px-3" }, De = ["id"], Ie = ["aria-labelledby"], $e = ["id"], Te = {
  key: 0,
  class: "text-caption text-ink-muted"
}, Ke = { class: "mt-2 flex max-h-48 flex-col gap-1 overflow-y-auto" }, Ye = {
  key: 1,
  class: "mt-1 text-caption text-ink-muted"
}, qe = 12, Ze = /* @__PURE__ */ fe({
  __name: "MapLayerFilters",
  props: /* @__PURE__ */ ee({
    layers: {},
    visible: { default: void 0 },
    names: { default: () => ({}) },
    labels: { default: () => ({}) },
    locale: { default: void 0 },
    open: { type: Boolean, default: !1 },
    searchFrom: { default: 8 }
  }, {
    modelValue: { default: () => ({}) },
    modelModifiers: {}
  }),
  emits: /* @__PURE__ */ ee(["apply"], ["update:modelValue"]),
  setup(C, { emit: ae }) {
    const h = C, d = ve(C, "modelValue"), oe = ae, s = u(() => ({
      title: "Filters",
      active: "{count} set",
      all: "All",
      yes: "Yes",
      no: "No",
      search: "Search {name}",
      noMatches: "No value matches.",
      onlyFor: "Only {layers}",
      other: "{count} more with other values",
      clear: "Clear filters",
      loading: "Loading filters",
      failed: "Some filters could not be loaded; those layers are shown unfiltered.",
      failedBadge: "Error",
      retry: "Try again",
      tooMany: "No more values can be chosen.",
      ...h.labels
    })), K = u(() => new Intl.NumberFormat(h.locale)), k = (e, t) => e.replace(/\{(\w+)\}/g, (l, a) => {
      const n = t[a];
      return n === void 0 ? l : typeof n == "number" ? K.value.format(n) : n;
    }), f = A(/* @__PURE__ */ new Map()), L = new AbortController();
    pe(() => L.abort());
    function V(e, t = "failed") {
      f.has(e) || (f.set(e, { status: "loading" }), Ce(e, fetch, L.signal).then(
        (l) => f.set(e, { status: "ready", filters: l }),
        (l) => {
          L.signal.aborted || f.set(e, t === "empty" && l.status === 404 ? { status: "ready", filters: [] } : { status: "failed" });
        }
      ));
    }
    const Y = (e) => !h.visible || h.visible.includes(e), i = u(
      () => we(h.layers).flatMap((e) => {
        const t = Y(e.id) && e.source?.type === "tiles" ? Ve(e.source.url) : void 0;
        if (!t) return [];
        const l = Fe(t);
        if (!l.length) return [{ layer: e, url: t, keys: [] }];
        const a = new Map((e.children ?? []).map((o) => [o.id, o.title])), n = l.filter(({ key: o }) => !a.has(o) || Y(o));
        if (!n.length) return [];
        const y = n.length === l.length ? t : Me(t, n.map(({ key: o }) => o));
        return [{ layer: e, url: y, keys: n.map(({ key: o, url: E }) => ({ title: a.get(o) ?? o, url: E })) }];
      })
    ), x = (e) => {
      const t = f.get(e);
      return t?.status === "ready" ? t.filters : void 0;
    }, N = (e) => e.keys.length > 0 && e.keys.length <= qe;
    D(i, (e) => e.forEach((t) => V(t.url)), { immediate: !0 }), D(
      () => i.value.filter((e) => N(e) && x(e.url)?.length),
      (e) => e.forEach((t) => t.keys.forEach((l) => V(l.url, "empty")))
    );
    const q = A(/* @__PURE__ */ new Map());
    he(() => {
      for (const e of i.value) {
        const t = x(e.url);
        t && q.set(e.layer.id, t);
      }
    });
    const O = (e) => x(e.url) ?? q.get(e.layer.id), _ = u(() => Ee(i.value.map((e) => O(e) ?? []))), ne = u(
      () => i.value.flatMap((e) => {
        const t = (l) => {
          const a = x(l);
          return a ? new Set(a.map((n) => n.name)) : void 0;
        };
        return N(e) ? e.keys.map((l) => ({ ...l, names: t(l.url) })) : [{ title: e.layer.title, url: e.url, names: t(e.url) }];
      })
    );
    function J(e) {
      const t = ne.value;
      if (t.length < 2 || t.some((a) => !a.names)) return;
      const l = t.filter((a) => a.names.has(e));
      return l.length < t.length ? l.map((a) => a.title).join(", ") : void 0;
    }
    const S = (e) => f.get(e.url)?.status ?? "loading", P = u(() => i.value.some((e) => S(e) === "loading")), F = u(() => i.value.some((e) => S(e) === "failed"));
    function se() {
      for (const e of [...f.keys()]) f.get(e)?.status === "failed" && f.delete(e);
      i.value.forEach((e) => V(e.url)), i.value.filter((e) => N(e) && x(e.url)?.length).forEach((e) => e.keys.forEach((t) => V(t.url, "empty")));
    }
    const re = u(() => {
      const e = T(d.value), t = Object.keys(e).length > 0, l = {}, a = [];
      for (const n of i.value) {
        const y = O(n);
        !y && S(n) === "loading" && t ? a.push(n.layer.id) : l[n.layer.id] = te(e, y ?? []);
      }
      return { filters: l, pending: a };
    });
    let R = "";
    D(
      re,
      ({ filters: e, pending: t }) => {
        const l = JSON.stringify([e, t]);
        l !== R && (R = l, oe("apply", e, t));
      },
      { immediate: !0 }
    );
    const ue = u(() => new Set(_.value.map((e) => e.name))), U = u(() => {
      const e = T(d.value);
      return new Set(i.value.flatMap((t) => Object.keys(te(e, O(t) ?? [])))).size;
    });
    function X(e, t) {
      const l = { ...d.value, [e]: t };
      t.length || delete l[e], !le(l) && (d.value = T(l));
    }
    const ie = (e) => {
      const t = d.value[e] ?? [];
      return t.length === 1 ? t[0] : "all";
    };
    function ce(e, t, l) {
      const a = d.value[e] ?? [];
      X(e, l ? [...a, t] : a.filter((n) => n !== t));
    }
    const B = A({}), M = u(() => {
      const e = /* @__PURE__ */ new Map();
      for (const t of _.value) {
        if (t.type !== "enum") continue;
        const l = d.value[t.name] ?? [], a = new Set(t.values.map((o) => o.value)), n = (B[t.name] ?? "").trim().toLowerCase(), y = [...l.filter((o) => !a.has(o)).map((o) => ({ value: o, count: void 0 })), ...t.values];
        e.set(
          t.name,
          y.filter((o) => !n || o.value.toLowerCase().includes(n)).map((o) => {
            const E = l.includes(o.value);
            return {
              value: o.value,
              count: o.count === void 0 ? void 0 : K.value.format(o.count),
              checked: E,
              disabled: !E && le({ ...d.value, [t.name]: [...l, o.value] }) !== void 0
            };
          })
        );
      }
      return e;
    }), de = u(() => [...M.value.values()].some((e) => e.some((t) => t.disabled))), G = u(() => F.value ? s.value.failed : de.value ? s.value.tooMany : P.value && !_.value.length ? s.value.loading : ""), me = () => {
      d.value = Object.fromEntries(Object.entries(d.value).filter(([e]) => !ue.value.has(e)));
    }, w = ye(h.open), j = ge(), z = (e) => h.names[e] ?? e, H = (e) => `${j}-${e}`;
    return (e, t) => i.value.length && (_.value.length || P.value || F.value) ? (r(), c("section", {
      key: 0,
      "aria-label": s.value.title,
      class: "w-72 max-w-full self-start rounded-control border border-line bg-surface text-body text-ink"
    }, [
      v("button", {
        type: "button",
        "aria-expanded": w.value,
        "aria-controls": b(j),
        class: g(["flex w-full items-center justify-between gap-2 rounded-control px-3 py-2 text-left text-body font-bold hover:bg-surface-muted pointer-coarse:min-h-touch", b($)]),
        onClick: t[0] || (t[0] = (l) => w.value = !w.value)
      }, [
        v("span", null, [
          be(m(s.value.title), 1),
          U.value ? (r(), c("span", Be, " · " + m(k(s.value.active, { count: U.value })), 1)) : p("", !0)
        ]),
        v("span", je, [
          F.value ? (r(), c("span", ze, m(s.value.failedBadge), 1)) : p("", !0),
          Q(b(_e), {
            class: g(["size-4 shrink-0 transition-transform", w.value ? "rotate-180" : ""]),
            "aria-hidden": "true"
          }, null, 8, ["class"])
        ])
      ], 10, Ue),
      v("div", Ae, [
        v("p", {
          role: "status",
          class: g(["text-caption text-ink-muted", G.value ? "pb-2" : ""])
        }, m(G.value), 3),
        F.value ? (r(), c("button", {
          key: 0,
          type: "button",
          class: g(["pb-2 text-caption underline underline-offset-2 hover:text-ink-muted", b($)]),
          onClick: se
        }, m(s.value.retry), 3)) : p("", !0)
      ]),
      ke(v("div", {
        id: b(j),
        class: "max-h-[min(28rem,70vh)] overflow-y-auto border-t border-line px-3 pb-3"
      }, [
        (r(!0), c(I, null, W(_.value, (l) => (r(), c("div", {
          key: l.name,
          role: "group",
          "aria-labelledby": H(l.name),
          class: "border-b border-line py-3 last:border-b-0"
        }, [
          v("p", {
            id: H(l.name),
            class: "text-body-sm font-bold"
          }, m(z(l.name)), 9, $e),
          J(l.name) ? (r(), c("p", Te, m(k(s.value.onlyFor, { layers: J(l.name) })), 1)) : p("", !0),
          l.type === "bool" ? (r(), Z(Ne, {
            key: 1,
            class: "mt-2",
            size: "sm",
            block: "",
            options: [
              { value: "all", label: s.value.all },
              { value: "true", label: s.value.yes },
              { value: "false", label: s.value.no }
            ],
            "model-value": ie(l.name),
            "onUpdate:modelValue": (a) => X(l.name, !a || a === "all" ? [] : [a])
          }, null, 8, ["options", "model-value", "onUpdate:modelValue"])) : (r(), c(I, { key: 2 }, [
            l.values.length >= C.searchFrom ? (r(), Z(Oe, {
              key: 0,
              modelValue: B[l.name],
              "onUpdate:modelValue": (a) => B[l.name] = a,
              class: "mt-2",
              type: "search",
              "aria-label": k(s.value.search, { name: z(l.name) }),
              placeholder: k(s.value.search, { name: z(l.name) })
            }, null, 8, ["modelValue", "onUpdate:modelValue", "aria-label", "placeholder"])) : p("", !0),
            v("ul", Ke, [
              (r(!0), c(I, null, W(M.value.get(l.name), (a) => (r(), c("li", {
                key: a.value
              }, [
                Q(Le, {
                  "model-value": a.checked,
                  label: a.value,
                  count: a.count,
                  disabled: a.disabled,
                  "onUpdate:modelValue": (n) => ce(l.name, a.value, n)
                }, null, 8, ["model-value", "label", "count", "disabled", "onUpdate:modelValue"])
              ]))), 128))
            ]),
            v("p", {
              role: "status",
              class: g(["text-caption text-ink-muted", M.value.get(l.name)?.length ? "" : "mt-1"])
            }, m(M.value.get(l.name)?.length ? "" : s.value.noMatches), 3),
            l.other ? (r(), c("p", Ye, m(k(s.value.other, { count: l.other })), 1)) : p("", !0)
          ], 64))
        ], 8, Ie))), 128)),
        U.value ? (r(), c("button", {
          key: 0,
          type: "button",
          class: g(["mt-2 text-body-sm underline underline-offset-2 hover:text-ink-muted", b($)]),
          onClick: me
        }, m(s.value.clear), 3)) : p("", !0)
      ], 8, De), [
        [xe, w.value]
      ])
    ], 8, Se)) : p("", !0);
  }
});
export {
  Ze as default
};
