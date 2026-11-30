import { provide as e, ref as o, inject as s } from "vue";
const t = /* @__PURE__ */ Symbol("chartCursor"), C = (r = o()) => (e(t, r), r), c = () => s(t, () => o(), !0);
export {
  C as provideChartCursor,
  c as useChartCursor
};
