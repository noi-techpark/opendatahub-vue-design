---
description: 'Applied filters as removable chips with a clear-all action.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The row is a `role="group"` named by its `heading` text through `aria-labelledby`. It renders nothing when `filters` is empty, so after the last chip is removed the focused button disappears; move focus yourself.
- Each chip's remove button is named `removeLabel: label` (for example "Remove filter: Parking"), so identical buttons stay distinguishable. `heading`, `removeLabel` and `clearLabel` are user-facing strings with English defaults; pass translations.
- The clear-all control is a real `<button type="button">`, underlined, with the shared focus ring and a 44px hit area on coarse pointers.

## Responsive

No layout change. Heading, chips and the clear button sit in a wrapping row (`flex-wrap`) and continue on further lines when the container is narrow.
