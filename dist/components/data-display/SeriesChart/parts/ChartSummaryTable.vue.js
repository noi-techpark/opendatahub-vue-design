import { defineComponent as a, openBlock as o, createElementBlock as l, createElementVNode as e, toDisplayString as t, Fragment as c, renderList as r } from "vue";
const d = { class: "sr-only" }, h = { "data-testid": "chart-summary" }, i = { scope: "col" }, u = { scope: "col" }, m = { scope: "col" }, _ = { scope: "col" }, y = { scope: "row" }, g = /* @__PURE__ */ a({
  __name: "ChartSummaryTable",
  props: {
    caption: {},
    rows: {},
    headers: {}
  },
  setup(n) {
    return (p, b) => (o(), l("div", d, [
      e("table", h, [
        e("caption", null, t(n.caption), 1),
        e("thead", null, [
          e("tr", null, [
            e("th", i, t(n.headers.series), 1),
            e("th", u, t(n.headers.count), 1),
            e("th", m, t(n.headers.range), 1),
            e("th", _, t(n.headers.latest), 1)
          ])
        ]),
        e("tbody", null, [
          (o(!0), l(c, null, r(n.rows, (s) => (o(), l("tr", {
            key: s.key
          }, [
            e("th", y, t(s.label), 1),
            e("td", null, t(s.count), 1),
            e("td", null, t(s.range), 1),
            e("td", null, t(s.latest), 1)
          ]))), 128))
        ])
      ])
    ]));
  }
});
export {
  g as default
};
