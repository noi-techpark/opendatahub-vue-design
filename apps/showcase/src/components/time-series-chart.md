---
description: 'Line chart of one or more measurements over time, with zoom and pan, an HTML tooltip and legend, optional dual axes, and a table alternative for screen readers.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use it where the data is a real time series: sensor readings, request volume over a month, update intervals of a feed. For a handful of bars in a card (usage this month) or a sparkline in a table row, `Histogram` and `IntervalChart` stay lighter: they draw plain elements and need no chart library.

The component lives in a separate entry point, so the main bundle never carries chart.js.


`chart.js` is an optional peer dependency of the package, and `chartjs-plugin-zoom` a second one that is loaded only when `zoomable` is set. Install what you use:

```sh
npm install chart.js            # always, for this entry point
npm install chartjs-plugin-zoom # only for zoomable charts
```

Nothing is registered with chart.js at import time. The chart registers the line controller, the linear scale and the tooltip once, the first time one mounts, and its own plugins (the hover line) are passed to that chart alone, so other chart.js users on the page are untouched.

## Data

Each series has an `id`, a `label`, an optional `unit`, `colour` and `axis`, and `points` of `{ x, y }`. `x` is a `Date`, a timestamp in milliseconds or an ISO string; `y` is a number or `null`, which leaves a gap. Points are sorted by time, so series may be sampled at different moments.

The time axis is a linear axis with ticks placed on wall-clock boundaries (whole hours, midnights, first of the month, new year) and labelled with `Intl.DateTimeFormat` for the `locale`. This avoids a chart.js date adapter and its extra dependency, keeps irregular sampling honest (positions follow the timestamp, not the index) and works with zoom and pan. Times are shown in the browser's time zone.

## Colours and axes

Series colours come from the categorical tokens `--color-chart-1` to `--color-chart-8`, read from CSS when the chart mounts, in series order: ink, the accent green, then muted blue, orange, violet, teal, rose and ochre. See [Colors](/foundations/colors#chart-series). Pass `colour` to override one; any CSS colour works, including `rgb(var(--color-chart-3))`. Beyond eight series the palette is cycled: split the data into several charts instead.

Text, gridlines and the tooltip use the same tokens as the rest of the library: ticks in `ink-muted`, gridlines in `line`, the tooltip a white surface with a `line` border. The tooltip and the legend are HTML, not canvas, so they use the page's font and text sizes.

`axisPosition` controls the value axes. With `default`, each series is read against its own `axis` (`left` or `right`; unset series alternate), and an axis that serves a single series takes that series' colour for its ticks and title. `all-left` and `all-right` put every series on one shared axis. Two scales on one plot are easy to misread; prefer two charts or one shared axis unless the comparison of shape matters more than the values.

## Accessibility

A canvas is invisible to assistive technology, so the chart offers three ways in:

- The canvas is a labelled image (`label`) described by a visually hidden summary: for each series the number of values, the period, and the lowest, highest and latest value. Pass `summary` to replace the generated English text with a translation.
- **Show as table** swaps the chart for a `DataTable` with one row per timestamp and one column per series, which is the full equivalent of the plot. `v-model:view` lets a page remember the choice or start on the table.
- The legend entries are buttons with `aria-pressed` that show and hide a series, so identity does not depend on colour alone.

Range-drag zoom, Shift-drag pan and pinch are pointer gestures, explained by a hint under the chart. Keyboard and screen-reader users get the same data from the table; the Reset zoom button is a normal button. The wheel zooms only with Ctrl held, so scrolling the page over a chart never gets trapped. Animation is switched off when the user prefers reduced motion.

## Responsive

The plot is 240px high below `md` and 320px from `md`. On narrow screens the legend moves below the chart, the time axis shows at most four ticks, and axis titles are dropped (the legend and tooltip carry the names). In the table below `md` each row becomes a card with the date as its title and every series as a labelled field; unlike other tables all series stay visible, because the table is the accessible equivalent of the chart.
