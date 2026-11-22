---
description: 'Radio option drawn as a card with a title and description.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<input type="radio">` (visually hidden) inside a `<label>`; the whole card is the click target. Cards sharing the same `name` form one radio group, which gives roving arrow-key selection and a single tab stop; without a shared `name` that browser behaviour is lost.
- The accessible name is `title`; `description` is linked through `aria-describedby`.
- The selected card has a thicker border and ring plus a filled radio dot, so selection is not colour alone. The drawn dot is `aria-hidden`; the focus ring is drawn on the card via `has-[:focus-visible]`.
- Wrap the cards in a `FormField` with `group` (fieldset and legend) so the group has a name. Each card is at least 44px tall on coarse pointers.

## Responsive

No layout change. Each card fills its container's width; arrange the group yourself (for example stacked or in a grid).
