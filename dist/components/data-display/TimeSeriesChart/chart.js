import { Chart as S, LineController as T, LineElement as A, PointElement as v, LinearScale as M, Tooltip as N, Interaction as P } from "chart.js";
import { toTimestamp as w, timeTicks as R, tickFormatter as Z } from "./timeAxis.js";
const z = (t, i) => {
  const o = i.x, r = t.chartArea;
  if (o == null || !r || o < r.left || o > r.right) return [];
  const e = [];
  return t.data.datasets.forEach((c, a) => {
    if (!t.isDatasetVisible(a)) return;
    const d = t.getDatasetMeta(a).data;
    let u = -1, f = 1 / 0;
    d.forEach((p, g) => {
      if (p.skip) return;
      const n = Math.abs(p.x - o);
      n < f && (f = n, u = g);
    }), u >= 0 && e.push({ element: d[u], datasetIndex: a, index: u });
  }), e;
};
let h = !1;
function W() {
  h || (S.register(T, A, v, M, N), P.modes.nearestPerSeries = z, h = !0);
}
let k;
function H() {
  return k ??= import("chartjs-plugin-zoom").then((t) => {
    S.register(t.default);
  }), k;
}
function D(t, i, o) {
  return o === "all-left" ? "y" : o === "all-right" ? "y1" : t.axis ? t.axis === "right" ? "y1" : "y" : i % 2 === 0 ? "y" : "y1";
}
function K(t, i, o, r) {
  return t.map((e, c) => ({
    id: e.id,
    label: e.label,
    unit: e.unit,
    colour: o[c] ?? "",
    axisId: D(e, c, i),
    hidden: r.has(e.id),
    samples: e.points.map((a) => ({ x: w(a.x), y: a.y === null || Number.isNaN(a.y) ? null : a.y })).filter((a) => Number.isFinite(a.x)).sort((a, d) => a.x - d.x)
  }));
}
const E = 12, F = (t) => ({
  id: "crosshair",
  afterDatasetsDraw(i) {
    const o = i.tooltip?.getActiveElements()[0], r = i.chartArea;
    if (!o || !r) return;
    const { ctx: e } = i;
    e.save(), e.beginPath(), e.moveTo(o.element.x, r.top), e.lineTo(o.element.x, r.bottom), e.lineWidth = 1, e.strokeStyle = t, e.stroke(), e.restore();
  }
});
function I(t) {
  if (t.length === 1) {
    const [i] = t;
    return i.unit ? `${i.label} (${i.unit})` : i.label;
  }
  return [...new Set(t.map((i) => i.unit).filter(Boolean))].join(" / ");
}
function L(t) {
  const { series: i, theme: o, wide: r } = t, e = new Intl.NumberFormat(t.locale), c = (n) => i.filter((l) => l.axisId === n), a = ["y", "y1"].filter((n) => c(n).length > 0), d = { family: o.fontFamily, size: E }, u = r ? 8 : 4;
  let f = (n) => String(n);
  const p = (n) => {
    const l = c(n), m = l.length === 1 ? l[0].colour : o.inkMuted;
    return {
      type: "linear",
      display: l.length ? "auto" : !1,
      position: n === "y" ? "left" : "right",
      beginAtZero: t.beginAtZero,
      // Own padding instead of `grace`, which is applied after this hook and would push all-positive data below zero.
      afterDataLimits(s) {
        const y = l.flatMap((x) => x.samples.map((C) => C.y)).filter((x) => x !== null), b = (s.max - s.min) * 0.05;
        s.max += b, s.min = y.length && Math.min(...y) >= 0 ? Math.max(0, s.min - b) : s.min - b;
      },
      grid: { color: o.line, drawOnChartArea: n === a[0] },
      border: { display: !1 },
      ticks: { color: m, font: d, maxTicksLimit: r ? 6 : 5, callback: (s) => e.format(Number(s)) },
      title: { display: r && l.length > 0, text: I(l), color: m, font: { ...d, weight: 700 } }
    };
  }, g = {
    legend: { display: !1 },
    tooltip: { enabled: !1, mode: "nearestPerSeries", intersect: !1, external: t.onTooltip }
  };
  if (t.zoomable) {
    const n = ({ chart: l }) => {
      const m = l.scales.x, s = l.isZoomedOrPanned?.() ?? !0;
      m && t.onZoom({ start: m.min, end: m.max }, s);
    };
    g.zoom = {
      limits: { x: { min: "original", max: "original" } },
      pan: { enabled: !0, mode: "x", modifierKey: "shift", onPanComplete: n },
      zoom: {
        mode: "x",
        wheel: { enabled: !0, modifierKey: "ctrl" },
        pinch: { enabled: !0 },
        drag: { enabled: !0, backgroundColor: o.line, borderColor: o.inkSubtle, borderWidth: 1 },
        onZoomComplete: n
      }
    };
  }
  return {
    responsive: !0,
    maintainAspectRatio: !1,
    animation: t.animate ? { duration: 250 } : !1,
    parsing: !1,
    normalized: !0,
    font: d,
    color: o.inkMuted,
    interaction: { mode: "nearestPerSeries", intersect: !1 },
    layout: { padding: { top: 4, right: 4 } },
    plugins: g,
    scales: {
      x: {
        type: "linear",
        bounds: "data",
        grid: { display: !1 },
        border: { color: o.line },
        ticks: { color: o.inkMuted, font: d, maxRotation: 0, autoSkip: !1, padding: 6, callback: (n) => f(Number(n)) },
        afterBuildTicks(n) {
          const { values: l, unit: m } = R(n.min, n.max, u);
          f = Z(t.locale, m, n.max - n.min), n.ticks = l.map((s) => ({ value: s }));
        }
      },
      y: p("y"),
      y1: p("y1")
    }
  };
}
function _(t) {
  const { series: i, theme: o } = t, r = i.some((e) => e.samples.length > 60);
  return {
    type: "line",
    plugins: [F(o.inkSubtle)],
    data: {
      datasets: i.map((e) => ({
        label: e.label,
        data: e.samples,
        yAxisID: e.axisId,
        hidden: e.hidden,
        borderColor: e.colour,
        backgroundColor: e.colour,
        borderWidth: 2,
        borderJoin: "round",
        pointRadius: r ? 0 : 2.5,
        pointHoverRadius: 4,
        pointBackgroundColor: o.surface,
        pointBorderColor: e.colour,
        pointBorderWidth: 1.5,
        pointHitRadius: 8,
        tension: 0,
        spanGaps: !1
      }))
    },
    options: L(t)
  };
}
export {
  D as axisFor,
  _ as buildConfig,
  L as buildOptions,
  W as ensureRegistered,
  H as ensureZoomRegistered,
  z as nearestPerSeries,
  K as prepareSeries
};
