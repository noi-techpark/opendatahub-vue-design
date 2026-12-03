---
description: 'Table of rows and columns that turns into stacked rows below 768px.'
exclude: [Tablet, MobileStacked]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use DataTable for lists of records with a few comparable columns. Cell content is customised with `cell-<key>` slots, row actions go in the `actions` slot. Below `md` each row becomes a card, ordered by the columns' `mobile` priority.

### Rows that open a page

With `linkedRows` the whole row opens its page while the markup keeps a single real link: put the link in a cell and mark it `data-row-link`. A click anywhere else in the row (or, below `md`, the card) is passed to that link, so a router link navigates as it always does. The click is left alone when it lands on a control of the row (a link, button, input, label, `summary`), when it ends a text selection, or when it carries a modifier key, so text can still be selected and nested controls work. Rows show a pointer and shade on hover. `rowTone` returns `warning` for the rows that need attention, such as rows on request, and the table tints them; keyboard and screen-reader users reach the row through its link only.

## Accessibility

- Wide layout is a real `<table>`: an `sr-only` `<caption>` carries the required `caption` prop, headers are `<th scope="col">`, and the actions column header is the `sr-only` `actionsLabel`. `caption` and `actionsLabel` are user-facing strings, pass translations.
- Below `md` the table is replaced by a `<ul>` named by `caption`; each row's title is a `role="heading"` at `cardHeadingLevel` (default 3, match the heading above the table), the `meta` facts are separated by an `aria-hidden` dot, and `field` columns are `<dt>`/`<dd>` pairs. Columns with `mobile: 'hidden'` are not exposed in the card.
- Only one layout is mounted, so slot content (status chips, buttons in `actions`) is never duplicated for assistive technology; it must carry its own text, since a coloured chip alone is not read.
- When the wide table is wider than its container, the scrolling frame becomes a focusable `role="region"` named by `caption` (with the shared focus ring), so keyboard users can scroll it with the arrow keys. A table that fits adds no tab stop.

## Responsive

The layout is chosen in script on `(min-width: 768px)` (`md`), so only one is in the DOM: a `<table>` from `md` up, a list of cards below it. Cell and `actions` slots receive a `placement` to draw a compact variant in a card.

- **Table (md and up)**: every column is shown. The table is `table-fixed` and at least as wide as `minWidth` (default `min-w-[720px]`); in a narrower container it scrolls sideways inside its frame instead of squeezing the columns. When it can overflow, the frame is a keyboard-focusable `region` named by `caption`.
- **Cards (below md)**: each row becomes a card, because a wide table cannot be read on a phone. What survives is decided per column by `mobile`:
  - `title`: the card heading, next to the single primary action of the `actions` slot.
  - `meta`: unlabelled short facts on one line under the title, joined with " · "; a fact with no value is skipped with its separator.
  - `field`: a labelled row (label above value). Keep to two.
  - `hidden`: left out of the card, still shown in the table.
- **Default**: without `mobile` (and without the older `primary`), the first column is the title and every other column a `field`. That keeps every value reachable but makes tall cards, so set `mobile` explicitly on every real table: one title, one meta line, at most two fields, the rest hidden.

Long unbreakable values (a bitstring, a URL, an id) wrap anywhere inside their cell, so no cell can push a row out of its column; the full text stays visible and selectable. The table frame scrolls sideways only.
