import { fillTemplate as g } from "../../../../utils/fillTemplate.js";
const v = {
  hint: "Hover or tap the chart to read the values at one moment.",
  cursorLabel: "Time cursor",
  cursorValue: "{time}, {readings}",
  reading: "{name}: {value}",
  separator: "; ",
  loading: "Loading values …",
  noSeries: "No series in this chart.",
  noValues: "No values in this range.",
  legendForecast: "{label} (forecast)",
  legendDetail: "{label} · {detail}",
  legendRange: "{min} – {max}",
  legendUnit: "{name}, in {unit}",
  now: "Now",
  valueOne: "{count} value",
  valueOther: "{count} values",
  valueDecimatedOne: "{count} value, drawn decimated",
  valueDecimatedOther: "{count} values, drawn decimated",
  hiddenUnits: "Not drawn, a chart shows at most two units: {series}",
  bandSpan: "{value}, {from} to {to}",
  tableCaption: "Values from {from} to {to}",
  tableSeries: "Series",
  tableCount: "Values",
  tableRange: "Range",
  tableLatest: "Latest",
  tableBetween: "{min} to {max}",
  tableLatestAt: "{value} at {time}",
  tooltipWithDetail: " · {detail}: {value}",
  tooltipValue: ": {value}",
  tooltipMore: "and {count} more",
  heldValue: "{value} · since {time}",
  legendLabel: "Series; press one to hide or show it",
  legendFilter: "Find a series",
  legendNone: "No series matches.",
  legendShown: "{shown} of {count} series shown",
  legendShowAll: "Show all"
}, r = (n, t = {}) => g(n, t), b = (n) => {
  const t = { ...v, ...n.labels }, { locale: o } = n, s = new Intl.PluralRules(o), u = new Intl.DateTimeFormat(o, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }), m = new Intl.DateTimeFormat(o, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), c = new Intl.NumberFormat(o, { maximumFractionDigits: 0 }), l = n.formatDateTime ?? ((e) => u.format(e)), d = (e, a) => new Date(e).toDateString() === new Date(a).toDateString();
  return {
    t: (e, a) => r(t[e], a),
    raw: (e) => t[e],
    count: (e, a) => {
      const i = s.select(e) === "one", h = a ? i ? t.valueDecimatedOne : t.valueDecimatedOther : i ? t.valueOne : t.valueOther;
      return r(h, { count: c.format(e) });
    },
    locale: o,
    dateTime: l,
    since: (e, a) => d(e, a) ? m.format(e) : l(e)
  };
};
export {
  b as createChartText,
  v as defaultSeriesChartLabels,
  r as fill
};
