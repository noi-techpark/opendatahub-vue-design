const g = {
  hint: "Hover or tap the chart to read the values at one moment.",
  cursorLabel: "Time cursor",
  cursorValue: "{time}, {readings}",
  reading: "{name}: {value}",
  separator: "; ",
  loading: "Loading values …",
  noSeries: "No series in this chart.",
  noValues: "No values in this range.",
  unitless: "value",
  legendForecast: "{label} (forecast)",
  legendDetail: "{label} · {detail}",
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
}, s = (l, t = {}) => l.replace(/\{(\w+)\}/g, (a, o) => t[o] ?? a), v = (l) => {
  const t = { ...g, ...l.labels }, { locale: a } = l, o = new Intl.PluralRules(a), u = new Intl.DateTimeFormat(a, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }), c = new Intl.DateTimeFormat(a, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), m = new Intl.NumberFormat(a, { maximumFractionDigits: 0 }), i = l.formatDateTime ?? ((e) => u.format(e)), d = (e, n) => new Date(e).toDateString() === new Date(n).toDateString();
  return {
    t: (e, n) => s(t[e], n),
    raw: (e) => t[e],
    count: (e, n) => {
      const r = o.select(e) === "one", h = n ? r ? t.valueDecimatedOne : t.valueDecimatedOther : r ? t.valueOne : t.valueOther;
      return s(h, { count: m.format(e) });
    },
    locale: a,
    dateTime: i,
    since: (e, n) => d(e, n) ? c.format(e) : i(e)
  };
};
export {
  v as createChartText,
  g as defaultSeriesChartLabels,
  s as fill
};
