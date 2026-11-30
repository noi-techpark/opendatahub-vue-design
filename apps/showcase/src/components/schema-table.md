---
description: 'Fields of a distribution with type, completeness and distinct counts; object fields fold their children.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

A page without a field inspector sets `inspectable` to false, which removes the Inspect column and its checkboxes. For schemas of hundreds of fields, `limit` shows that many rows and folds the rest behind a button whose text comes from `showAllLabel` (given the number of rows) and `showFewerLabel`. A new `fields` array folds the table again.

## Accessibility

- A `<table>` with an `sr-only` `<caption>` and `scope="col"` headers, inside a `role="region"` with `tabindex="0"` named by `caption`, so the sideways scroll works by keyboard.
- Group rows have a toggle button with `aria-expanded` named after the field; the nesting level is shown only by indentation and is not exposed as a tree. The `object` and `array` kind is written in the badge.
- The completeness bar is `aria-hidden`; the percentage and "N% null" are printed beside it. The Inspect column holds native checkboxes named `Inspect <field id>`.
- The button that shows the rows beyond `limit` has `aria-expanded`, and its text states how many fields it reveals.
- A deprecated field is only struck through (and hidden unless `showDeprecated`); the strikethrough is not announced.

## Responsive

The table has a minimum width of 760px and scrolls sideways inside its frame in a narrower container; columns keep their proportions otherwise.

Long unbreakable values (a bitstring, a URL, an id) wrap anywhere inside their cell, so no cell can push a row out of its column; the full text stays visible and selectable. The table frame scrolls sideways only.
