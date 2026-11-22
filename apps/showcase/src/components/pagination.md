---
description: 'Previous/next and page buttons for a paged list, bound with v-model:page.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<nav>` named by `label` (default "Pagination", overridable) holding real `<button>` elements. The current page has `aria-current="page"` and a heavier border with bold text.
- The arrows are named by `previousLabel` and `nextLabel` and are natively `disabled` at the first and last page, so they leave the tab order. The number buttons are named by the `pageLabel` function (default "Page N"), so a translation can place the number.
- The summary slot is a plain `<p>`, not a live region: a page change is not announced, so announce the updated results elsewhere.
- The buttons are 28px and grow to a 44px hit area on coarse pointers.

## Responsive

No layout change. The summary and the buttons share one row at every width.
