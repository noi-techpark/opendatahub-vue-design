---
description: 'Chart of series over a window of time: lines per unit on up to two axes, lanes of coloured spans for text states, a cursor that reads every series at a moment, and a table for screen readers.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use it where the page already has the values and the window of time to show, and wants to read several series at one moment: sensor measurements next to a state such as an occupancy level, a forecast next to what was measured. It draws plain SVG and needs no chart library, so it is in the main entry.

The chart loads nothing and holds no range: it takes the series and the `range` as props and draws them. The page decides when to load, and says so through `loading` and `error`.

## Data

A series is `{ key, kind, label, period, points }` plus, by kind:

- `kind: 'number'` takes a `unit` and `points` of `{ t, value }`. It is a line against the axis of its unit. The first unit takes the left axis, the second the right one, and a third is not drawn: the chart names it under the plot.
- `kind: 'string'` takes `points` of `{ t, value: 'MEDIUM' }`. Each value holds until the next point, and neighbours with the same value merge into one span. The last value holds for one `period`, and with `gaps: 'break'` so does a value whose next one lies past the gap threshold.

`t` is milliseconds since the epoch and points are in time order. `period` is the seconds between two values: with `gaps: 'break'` a step longer than twice that, or than three times the series' median step, is a gap and leaves the line open. Values that are not finite are dropped. The chart caches its work per `points` array and its length, so replace the array to change a series; an edit inside it goes unseen.

`label` is the short name in the legend, `detail` its second part (a station, say), `code` and `provider` tell series apart (see [Telling series apart](#telling-series-apart)) and `forecast` marks it. `styleIndex` fixes the series' colour and marker by its position in the whole page, so it looks the same in every chart; without it the position in this chart counts.

## Telling series apart

Two series of one station name, say two bike stations called "Bolzano / Bicibox individuali" with codes 2209 and 2184, must not read alike. The chart names each legend entry from the series' `label`, `detail`, `code` and `provider`, and decides what an entry needs:

- By default an entry keeps its `label` and `detail`. When two entries would read the same, `code` is added to every entry, and if they still read the same, `provider`. A part is only added when it helps: one that all series share changes nothing.
- With `distinctLegend` an entry keeps only the parts of `label` and `detail` that the series do not all share, for a page that writes the shared parts once, as a title. `sharedNames(series, labels)` returns them (`label`, `detail`, `code`, `provider`, each present only when every series has the same text), so the page and the chart agree. A forecast reads as its own data type (`labels.legendForecast`), and a single series shares nothing.
- Tooltips follow the legend. Readings and the table for screen readers name each series whole, with the same added `code` or `provider`, and the legend's `title` tooltip spells out all four parts.
- An empty `unit` is a unit of its own, with no axis title and no "value" in the legend: say nothing when there is nothing to say.

## Values in the legend

`legendValues` ends each legend entry with its latest value in the range (the latest state for a text series). The legend follows the chart's own width, measured on the chart rather than the viewport, so the same chart reads right in a narrow tile and a wide panel: from 640 px of chart width each entry also shows the lowest and highest value (`labels.legendRange`).

## Pauses in the data

`gaps` says what the time between two values of a series means, and so how the line crosses it. The chart does not guess: the page that knows its data picks.

- `break`, the default, reads a pause as missing data. Values are joined by straight segments, and a step longer than the gap threshold above leaves the line open.
- `hold` reads a pause as an unchanged value, as for a sensor that reports only on change. The line is a step line that keeps each value until the next one, without breaks, and ends at the last value. Where the cursor falls on a held stretch it reads the value with the time it was measured: `231 spaces · since 15:21` (`labels.heldValue`; the date shows too when that time is on another day).
- `connect` joins every two values with a straight segment, however far apart.

With `hold` and `connect` the line no longer shows by its breaks where the values are, so each measured value gets a small hollow dot in the series' colour; `dots` turns the dots on or off for any `gaps`. The dots are left out when the line is drawn decimated or the values lie less than 6 px apart on average, where they would merge into a thicker line. State lanes follow `gaps` too: with `hold` and `connect` a state lasts until the next one.

The value axis keeps a margin of a twentieth of the values' spread above the highest and below the lowest value before rounding to its ticks, so a line at either is not drawn on the edge of the plot; the margin never takes a positive series below zero.

## Colours and markers

Lines take the categorical tokens `--color-chart-1` to `--color-chart-8` in the order that keeps the first ones most different, then repeat dashed; every series has a marker shape of its own as well, so two series that a colour-blind reader could confuse still differ. Text states take `--color-band-*`, by the state's name. See [Colors](/foundations/colors#chart-series).

## Words and dates

Every string the chart writes is a key of `labels`, with an English default; pass translations for the ones you use. Counts have a singular and a plural form (`valueOne`, `valueOther`), chosen with the locale's plural rule. `locale` sets numbers, dates and tick labels; `formatDateTime` replaces the default date and time in readings, the table and the span titles for a page that fixes one form. Times are shown in the browser's time zone.

The messages for loading, no values, no series and an error are also slots, for markup a string cannot carry.

## Reading the values

- On a desktop, a mouse or pen over the plot (or keyboard focus on it) shows a tooltip beside the cursor with each series' value, on the side with more room; Escape dismisses it. Past eight series it reads the eight whose values lie nearest the pointer (the first eight from the keyboard) and says how many more there are; the line under the legend does the same.
- On a narrow screen and after a touch, the values are read in a line under the legend instead, because a finger covers the plot. `valueRow` keeps that line on a desktop too.
- A finger reads on a tap, or follows a drag that starts sideways; a vertical swipe still scrolls the page.
- `provideChartCursor(ref())` in a parent makes every chart below it share one cursor, so stacked charts of the same range read the same moment. It is written on every pointer move, so a page that mirrors it elsewhere (the URL) should debounce. Without a provider each chart has its own.

## Many series

A chart takes any number of series.

- Each legend entry is a button: it hides its series from the plot or shows it again (`aria-pressed`), and pointing at it or focusing it singles its line out, drawn over the others, which fade. With series hidden the legend says how many are shown and offers to show all.
- From nine entries the legend scrolls within a fixed height and offers a box that finds a series by its name, detail or unit.
- Styles go on past the sixteen colour and marker pairs in two more dashes, so 32 series look different before a style repeats.
- `v-model:hidden` holds the keys of the hidden series, so a page can keep them, in its URL for one, and open the chart with them hidden. Unbound, the chart keeps them itself. A key of no series hides nothing and stays in the list, so a series that comes back is still hidden.

## Accessibility

- The plot is a `role="slider"` named by `labels.cursorLabel` over the range. Left and Down step earlier, Right and Up later (1% of the range), PageUp and PageDown by 10%, Home and End jump to the ends, Escape clears the cursor. `aria-valuetext` reads the moment and, for up to three series, every value; with more, a live region says the full reading as the cursor moves.
- A visually hidden table has a row per series: its count, the range of its values or its states, and the latest value with its time. It sits in a clipping `sr-only` block so it never lands over the legend.
- Colour is never the only cue: legend swatches carry the marker and dash, a state span names its state in text, and the tooltip names each series.
- While loading the chart is `aria-busy`; the loading line is a `role="status"` and an error a `role="alert"`.

## Responsive

The plot fills the width of its container, never narrower than 240px, and is redrawn when it changes. Its height is 200px, or with `fill` whatever its container has left: the chart takes the container's height (the container needs a definite one, such as a grid cell or a `h-*` box; in one of automatic height the plot is the 96px minimum), the legend and axes take their room and the plot gets the rest, never less than 96px. The line of values keeps room for two lines, so a reading rarely moves the plot. A container too short for that overflows rather than squeezing the plot. `showCount` off hides the line that counts values, which gives a small tile that room. It works inside a shadow root, since it observes its own element. The legend wraps: an entry that does not fit a line wraps with its name first, and nothing is cut or runs past the edge. Tick labels keep at least 64px apart.
