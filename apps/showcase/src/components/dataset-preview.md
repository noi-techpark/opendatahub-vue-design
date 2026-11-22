---
description: 'Side preview of the selected dataset with facts, distributions and previous/next.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<section>` named by its `<h2>` through `aria-labelledby`; distributions use an `<h3>`, facts a `<dl>`, and the distribution list a `<ul>`.
- Previous and next are real buttons that use the native `disabled` state when `hasPrevious` or `hasNext` is false. The "3 of 12" counter is plain text.
- A distribution issue is written out beside an `aria-hidden` warning icon, and a distribution without one reads `noQualityRuleLabel`, so quality is never shown by icon or colour alone.
- There is no focus trap, focus move or live region: the host decides where focus goes when the panel opens, closes or swaps to another dataset.

## Responsive

Below `sm` the padding is `p-4` and each distribution is two columns (name, format) with its issue or "no quality rule" text on a second line; from `sm` the padding is `p-6` and the row is three columns (name, format, a 150px quality column). The title grows at `md`; the facts stay in two columns throughout.
