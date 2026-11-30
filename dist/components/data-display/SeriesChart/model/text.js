const c = {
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
  tooltipValue: ": {value}"
}, i = (l, e = {}) => l.replace(/\{(\w+)\}/g, (a, n) => e[n] ?? a), d = (l) => {
  const e = { ...c, ...l.labels }, { locale: a } = l, n = new Intl.PluralRules(a), s = new Intl.DateTimeFormat(a, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }), u = new Intl.NumberFormat(a, { maximumFractionDigits: 0 });
  return {
    t: (t, o) => i(e[t], o),
    raw: (t) => e[t],
    count: (t, o) => {
      const r = n.select(t) === "one", m = o ? r ? e.valueDecimatedOne : e.valueDecimatedOther : r ? e.valueOne : e.valueOther;
      return i(m, { count: u.format(t) });
    },
    locale: a,
    dateTime: l.formatDateTime ?? ((t) => s.format(t))
  };
};
export {
  d as createChartText,
  c as defaultSeriesChartLabels,
  i as fill
};
