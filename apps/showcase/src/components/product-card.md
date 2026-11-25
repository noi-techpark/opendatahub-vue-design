---
description: 'Card for a product built on the platform, with media, rating and usage.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- An `<article>` whose `h3` holds the only link, named by `title`; the link is stretched over the whole card, so the entire card is one click target while the markup keeps a single focusable link. The focus ring is drawn around the card.
- `external` opens a new tab with `rel="noopener noreferrer"`; this is not announced, so say it in the title or description when it matters.
- The star icon is `aria-hidden`; `rating` and `usage` are text, so their meaning is read. Put real `alt` text on an image passed in the `media` slot, or leave it empty for a decorative one; `mediaLabel` is read as text.

## Responsive

No layout change. The card fills its container's width and height, so cards in a grid share one height; the rating and usage line wraps when it does not fit.
