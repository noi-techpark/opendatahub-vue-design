---
description: 'Legend swatch of a series: its line with the marker, or tints of the state bands, in the colour a chart gives it.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use it where a page names a series outside a chart, for example a rail of series cards next to the charts, so the card and the line carry the same colour and marker. `SeriesChart` draws its own legend with it.

`look` is a `SeriesStyle`: `seriesStyle(index)` hands out the colour, dash and marker of the series at that position in the page, the same `styleIndex` the chart takes, so the swatch and the line agree. `kind` is the series' kind: a `string` series is drawn as bands, which have a tint of their own and take no colour from `look`.

## Colours and markers

The colours are `--color-chart-1` to `--color-chart-8`, ordered so that the first ones are the most different to a reader with colour blindness, then repeated dashed. Every style also has a marker shape, so colour is never the only cue. See [Colors](/foundations/colors#chart-series).

## Accessibility

The swatch is decorative (`aria-hidden`): the name of the series is written beside it, and that text is what a screen reader reads.
