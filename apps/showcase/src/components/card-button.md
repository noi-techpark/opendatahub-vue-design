---
description: 'A card with one button, its title, whose hit area is the whole card.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

For a list of things to choose from, where a small button in the corner would leave most of the card looking clickable and doing nothing. The card has one button, in its heading; a pseudo-element stretches it over the card. For a card that goes to a page, use `ProductCard`.

## Accessibility

- The button is the only control: Tab reaches it once per card, Enter and Space choose it. Its name is the title, or `label` when the title alone is ambiguous; the description is linked with `aria-describedby`.
- The visible cue ("Preview and add") is hidden from assistive technology, which hears the button's name.
- The focus ring is drawn around the whole card.
- A button inside a heading keeps the heading in the outline, so a screen reader lists the cards by name.

## Responsive

The card fills its column; the footer and the cue wrap onto two lines when narrow.
