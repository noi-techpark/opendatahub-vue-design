---
description: 'Fields of a distribution with type, completeness and distinct counts; object fields fold their children.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<table>` with an `sr-only` `<caption>` and `scope="col"` headers, inside a `role="region"` with `tabindex="0"` named by `caption`, so the sideways scroll works by keyboard.
- Group rows have a toggle button with `aria-expanded` named after the field; the nesting level is shown only by indentation and is not exposed as a tree. The `object` and `array` kind is written in the badge.
- The completeness bar is `aria-hidden`; the percentage and "N% null" are printed beside it. The Inspect column holds native checkboxes named `Inspect <field id>`.
- A deprecated field is only struck through (and hidden unless `showDeprecated`); the strikethrough is not announced.

## Responsive

The table has a minimum width of 760px and scrolls sideways inside its frame in a narrower container; columns keep their proportions otherwise.
