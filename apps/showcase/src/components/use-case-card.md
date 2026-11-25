---
description: 'Card linking to a use case, inside or outside the platform.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- An `<article>` with the `eyebrow`, an `h3` title and one link named by `linkLabel`, stretched over the whole card so it is a single click target; the focus ring is drawn around the card. The link name does not include the title, so use a distinct `linkLabel` per card or the links read identically in a link list.
- `external` opens a new tab with `rel="noopener noreferrer"`; this is not announced, so say it in `linkLabel` when it matters. The arrow icon is `aria-hidden`.
- Text is `primary-on` on the `primary` background.

## Responsive

No layout change. The card fills its container's width and height, so cards in a grid share one height.
