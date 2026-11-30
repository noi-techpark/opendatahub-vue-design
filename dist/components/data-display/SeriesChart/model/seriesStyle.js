const c = ["circle", "square", "triangle", "diamond", "triangle-down"], r = [3, 4, 1, 6, 2, 7, 8, 5], a = {
  1: "stroke-chart-1",
  2: "stroke-chart-2",
  3: "stroke-chart-3",
  4: "stroke-chart-4",
  5: "stroke-chart-5",
  6: "stroke-chart-6",
  7: "stroke-chart-7",
  8: "stroke-chart-8"
}, s = {
  1: "fill-chart-1",
  2: "fill-chart-2",
  3: "fill-chart-3",
  4: "fill-chart-4",
  5: "fill-chart-5",
  6: "fill-chart-6",
  7: "fill-chart-7",
  8: "fill-chart-8"
}, e = [
  "circle",
  "square",
  "triangle",
  "diamond",
  "triangle-down",
  "circle",
  "triangle",
  "triangle",
  "triangle-down",
  "diamond",
  "square",
  "triangle",
  "circle",
  "triangle-down",
  "circle",
  "square"
], o = e.length, k = "6 3", d = (t) => {
  const l = t % o, n = r[l % r.length];
  return {
    token: n,
    stroke: a[n],
    fill: s[n],
    dash: l >= r.length ? k : void 0,
    marker: e[l]
  };
}, i = [
  {
    fill: "fill-band-1",
    text: "fill-band-ink-1",
    stroke: "stroke-band-ink-1"
  },
  {
    fill: "fill-band-2",
    text: "fill-band-ink-2",
    stroke: "stroke-band-ink-2"
  },
  {
    fill: "fill-band-3",
    text: "fill-band-ink-3",
    stroke: "stroke-band-ink-3"
  },
  {
    fill: "fill-band-4",
    text: "fill-band-ink-4",
    stroke: "stroke-band-ink-4"
  },
  {
    fill: "fill-band-5",
    text: "fill-band-ink-5",
    stroke: "stroke-band-ink-5"
  },
  {
    fill: "fill-band-6",
    text: "fill-band-ink-6",
    stroke: "stroke-band-ink-6"
  },
  {
    fill: "fill-band-7",
    text: "fill-band-ink-7",
    stroke: "stroke-band-ink-7"
  },
  {
    fill: "fill-band-8",
    text: "fill-band-ink-8",
    stroke: "stroke-band-ink-8"
  }
], f = (t) => i[t % i.length];
export {
  k as DASH,
  o as STYLE_COUNT,
  f as bandTint,
  r as chartTokenOrder,
  c as markerShapes,
  d as seriesStyle
};
