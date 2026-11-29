import { defineComponent as f, useModel as c, openBlock as b, createBlock as p, withCtx as n, createElementVNode as t, createVNode as i, unref as u, toDisplayString as l, createTextVNode as m, mergeModels as r } from "vue";
import { TriangleAlert as y, KeyRound as g } from "@lucide/vue";
import x from "../../../components/actions/Button/Button.vue.js";
import v from "../../../components/actions/CopyButton/CopyButton.vue.js";
import L from "../../../components/overlays/Modal/Modal.vue.js";
import k from "../../../components/data-display/Tag/Tag.vue.js";
const h = { class: "flex items-start gap-3 rounded-control bg-warning-soft p-3.5 text-body text-warning" }, w = { class: "mt-4 flex gap-2" }, C = { class: "flex min-h-10 min-w-0 flex-1 items-center break-all rounded-control bg-surface-muted px-3 py-2 font-mono text-body-sm" }, $ = { class: "mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-body" }, T = { class: "text-ink-muted" }, N = { class: "mt-1.5 font-bold" }, B = { class: "text-ink-muted" }, D = { class: "mt-1.5" }, F = { class: "text-ink-muted" }, M = { class: "mt-1.5" }, H = /* @__PURE__ */ f({
  __name: "TokenReveal",
  props: /* @__PURE__ */ r({
    value: {},
    name: {},
    permission: {},
    permissionTone: { default: "dark" },
    expires: {},
    title: { default: "Save your token" },
    warningLead: { default: "Copy it now. This is the only time it is shown." },
    warning: { default: "Open Data Hub does not store the value; if you lose it, revoke the token and create a new one." },
    nameLabel: { default: "Name" },
    permissionLabel: { default: "Permissions" },
    expiresLabel: { default: "Expires" },
    doneLabel: { default: "Done" },
    closeLabel: { default: "Close" },
    copyLabel: { default: "Copy" },
    copiedLabel: { default: "Copied" },
    copyFailedLabel: { default: "Copy failed" }
  }, {
    open: { type: Boolean, default: !1 },
    openModifiers: {}
  }),
  emits: /* @__PURE__ */ r(["copy", "copy-failed", "done"], ["update:open"]),
  setup(e) {
    const d = c(e, "open");
    return (s, o) => (b(), p(L, {
      open: d.value,
      "onUpdate:open": o[3] || (o[3] = (a) => d.value = a),
      title: e.title,
      "close-label": e.closeLabel
    }, {
      icon: n(() => [
        i(u(g))
      ]),
      footer: n(() => [
        i(x, {
          size: "lg",
          onClick: o[2] || (o[2] = (a) => {
            d.value = !1, s.$emit("done");
          })
        }, {
          default: n(() => [
            m(l(e.doneLabel), 1)
          ]),
          _: 1
        })
      ]),
      default: n(() => [
        t("div", h, [
          i(u(y), {
            class: "mt-0.5 size-5 shrink-0",
            "aria-hidden": "true"
          }),
          t("p", null, [
            t("strong", null, l(e.warningLead), 1),
            m(" " + l(" ") + l(e.warning), 1)
          ])
        ]),
        t("div", w, [
          t("output", C, l(e.value), 1),
          i(v, {
            value: e.value,
            label: e.copyLabel,
            "copied-label": e.copiedLabel,
            "failed-label": e.copyFailedLabel,
            onCopy: o[0] || (o[0] = (a) => s.$emit("copy", a)),
            onCopyFailed: o[1] || (o[1] = (a) => s.$emit("copy-failed", a))
          }, null, 8, ["value", "label", "copied-label", "failed-label"])
        ]),
        t("dl", $, [
          t("div", null, [
            t("dt", T, l(e.nameLabel), 1),
            t("dd", N, l(e.name), 1)
          ]),
          t("div", null, [
            t("dt", B, l(e.permissionLabel), 1),
            t("dd", D, [
              i(k, { tone: e.permissionTone }, {
                default: n(() => [
                  m(l(e.permission), 1)
                ]),
                _: 1
              }, 8, ["tone"])
            ])
          ]),
          t("div", null, [
            t("dt", F, l(e.expiresLabel), 1),
            t("dd", M, l(e.expires), 1)
          ])
        ])
      ]),
      _: 1
    }, 8, ["open", "title", "close-label"]));
  }
});
export {
  H as default
};
