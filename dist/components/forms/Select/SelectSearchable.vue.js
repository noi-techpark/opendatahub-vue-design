import { defineComponent as re, useModel as de, ref as g, computed as s, watch as K, nextTick as j, openBlock as u, createBlock as $, unref as o, isRef as I, withCtx as v, createElementBlock as p, normalizeClass as f, toDisplayString as r, createCommentVNode as T, createVNode as x, mergeProps as ce, createElementVNode as V, Fragment as q, renderList as me, createTextVNode as O, mergeModels as ve } from "vue";
import { Check as pe } from "@lucide/vue";
import { ComboboxRoot as fe, ComboboxInput as be, ComboboxPortal as xe, ComboboxContent as ye, ComboboxViewport as Ce, ComboboxItem as H, ComboboxItemIndicator as ke } from "reka-ui";
import { fillTemplate as Q } from "../../../utils/fillTemplate.js";
import { listClasses as he, itemClasses as W, descriptionClasses as ge, indicatorClasses as Te } from "./classes.js";
import { toItem as X, fromItem as we } from "./option.js";
import { fold as Ie, foldQuery as G, splitMatch as Ve } from "./search.js";
import { useListPortal as Ee } from "./useListPortal.js";
const Se = {
  role: "status",
  class: "sr-only"
}, Be = { class: "min-w-0 truncate" }, Le = { class: "min-w-0 truncate" }, Me = { class: "rounded-inner bg-environment/40 text-inherit" }, $e = {
  key: 1,
  class: "px-3 py-2 text-body text-ink-muted",
  "aria-hidden": "true"
}, qe = {
  key: 2,
  class: "px-3 py-2 text-body-sm text-ink-muted",
  "aria-hidden": "true"
}, P = 100, J = "\0custom", Oe = "overscroll-contain p-1 ![scrollbar-width:thin]", Ke = /* @__PURE__ */ re({
  inheritAttrs: !1,
  __name: "SelectSearchable",
  props: /* @__PURE__ */ ve({
    id: {},
    label: {},
    options: {},
    control: {},
    to: {},
    prefix: {},
    disabled: { type: Boolean },
    required: { type: Boolean },
    startClass: {},
    endClass: {},
    allowCustom: { type: Boolean },
    emptyText: {},
    customLabel: {},
    moreLabel: {}
  }, {
    modelValue: {},
    modelModifiers: {}
  }),
  emits: ["update:modelValue"],
  setup(a, { expose: Y }) {
    const n = a, d = de(a, "modelValue"), b = g(!1), y = g("");
    let c = !1, i = null;
    const D = g(null), E = g(null), { portalTarget: Z, onOpenChange: _ } = Ee(
      () => n.control,
      () => n.to
    ), S = s(() => n.options.map((e) => Ie(e.label))), C = s(() => G(y.value)), B = s(() => n.options.findIndex((e) => e.value === d.value)), F = s(() => {
      const e = n.options.map((t, l) => l);
      return C.value ? e.filter((t) => S.value[t].text.includes(C.value)) : e;
    }), ee = s(() => {
      const e = F.value.slice(0, P);
      return C.value || B.value < P ? e : [B.value, ...e.slice(0, P - 1)];
    }), w = s(
      () => ee.value.map((e) => {
        const t = n.options[e];
        return { key: [t.value, t.label, t.description ?? ""].join("\0"), option: t, parts: Ve(S.value[e], t.label, C.value) };
      })
    ), N = s(() => F.value.length - w.value.length), U = (e) => {
      const t = G(e);
      return n.options.find((l, A) => !l.disabled && S.value[A].text === t);
    }, k = s(() => {
      const e = y.value.trim();
      return n.allowCustom && e && !U(e) ? e : "";
    }), R = s(() => !w.value.length && !k.value), L = s(
      () => N.value > 0 ? Q(n.moreLabel, { count: String(N.value) }) : ""
    ), te = s(() => b.value ? R.value ? n.emptyText : L.value : ""), le = s(() => n.options[B.value]), h = s(() => le.value?.label ?? (n.allowCustom ? d.value ?? "" : "")), M = g(h.value), m = () => D.value?.$el;
    K(h, (e) => {
      b.value || (M.value = e);
    }), K(
      [C, w],
      async ([e], [t]) => {
        b.value && (await j(), (e !== t || !E.value?.highlightedElement?.isConnected) && E.value?.highlightFirstItem?.());
      },
      { flush: "post" }
    );
    function oe(e) {
      if (b.value = e, _(e), e) {
        i = null;
        const t = m();
        y.value = t && t.value !== h.value ? t.value : "", y.value || j(() => t?.select());
        return;
      }
      n.allowCustom && !i && z(m()?.value ?? ""), i = null;
    }
    function ae(e) {
      M.value = e, c && (c = !1, y.value = e);
    }
    function ne(e) {
      e.target === m() && (e.key === "Home" || e.key === "End" ? e.stopPropagation() : e.key === "Escape" ? i = "escape" : e.key === "Enter" && b.value && !e.isComposing && e.preventDefault());
    }
    function se(e) {
      e.preventDefault();
    }
    function ie(e) {
      d.value = e === J ? k.value : we(e);
      const t = m();
      t && document.activeElement !== t && t.focus();
    }
    function z(e) {
      if (e === h.value) return;
      const t = e.trim(), l = t ? U(t)?.value ?? t : void 0;
      l !== d.value && (d.value = l);
    }
    function ue() {
      n.allowCustom && !b.value && z(m()?.value ?? "");
    }
    return Y({ focus: () => m()?.focus() }), (e, t) => (u(), $(o(fe), {
      ref_key: "root",
      ref: E,
      "model-value": d.value === void 0 ? void 0 : o(X)(d.value),
      disabled: a.disabled,
      "open-on-click": "",
      "ignore-filter": "",
      class: "flex h-full min-w-0 flex-1 items-center",
      onKeydownCapture: ne,
      onInputCapture: t[3] || (t[3] = (l) => I(c) ? c.value = !0 : c = !0),
      onCompositionendCapture: t[4] || (t[4] = (l) => I(c) ? c.value = !0 : c = !0),
      "onUpdate:modelValue": ie,
      "onUpdate:open": oe
    }, {
      default: v(() => [
        a.prefix ? (u(), p("span", {
          key: 0,
          class: f(["shrink-0 pr-1", a.startClass]),
          "aria-hidden": "true",
          onClick: t[0] || (t[0] = (l) => m()?.focus())
        }, r(a.prefix), 3)) : T("", !0),
        x(o(be), ce({
          id: a.id,
          ref_key: "input",
          ref: D,
          "model-value": M.value
        }, e.$attrs, {
          "display-value": () => h.value,
          disabled: a.disabled,
          "aria-required": a.required ? !0 : void 0,
          "data-value": d.value,
          class: [
            "h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-subtle disabled:cursor-not-allowed pointer-coarse:text-body-lg",
            a.prefix ? "" : a.startClass,
            a.endClass
          ],
          "onUpdate:modelValue": ae,
          onBlur: ue
        }), null, 16, ["id", "model-value", "display-value", "disabled", "aria-required", "data-value", "class"]),
        V("span", Se, r(te.value), 1),
        x(o(xe), { to: o(Z) }, {
          default: v(() => [
            x(o(ye), {
              position: "popper",
              reference: a.control ?? void 0,
              "side-offset": 4,
              "collision-padding": 16,
              "aria-label": a.label,
              class: f([
                o(he),
                "max-h-[min(320px,var(--reka-combobox-content-available-height))] min-w-[var(--reka-combobox-trigger-width)]"
              ]),
              onMousedown: se
            }, {
              default: v(() => [
                x(o(Ce), {
                  class: f(Oe)
                }, {
                  default: v(() => [
                    k.value ? (u(), $(o(H), {
                      key: 0,
                      value: J,
                      "text-value": k.value,
                      "data-custom": "",
                      class: f(o(W)),
                      onSelect: t[1] || (t[1] = (l) => I(i) ? i.value = "pick" : i = "pick")
                    }, {
                      default: v(() => [
                        V("span", Be, r(o(Q)(a.customLabel, { text: k.value })), 1)
                      ]),
                      _: 1
                    }, 8, ["text-value", "class"])) : T("", !0),
                    (u(!0), p(q, null, me(w.value, (l) => (u(), $(o(H), {
                      key: l.key,
                      value: o(X)(l.option.value),
                      "text-value": l.option.label,
                      "data-value": l.option.value,
                      disabled: l.option.disabled,
                      class: f(o(W)),
                      onSelect: t[2] || (t[2] = (A) => I(i) ? i.value = "pick" : i = "pick")
                    }, {
                      default: v(() => [
                        V("span", Le, [
                          l.parts ? (u(), p(q, { key: 0 }, [
                            O(r(l.parts[0]), 1),
                            V("mark", Me, r(l.parts[1]), 1),
                            O(r(l.parts[2]), 1)
                          ], 64)) : (u(), p(q, { key: 1 }, [
                            O(r(l.option.label), 1)
                          ], 64))
                        ]),
                        l.option.description ? (u(), p("span", {
                          key: 0,
                          class: f(o(ge))
                        }, r(l.option.description), 3)) : T("", !0),
                        x(o(ke), {
                          class: f(o(Te))
                        }, {
                          default: v(() => [
                            x(o(pe), {
                              class: "size-4",
                              "aria-hidden": "true"
                            })
                          ]),
                          _: 1
                        }, 8, ["class"])
                      ]),
                      _: 2
                    }, 1032, ["value", "text-value", "data-value", "disabled", "class"]))), 128)),
                    R.value ? (u(), p("p", $e, r(a.emptyText), 1)) : T("", !0),
                    L.value ? (u(), p("p", qe, r(L.value), 1)) : T("", !0)
                  ]),
                  _: 1
                })
              ]),
              _: 1
            }, 8, ["reference", "aria-label", "class"])
          ]),
          _: 1
        }, 8, ["to"])
      ]),
      _: 1
    }, 8, ["model-value", "disabled"]));
  }
});
export {
  Ke as default
};
