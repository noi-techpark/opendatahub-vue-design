import { defineComponent as t, openBlock as o, createElementBlock as n, normalizeClass as a, toDisplayString as r } from "vue";
const m = /* @__PURE__ */ t({
  __name: "TextBlock",
  props: {
    text: {},
    tone: { default: "body" }
  },
  setup(e) {
    return (l, s) => (o(), n("p", {
      class: a([
        "max-w-measure whitespace-pre-line break-words",
        e.tone === "muted" ? "text-body text-ink-muted" : "text-body-lg text-ink"
      ])
    }, r(e.text), 3));
  }
});
export {
  m as default
};
