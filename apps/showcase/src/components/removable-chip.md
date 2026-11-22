---
description: 'Chip showing an applied value with a button that removes it.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The chip itself is plain text; the only interactive part is the X `<button type="button">`, named `removeLabel: label` (for example "Remove filter: Parking") so several chips stay distinguishable. `removeLabel` is a user-facing string; pass a translation.
- The X icon is `aria-hidden`. The button has a focus ring in the on-chip colour, and a 44px hit area on coarse pointers (the visible button is 16px).
- The chip does not remove itself or move focus after `remove`; the parent drops it and decides where focus goes.

## Responsive

No layout change. The chip is inline and sizes to its label.
