import { defineComponent as f, useModel as r, openBlock as n, createElementBlock as u, createElementVNode as d, normalizeClass as s, createVNode as m, renderSlot as c, mergeModels as b } from "vue";
import v from "../MapLayerList/MapLayerList.vue.js";
const g = { class: "grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]" }, y = { class: "min-w-0" }, M = /* @__PURE__ */ f({
  __name: "MapLayerRail",
  props: /* @__PURE__ */ b({
    layers: {},
    title: {},
    summary: { default: void 0 },
    allLabel: { default: void 0 },
    clearLabel: { default: void 0 },
    filterLabel: { default: void 0 },
    filterAbove: { default: 8 },
    noMatchLabel: { default: "No layer matches." },
    tied: { type: Boolean, default: !1 }
  }, {
    selected: { required: !0 },
    selectedModifiers: {},
    filter: { default: "" },
    filterModifiers: {}
  }),
  emits: ["update:selected", "update:filter"],
  setup(e) {
    const a = r(e, "selected"), i = r(e, "filter");
    return (o, l) => (n(), u("div", g, [
      d("div", {
        class: s(e.tied ? "relative min-w-0 lg:min-h-0" : "min-w-0")
      }, [
        m(v, {
          selected: a.value,
          "onUpdate:selected": l[0] || (l[0] = (t) => a.value = t),
          filter: i.value,
          "onUpdate:filter": l[1] || (l[1] = (t) => i.value = t),
          layers: e.layers,
          title: e.title,
          summary: e.summary,
          "all-label": e.allLabel,
          "clear-label": e.clearLabel,
          "filter-label": e.filterLabel,
          "filter-above": e.filterAbove,
          "no-match-label": e.noMatchLabel,
          class: s([
            "self-start rounded-control border border-line bg-surface p-4",
            e.tied ? "lg:absolute lg:inset-0 lg:self-auto" : "[&_ul]:max-h-60 lg:[&_ul]:max-h-none"
          ])
        }, null, 8, ["selected", "filter", "layers", "title", "summary", "all-label", "clear-label", "filter-label", "filter-above", "no-match-label", "class"])
      ], 2),
      d("div", y, [
        c(o.$slots, "default")
      ])
    ]));
  }
});
export {
  M as default
};
