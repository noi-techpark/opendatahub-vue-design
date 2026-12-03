---
description: 'Every field of a distribution as an expanded tree: type, how much of it is filled, its description, and a details row with the path, distinct count and most frequent values.'
exclude: [NarrowContainer]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

The table draws the whole schema and nothing else: no folding, no row cap, no scrolling frame of its own. Each field is one row of `Field | Type | Filled | Description` with a details button at the end; indentation and thin guide lines show the nesting. A schema of a few hundred fields is a long table that the page scrolls.

## Data

`fields` is a flat list in reading order, each nested field after its parent. Nesting comes from `parent` (the `id` of the parent field); `name` is the part a reader needs inside the parent, `id` the full dotted path. `group` only marks a field that has nested fields, whose name is then bold.

- `nullPercent` is the share of records without a value. The Filled cell shows the rest once, as a small bar and a percentage. `100` or more reads as a field without data: the row stays in place with the `noData` label instead of the bar. A share too small to round (under 0.05%) reads `<0.1%`. Percentages follow `locale`. Left undefined, the cell is empty.
- `deprecated` strikes the name through (an `<s>` element) and adds the `deprecated` label. Deprecated fields are always drawn; a page that hides them filters them out of `fields`.
- `description` is always visible and wraps; nothing is truncated.
- `distinct`, `subtype`, `topValues` (most frequent first, `{ value, count }`) and `topValuesTotal` feed the details.

## Details

The (i) button at the end of every row, or a click on the row, opens that field's details under it: the full path with **Copy path**, **Copy link** when the page passes `linkFor`, the distinct count, and the five most frequent values with bars scaled to the first, expandable to every kept value. One field is open at a time.

The page owns which one: `v-model:open` is the `id` of the open field or undefined, so a link can open a field on load. `scrollTo` brings a field's row to the middle of the view when it is set or first shown. `linkFor(id)` returns the link to copy; the table knows nothing about the page's URL scheme, and draws no Copy link button without it.

## Filters and search

The table filters nothing. A page that searches or hides fields passes only the rows to show, keeping the fields that lead to a match, and passes the search text as `highlight`, which marks it wherever it occurs in names and descriptions, ignoring case. See the Searching example.

## Words

Every string the table writes is a key of `labels`, with an English default; `{path}`, `{count}`, `{shown}` and `{total}` mark values it fills in. Pass translations for the ones you use. `locale` sets the numbers and the singular or plural form of the distinct count.

## Accessibility

- A `role="table"` of `row`, `columnheader` and `cell` elements named by `caption`; the rows are laid out as a grid, so the roles say what the markup cannot. The nesting level is shown only by indentation and is not exposed as a tree.
- Rows are not tab stops. Each row has one button, a native `<button>` with the accessible name "Details for {path}" and `aria-expanded`; while its details are open it also has `aria-controls` pointing at the details row. Tab moves from one details button to the next; Enter and Space toggle it.
- A click on the row toggles too, but not when it lands on a button or a link inside the row, and not while text is selected, so copying a name or a description does not open anything.
- The tooltip ("Details" / "Hide details") is drawn from the button's `data-tip` on hover and keyboard focus; the accessible name stays the same. An open button is filled.
- The Filled bar is `aria-hidden`; the percentage next to it is the text. A field without data says "no data" in words, and a deprecated field says so with a label, not only a strikethrough. Text keeps its normal contrast on muted rows.

## Responsive

The layout follows the width of the table's own container, not the viewport. From 760 px the five columns sit in one 31 px row (at 760 px the description still has about 216 px; below it the fixed columns would squeeze it). Below 760 px a row takes two lines: the name, filled bar, type and details button, then the description when there is one. The column headings stay for screen readers; a `field-help` slot keeps a visible Field heading line. Nothing scrolls sideways at any width: long names and values wrap anywhere inside their cell.

The details button is 20 px wide. Its invisible hit area reaches the row's own padding above and below and 20 px to the left, so it never overlaps a neighbouring row or sticks out of the table; a click anywhere else on the row opens the details too. Names indent to a depth of six levels and no further.
