---
title: Colors
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Colors

Colours are CSS custom properties in `tokens.css`, stored as space-separated RGB channels so that
Tailwind can add an opacity: `bg-ink/10` compiles to `rgb(var(--color-ink) / 0.1)`. The Tailwind
preset names them by role, so components never contain a hex value.

```css
/* tokens.css */
:root { --color-ink: 31 33 37; }
```

```html
<p class="text-ink-muted">Secondary text</p>
<div class="bg-surface-sunken border border-line">…</div>
```

A host app can retheme the library by redefining the variables; nothing else changes. The
swatches below are rendered from the current `tokens.css` and preset.

<ColorTokens />

## Using colour

- Pair every `*-soft` fill with its solid counterpart for the text: `bg-success-soft text-success`.
- Never convey meaning by colour alone. Tags, status dots and quality strips always carry a word or
  a text alternative.
- Do not use the legacy palette (`green-*`, `gray-*`, `hint-*`) in new code.

## Chart series

Charts take their series colours from `--color-chart-1` to `--color-chart-8`, always in this order and
never cycled by rank: a series keeps its colour when another is hidden. Slot 1 is ink and slot 2 the
accent green, so a two-series chart stays within the black, white and green look of the interface;
slots 3 to 8 are muted hues (blue, orange, violet, teal, rose, ochre) chosen to sit beside them rather
than as a rainbow.

- Every slot has at least 4:1 contrast on white, above the 3:1 WCAG asks of graphical objects. Every pair
  of the eight stays at least 12 apart (CIE76 ΔE) under normal vision and under simulated protanopia,
  deuteranopia and tritanopia (Machado 2009, full severity), which `palette.test.ts` checks on the tokens.
  The ochre is dark because only lightness keeps it apart from the orange for protans. Slot 1 is a
  neutral by design, so it is told apart from the green by lightness, and from the rest by being near-black.
- Colour never carries identity alone: legends are labelled buttons, the tooltip names every series
  and each chart has a table alternative.
- Beyond eight series, split the data into several charts rather than adding hues.
- Canvas drawing cannot read Tailwind classes, so `TimeSeriesChart` reads the variables from the DOM
  when it mounts. Use `bg-chart-3` or `rgb(var(--color-chart-3))` anywhere else, for example a legend
  swatch in your own markup.

## Map kinds

`MapView` colours a pin's disc by the `kind` of its place, with the databrowser's hash of the kind as
the default. A page that knows its kinds names a colour for each in the `kinds` prop; `--color-map-kind-1`
to `--color-map-kind-8` are the slots to name (`kinds: { parking: { color: 'map-kind-1' } }`).

- Every slot has the same lightness: at least 3:1 against the pin's white body, as WCAG asks of a
  graphical object, and about 5:1 against the ink letter in the disc. A slot can therefore not be told
  apart from another by lightness; the hues are at least 30 degrees apart, and the letter in the disc
  and the legend are the second cue.
- The slots are ordered so that the first few are the most different from each other; use them in order.
- `map-pin` (the neutral disc of a place without a kind, and of clusters) and `map-pin-dimmed` (the grey
  of pins outside the selected kind) are pale on purpose and are not meant to be told apart from white by
  colour alone: a cluster says its count and a dimmed pin keeps its letter.
