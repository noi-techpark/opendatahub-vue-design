import { defineComponent as C, useModel as T, computed as h, openBlock as t, createBlock as r, unref as n, withCtx as m, createElementVNode as x, createElementBlock as l, Fragment as v, renderList as f, normalizeClass as b, createTextVNode as B, toDisplayString as u, createCommentVNode as p, mergeModels as M } from "vue";
import { TabsRoot as N, TabsList as V, TabsTrigger as F, TabsContent as E } from "reka-ui";
import { focusRing as k } from "../../../utils/classes.js";
import H from "../../actions/CopyButton/CopyButton.vue.js";
import { highlightLines as R } from "./highlight.js";
const S = { class: "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-surface px-4" }, q = { class: "ml-auto flex items-center gap-3 py-1.5" }, z = {
  key: 0,
  class: "text-body font-semibold text-accent"
}, D = ["aria-label"], P = {
  key: 0,
  class: "mr-4 w-6 shrink-0 select-none text-right text-ink-subtle",
  "aria-hidden": "true"
}, U = ["innerHTML"], $ = {
  key: 2,
  class: "whitespace-pre"
}, O = /* @__PURE__ */ C({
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
    copiedLabel: { default: "Copied" },
    copyFailedLabel: { default: "Copy failed" }
  }, {
    tab: {},
    tabModifiers: {}
  }),
  emits: ["update:tab"],
  setup(e) {
    const d = e, g = T(e, "tab"), y = h(() => d.tabs ?? [{ value: "code", label: d.label, code: d.code ?? "", language: d.language }]), s = h(() => y.value.find((o) => o.value === g.value) ?? y.value[0]), _ = h(() => s.value ? R(s.value.code, s.value.language) : void 0);
    function w(o) {
      const c = o === s.value ? _.value : void 0;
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
    return (o, c) => (t(), r(n(N), {
      "model-value": s.value?.value,
      class: "min-w-0 overflow-hidden rounded-control border border-line bg-surface-sunken",
      "onUpdate:modelValue": c[0] || (c[0] = (a) => g.value = String(a))
    }, {
      default: m(() => [
        x("div", S, [
          e.tabs ? (t(), r(n(V), {
            key: 0,
            "aria-label": e.label,
            class: "-mb-px flex flex-wrap gap-x-5"
          }, {
            default: m(() => [
              (t(!0), l(v, null, f(e.tabs, (a) => (t(), r(n(F), {
                key: a.value,
                value: a.value,
                class: b([
                  "inline-flex min-h-touch items-center whitespace-nowrap border-b-2 border-transparent py-2 text-ui text-ink-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-ink",
                  n(k)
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
            class: b(e.hideLabel ? "sr-only" : "py-2.5 text-body-sm font-bold text-ink-muted")
          }, u(e.label), 3)),
          x("div", q, [
            e.status ? (t(), l("span", z, u(e.status), 1)) : p("", !0),
            e.copyable && s.value ? (t(), r(H, {
              key: 1,
              value: s.value.code,
              label: e.copyLabel,
              "copied-label": e.copiedLabel,
              "failed-label": e.copyFailedLabel,
              variant: "secondary"
            }, null, 8, ["value", "label", "copied-label", "failed-label"])) : p("", !0)
          ])
        ]),
        (t(!0), l(v, null, f(y.value, (a) => (t(), r(n(E), {
          key: a.value,
          value: a.value,
          class: "focus-visible:outline-none"
        }, {
          default: m(() => [
            x("div", {
              role: "region",
              "aria-label": a.label,
              tabindex: "0",
              class: b(["overflow-x-auto overflow-y-hidden py-4", n(k)])
            }, [
              x("ol", {
                class: b(["m-0 min-w-max list-none p-0 font-mono text-body-sm leading-relaxed", n(L)])
              }, [
                (t(!0), l(v, null, f(w(a), (i, j) => (t(), l("li", {
                  key: j,
                  class: "flex min-h-[1lh] px-4"
                }, [
                  e.lineNumbers ? (t(), l("span", P, u(j + 1), 1)) : p("", !0),
                  i.html !== void 0 ? (t(), l("span", {
                    key: 1,
                    class: "whitespace-pre",
                    innerHTML: i.html
                  }, null, 8, U)) : (t(), l("span", $, u(i.text), 1))
                ]))), 128))
              ], 2)
            ], 10, D)
          ]),
          _: 2
        }, 1032, ["value"]))), 128))
      ]),
      _: 1
    }, 8, ["model-value"]));
  }
});
export {
  O as default
};
