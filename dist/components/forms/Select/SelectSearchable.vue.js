import { defineComponent as ke, useModel as ye, ref as I, computed as n, watch as H, nextTick as Q, openBlock as u, createBlock as D, unref as a, isRef as B, withCtx as x, createElementBlock as d, normalizeClass as c, toDisplayString as i, createCommentVNode as P, createVNode as C, mergeProps as Ce, createElementVNode as V, Fragment as w, renderList as he, createTextVNode as h, mergeModels as W } from "vue";
import { Check as ge } from "@lucide/vue";
import { ComboboxRoot as Te, ComboboxInput as Ie, ComboboxPortal as Pe, ComboboxContent as Ve, ComboboxViewport as we, ComboboxItem as X, ComboboxItemIndicator as Ee } from "reka-ui";
import { fillTemplate as G } from "../../../utils/fillTemplate.js";
import { listClasses as Se, itemClasses as J, descriptionClasses as Be, indicatorClasses as Le } from "./classes.js";
import { toItem as Y, fromItem as Me } from "./option.js";
import { fold as Z, foldQuery as _, splitMatch as ee } from "./search.js";
import { useListPortal as $e } from "./useListPortal.js";
const qe = {
  role: "status",
  class: "sr-only"
}, De = { class: "min-w-0 truncate" }, Oe = { class: "min-w-0 truncate" }, Fe = {
  key: 1,
  class: "px-3 py-2 text-body text-ink-muted",
  "aria-hidden": "true"
}, Ne = {
  key: 2,
  class: "px-3 py-2 text-body-sm text-ink-muted",
  "aria-hidden": "true"
}, O = 100, te = "\0custom", le = "rounded-inner bg-environment/40 text-inherit", Ue = "overscroll-contain p-1 ![scrollbar-width:thin]", Xe = /* @__PURE__ */ ke({
  inheritAttrs: !1,
  __name: "SelectSearchable",
  props: /* @__PURE__ */ W({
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
  emits: /* @__PURE__ */ W(["search"], ["update:modelValue"]),
  setup(s, { expose: ae, emit: oe }) {
    const o = s, m = ye(s, "modelValue"), se = oe, k = I(!1), y = I("");
    let v = !1, r = null;
    const F = I(null), L = I(null), { portalTarget: ne, onOpenChange: ie } = $e(
      () => o.control,
      () => o.to
    ), E = n(() => o.options.map((e) => Z(e.label))), N = n(() => o.options.map((e) => Z(e.description ?? ""))), p = n(() => _(y.value)), M = n(() => o.options.findIndex((e) => e.value === m.value));
    function U(e) {
      const t = o.options[e];
      return t.disabled ? 2 : t.label === y.value.trim() ? 0 : E.value[e].text === p.value ? 1 : 2;
    }
    const R = n(() => {
      const e = o.options.map((l, b) => b);
      return p.value ? e.filter(
        (l) => E.value[l].text.includes(p.value) || N.value[l].text.includes(p.value)
      ).sort((l, b) => U(l) - U(b)) : e;
    }), ue = n(() => {
      const e = R.value.slice(0, O);
      return p.value || M.value < O ? e : [M.value, ...e.slice(0, O - 1)];
    }), S = n(
      () => ue.value.map((e) => {
        const t = o.options[e];
        return {
          key: [t.value, t.label, t.description ?? ""].join("\0"),
          option: t,
          parts: ee(E.value[e], t.label, p.value),
          descriptionParts: t.description ? ee(N.value[e], t.description, p.value) : null
        };
      })
    ), z = n(() => R.value.length - S.value.length), A = (e) => {
      const t = e.trim(), l = _(t);
      return o.options.find(
        (b, xe) => !b.disabled && (o.allowCustom ? b.label === t : E.value[xe].text === l)
      );
    }, g = n(() => {
      const e = y.value.trim();
      return o.allowCustom && e && !A(e) ? e : "";
    }), K = n(() => !S.value.length && !g.value), $ = n(
      () => z.value > 0 ? G(o.moreLabel, { count: String(z.value) }) : ""
    ), re = n(() => k.value ? K.value ? o.emptyText : $.value : ""), de = n(() => o.options[M.value]), T = n(() => de.value?.label ?? (o.allowCustom ? m.value ?? "" : "")), q = I(T.value), f = () => F.value?.$el;
    H(T, (e) => {
      k.value || (q.value = e);
    }), H(
      [p, S],
      async ([e], [t]) => {
        k.value && (await Q(), (e !== t || !L.value?.highlightedElement?.isConnected) && L.value?.highlightFirstItem?.());
      },
      { flush: "post" }
    );
    function ce(e) {
      if (k.value = e, ie(e), e) {
        r = null;
        const t = f();
        y.value = t && t.value !== T.value ? t.value : "", y.value || Q(() => t?.select());
        return;
      }
      o.allowCustom && !r && j(f()?.value ?? ""), r = null;
    }
    function me(e) {
      q.value = e, v && (v = !1, y.value = e, se("search", e));
    }
    function ve(e) {
      e.target === f() && (e.key === "Home" || e.key === "End" ? e.stopPropagation() : e.key === "Escape" ? r = "escape" : e.key === "Enter" && k.value && !e.isComposing && e.preventDefault());
    }
    function pe(e) {
      e.preventDefault();
    }
    function fe(e) {
      m.value = e === te ? g.value : Me(e);
      const t = f();
      t && document.activeElement !== t && t.focus();
    }
    function j(e) {
      if (e === T.value) return;
      const t = e.trim(), l = t ? A(t)?.value ?? t : void 0;
      l !== m.value && (m.value = l);
    }
    function be() {
      o.allowCustom && !k.value && j(f()?.value ?? "");
    }
    return ae({ focus: () => f()?.focus() }), (e, t) => (u(), D(a(Te), {
      ref_key: "root",
      ref: L,
      "model-value": m.value === void 0 ? void 0 : a(Y)(m.value),
      disabled: s.disabled,
      "open-on-click": "",
      "ignore-filter": "",
      class: "flex h-full min-w-0 flex-1 items-center",
      onKeydownCapture: ve,
      onInputCapture: t[3] || (t[3] = (l) => B(v) ? v.value = !0 : v = !0),
      onCompositionendCapture: t[4] || (t[4] = (l) => B(v) ? v.value = !0 : v = !0),
      "onUpdate:modelValue": fe,
      "onUpdate:open": ce
    }, {
      default: x(() => [
        s.prefix ? (u(), d("span", {
          key: 0,
          class: c(["shrink-0 pr-1", s.startClass]),
          "aria-hidden": "true",
          onClick: t[0] || (t[0] = (l) => f()?.focus())
        }, i(s.prefix), 3)) : P("", !0),
        C(a(Ie), Ce({
          id: s.id,
          ref_key: "input",
          ref: F,
          "model-value": q.value
        }, e.$attrs, {
          "display-value": () => T.value,
          disabled: s.disabled,
          "aria-required": s.required ? !0 : void 0,
          "data-value": m.value,
          class: [
            "h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-subtle disabled:cursor-not-allowed pointer-coarse:text-body-lg",
            s.prefix ? "" : s.startClass,
            s.endClass
          ],
          "onUpdate:modelValue": me,
          onBlur: be
        }), null, 16, ["id", "model-value", "display-value", "disabled", "aria-required", "data-value", "class"]),
        V("span", qe, i(re.value), 1),
        C(a(Pe), { to: a(ne) }, {
          default: x(() => [
            C(a(Ve), {
              position: "popper",
              reference: s.control ?? void 0,
              "side-offset": 4,
              "collision-padding": 16,
              "aria-label": s.label,
              class: c([
                a(Se),
                "max-h-[min(320px,var(--reka-combobox-content-available-height))] min-w-[var(--reka-combobox-trigger-width)]"
              ]),
              onMousedown: pe
            }, {
              default: x(() => [
                C(a(we), {
                  class: c(Ue)
                }, {
                  default: x(() => [
                    g.value ? (u(), D(a(X), {
                      key: 0,
                      value: te,
                      "text-value": g.value,
                      "data-custom": "",
                      class: c(a(J)),
                      onSelect: t[1] || (t[1] = (l) => B(r) ? r.value = "pick" : r = "pick")
                    }, {
                      default: x(() => [
                        V("span", De, i(a(G)(s.customLabel, { text: g.value })), 1)
                      ]),
                      _: 1
                    }, 8, ["text-value", "class"])) : P("", !0),
                    (u(!0), d(w, null, he(S.value, (l) => (u(), D(a(X), {
                      key: l.key,
                      value: a(Y)(l.option.value),
                      "text-value": l.option.label,
                      "data-value": l.option.value,
                      disabled: l.option.disabled,
                      class: c(a(J)),
                      onSelect: t[2] || (t[2] = (b) => B(r) ? r.value = "pick" : r = "pick")
                    }, {
                      default: x(() => [
                        V("span", Oe, [
                          l.parts ? (u(), d(w, { key: 0 }, [
                            h(i(l.parts[0]), 1),
                            V("mark", {
                              class: c(le)
                            }, i(l.parts[1]), 1),
                            h(i(l.parts[2]), 1)
                          ], 64)) : (u(), d(w, { key: 1 }, [
                            h(i(l.option.label), 1)
                          ], 64))
                        ]),
                        l.option.description ? (u(), d("span", {
                          key: 0,
                          class: c(a(Be))
                        }, [
                          l.descriptionParts ? (u(), d(w, { key: 0 }, [
                            h(i(l.descriptionParts[0]), 1),
                            V("mark", {
                              class: c(le)
                            }, i(l.descriptionParts[1]), 1),
                            h(i(l.descriptionParts[2]), 1)
                          ], 64)) : (u(), d(w, { key: 1 }, [
                            h(i(l.option.description), 1)
                          ], 64))
                        ], 2)) : P("", !0),
                        C(a(Ee), {
                          class: c(a(Le))
                        }, {
                          default: x(() => [
                            C(a(ge), {
                              class: "size-4",
                              "aria-hidden": "true"
                            })
                          ]),
                          _: 1
                        }, 8, ["class"])
                      ]),
                      _: 2
                    }, 1032, ["value", "text-value", "data-value", "disabled", "class"]))), 128)),
                    K.value ? (u(), d("p", Fe, i(s.emptyText), 1)) : P("", !0),
                    $.value ? (u(), d("p", Ne, i($.value), 1)) : P("", !0)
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
  Xe as default
};
