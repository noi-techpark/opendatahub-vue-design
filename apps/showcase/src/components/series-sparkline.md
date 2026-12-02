---
description: 'Small line of one series for a table row or a card: the values over a window of time, between their own lowest and highest.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use it beside a number or in a table cell, where a full `SeriesChart` is too much and the shape of the last hours or days is enough. It draws plain SVG, with no axes and no cursor, and fills the width of its container at a fixed height.

It loads nothing: the page, or the cell, decides when to load and hands over `points`, which stay `undefined` until they are there. The sparkline then shows a placeholder bar, the line, a dash when the range holds no value, or a dash with a tooltip when `failed` is set.

## Data

`points` are `{ t, value }` in time order, `t` in milliseconds since the epoch, drawn within `range`. `period` is the seconds between two values: with `gaps: 'break'` a step longer than twice that, or than three times the series' median step, is a gap and leaves the line open. Values that are not finite are dropped, and a long series is reduced to at most 60 buckets keeping its extremes.

The line spans the lowest to the highest value of the range, so it shows shape, not magnitude: two sparklines of different series cannot be compared by height. A flat series runs through the middle. The line keeps clear of the top and bottom of its box, so a value at either is not cut.

## Gaps

`gaps` takes the values and the meaning it has on `SeriesChart`, and the two share one policy, so a sparkline beside a chart of the same series draws its pauses the same way. Pass the same value to both.

- `break`, the default, reads a pause as missing data and leaves the line open.
- `hold` reads a pause as an unchanged value, as for a sensor that reports only on change: a step line that keeps each value until the next one, without holes.
- `connect` joins every two values with a straight segment, however far apart.

Unlike the chart, the sparkline never dots the values with `hold` or `connect`: at its size the dots would merge into the line and hide its shape.

`styleIndex` gives the line the colour `seriesStyle` assigns to that position in the page, the one `SeriesChart` and `SeriesSwatch` use for the same series.

## Words

The strings it writes are the keys of `labels`, with English defaults: the description a screen reader reads, and the texts for no values and for a failed load. `description` takes `{label}`, `{min}`, `{max}` and `{latest}`, the last three written in `locale` with `unit`. `label` is a user-facing string: pass a translation.

## Accessibility

- The line is an image (`role="img"`) whose name is the description: the label with the lowest, highest and latest value. The shape itself is not exposed.
- The dash of an empty or failed sparkline is hidden; a visually hidden text says "No values" or why they could not be loaded.

## Responsive

It fills its container's width, never narrower than 4rem, at a height of 1.5rem; the line is stretched to the box and keeps a constant stroke width.
