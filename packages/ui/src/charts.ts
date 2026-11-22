// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Separate entry point: it pulls in chart.js (and, on demand, chartjs-plugin-zoom), which the main
// entry must never import.
export { default as TimeSeriesChart } from './components/data-display/TimeSeriesChart/TimeSeriesChart.vue'
export type {
  TimeSeries,
  TimeSeriesAxisPosition,
  TimeSeriesPoint,
  TimeSeriesRange,
} from './components/data-display/TimeSeriesChart/TimeSeriesChart.vue'
