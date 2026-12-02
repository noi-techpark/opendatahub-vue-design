const h = ["circle", "square", "triangle", "diamond", "triangle-down"], n = [3, 4, 1, 6, 2, 7, 8, 5], s = {
  1: "stroke-chart-1",
  2: "stroke-chart-2",
  3: "stroke-chart-3",
  4: "stroke-chart-4",
  5: "stroke-chart-5",
  6: "stroke-chart-6",
  7: "stroke-chart-7",
  8: "stroke-chart-8"
}, k = {
  1: "fill-chart-1",
  2: "fill-chart-2",
  3: "fill-chart-3",
  4: "fill-chart-4",
  5: "fill-chart-5",
  6: "fill-chart-6",
  7: "fill-chart-7",
  8: "fill-chart-8"
}, o = [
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
], c = o.length, d = "6 3", e = ["2 3", "8 3 2 3"];
n.length * (2 + e.length);
const f = (l) => {
  const t = Math.floor(l / n.length);
  if (t !== 0)
    return t === 1 ? d : e[t - 2];
}, b = (l) => {
  const t = l % (n.length * (2 + e.length)), i = t % c, r = n[i % n.length];
  return {
    token: r,
    stroke: s[r],
    fill: k[r],
    dash: f(t),
    marker: o[i]
  };
}, a = [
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
], g = (l) => a[l % a.length];
export {
  d as DASH,
  c as STYLE_COUNT,
  g as bandTint,
  n as chartTokenOrder,
  h as markerShapes,
  b as seriesStyle
};
