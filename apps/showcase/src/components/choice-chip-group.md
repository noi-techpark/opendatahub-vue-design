---
description: 'Pill-shaped single choice from a set, as one radio group with arrow-key navigation.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use it for one choice among a few short options, such as a permission preset or a type filter. For independent on/off filters use `ChoiceChip`.

## Accessibility

- Built on the Reka UI Radio Group: a `role="radiogroup"` of `role="radio"` buttons with `aria-checked`. Name the group with `label` or, to reuse a visible heading, `labelledby`.
- The group is one tab stop: Tab focuses the chosen pill, or the first one while nothing is chosen. The arrow keys move focus and choose in one step, wrapping at the ends and skipping disabled pills.
- A click only chooses; clicking the chosen pill keeps it, because a radio cannot be cleared.
- The chosen pill has a thicker border and bold text, not colour alone. Shared focus ring, and a 44px hit area on coarse pointers (the pill is 36px high).

## Responsive

No layout change. The pills do not wrap their text and the group wraps onto further lines when the width runs out.
