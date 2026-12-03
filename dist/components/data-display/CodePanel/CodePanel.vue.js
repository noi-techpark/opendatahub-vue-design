import { defineComponent as C, useModel as T, computed as h, openBlock as t, createBlock as r, unref as s, withCtx as m, createElementVNode as x, createElementBlock as l, Fragment as v, renderList as f, normalizeClass as y, createTextVNode as B, toDisplayString as u, createCommentVNode as p, mergeModels as M } from "vue";
import { TabsRoot as N, TabsList as V, TabsTrigger as F, TabsContent as E } from "reka-ui";
import { focusRing as k } from "../../../utils/classes.js";
import H from "../../actions/CopyButton/CopyButton.vue.js";
import { highlightLines as I } from "./highlight.js";
const O = { class: "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-surface px-4" }, R = { class: "ml-auto flex items-center gap-3 py-1.5" }, S = {
  key: 0,
  class: "text-body font-semibold text-accent"
}, q = ["aria-label"], z = {
  key: 0,
  class: "mr-4 w-6 shrink-0 select-none text-right text-ink-subtle",
  "aria-hidden": "true"
}, D = ["innerHTML"], P = {
  key: 2,
  class: "whitespace-pre"
}, K = /* @__PURE__ */ C({
  __name: "CodePanel",
  props: /* @__PURE__ */ M({
    code: {},
    language: {},
    tabs: {},
    label: {},
    lineNumbers: { type: Boolean, default: !0 },
    hideLabel: { type: Boolean },
    status: {},
    copyable: { type: Boolean, default: !0 },
    copyLabel: { default: "Copy" },
    copyIconOnly: { type: Boolean, default: !1 },
    copiedLabel: { default: "Copied" },
    copyFailedLabel: { default: "Copy failed" }
  }, {
    tab: {},
    tabModifiers: {}
  }),
  emits: ["update:tab"],
  setup(e) {
    const d = e, g = T(e, "tab"), b = h(() => d.tabs ?? [{ value: "code", label: d.label, code: d.code ?? "", language: d.language }]), n = h(() => b.value.find((o) => o.value === g.value) ?? b.value[0]), w = h(() => n.value ? I(n.value.code, n.value.language) : void 0);
    function _(o) {
      const c = o === n.value ? w.value : void 0;
      return o.code.split(`
`).map((a, i) => ({ text: a, html: c?.[i] }));
    }
    const L = [
      "[&_.hljs-comment]:text-syntax-comment [&_.hljs-quote]:text-syntax-comment",
      "[&_.hljs-keyword]:text-syntax-keyword [&_.hljs-selector-tag]:text-syntax-keyword",
      "[&_.hljs-string]:text-syntax-string [&_.hljs-regexp]:text-syntax-string",
      "[&_.hljs-number]:text-syntax-number [&_.hljs-literal]:text-syntax-number [&_.hljs-symbol]:text-syntax-number",
      "[&_.hljs-title]:text-syntax-title [&_.hljs-string_.hljs-subst]:text-ink",
      "[&_[class*=hljs-built]]:text-syntax-type [&_.hljs-type]:text-syntax-type [&_.hljs-attr]:text-syntax-type [&_.hljs-attribute]:text-syntax-type [&_.hljs-name]:text-syntax-type",
      "[&_.hljs-meta]:text-syntax-meta [&_.hljs-variable]:text-syntax-meta [&_.hljs-template-variable]:text-syntax-meta"
    ].join(" ");
    return (o, c) => (t(), r(s(N), {
      "model-value": n.value?.value,
      class: "min-w-0 overflow-hidden rounded-control border border-line bg-surface-sunken",
      "onUpdate:modelValue": c[0] || (c[0] = (a) => g.value = String(a))
    }, {
      default: m(() => [
        x("div", O, [
          e.tabs ? (t(), r(s(V), {
            key: 0,
            "aria-label": e.label,
            class: "-mb-px flex flex-wrap gap-x-5"
          }, {
            default: m(() => [
              (t(!0), l(v, null, f(e.tabs, (a) => (t(), r(s(F), {
                key: a.value,
                value: a.value,
                class: y([
                  "inline-flex min-h-touch items-center whitespace-nowrap border-b-2 border-transparent py-2 text-ui text-ink-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-ink",
                  s(k)
                ])
              }, {
                default: m(() => [
                  B(u(a.label), 1)
                ]),
                _: 2
              }, 1032, ["value", "class"]))), 128))
            ]),
            _: 1
          }, 8, ["aria-label"])) : (t(), l("p", {
            key: 1,
            class: y(e.hideLabel ? "sr-only" : "py-2.5 text-body-sm font-bold text-ink-muted")
          }, u(e.label), 3)),
          x("div", R, [
            e.status ? (t(), l("span", S, u(e.status), 1)) : p("", !0),
            e.copyable && n.value ? (t(), r(H, {
              key: 1,
              value: n.value.code,
              label: e.copyLabel,
              "copied-label": e.copiedLabel,
              "failed-label": e.copyFailedLabel,
              "icon-only": e.copyIconOnly,
              variant: "secondary"
            }, null, 8, ["value", "label", "copied-label", "failed-label", "icon-only"])) : p("", !0)
          ])
        ]),
        (t(!0), l(v, null, f(b.value, (a) => (t(), r(s(E), {
          key: a.value,
          value: a.value,
          class: "focus-visible:outline-none"
        }, {
          default: m(() => [
            x("div", {
              role: "region",
              "aria-label": a.label,
              tabindex: "0",
              class: y(["overflow-x-auto overflow-y-hidden py-4", s(k)])
            }, [
              x("ol", {
                class: y(["m-0 min-w-max list-none p-0 font-mono text-body-sm leading-relaxed", s(L)])
              }, [
                (t(!0), l(v, null, f(_(a), (i, j) => (t(), l("li", {
                  key: j,
                  class: "flex min-h-[1lh] px-4"
                }, [
                  e.lineNumbers ? (t(), l("span", z, u(j + 1), 1)) : p("", !0),
                  i.html !== void 0 ? (t(), l("span", {
                    key: 1,
                    class: "whitespace-pre",
                    innerHTML: i.html
                  }, null, 8, D)) : (t(), l("span", P, u(i.text), 1))
                ]))), 128))
              ], 2)
            ], 10, q)
          ]),
          _: 2
        }, 1032, ["value"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value"]));
  }
});
export {
  K as default
};
