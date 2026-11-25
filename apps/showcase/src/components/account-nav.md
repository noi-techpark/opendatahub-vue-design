---
description: 'Grouped navigation of the account area with the signed-in user on top.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<nav>` named by `label` (default "Account", overridable). Each group is a `<section>` named by its `label`, shown as an `<h2>`; a group without `label` has no name.
- The current item is a link with `aria-current="page"` and bold text. A `later` item is not a link: it is a `<span aria-disabled="true">` with a badge whose text comes from `laterLabel`, so the state is not only grey text. When it is also `current` it gets `aria-current="page"` instead.
- External items open with `target="_blank"` and `rel="noopener noreferrer"`; the `↗` and the two-letter `badge` are hidden from assistive technology, so the name is the `label` alone and the new tab is not announced.
- Items are at least 44px high on coarse pointers.

## Responsive

No layout change. It fills the width of its container and truncates long labels; the account shell decides whether it sits in a fixed sidebar (from `lg`) or a drawer (below). Items get a 44px minimum height on coarse pointers, independent of width.
