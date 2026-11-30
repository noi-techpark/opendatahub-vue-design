---
description: 'Rows of a distribution with typed column headers and per-column histograms.'
exclude: [Narrow]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<table>` with an `sr-only` `<caption>` and `scope="col"` headers; each header reads as the column name, its type badge text and its `summary`.
- The table sits in a `role="region"` with `tabindex="0"` named by `caption`, so a keyboard user can focus it and scroll sideways with the arrow keys.
- The histograms in the headers get no label and are `aria-hidden`: put anything that matters in `summary`. The pinned first column is a data cell, not a row header.

## Responsive

The table has a minimum width of 860px. In a narrower container (a phone, or a column beside a sidebar) it scrolls sideways inside its bordered frame while the first column stays pinned on the left.

Long unbreakable values (a bitstring, a URL, an id) wrap anywhere inside their cell, so no cell can push a row out of its column; the full text stays visible and selectable. The table frame scrolls sideways only.
