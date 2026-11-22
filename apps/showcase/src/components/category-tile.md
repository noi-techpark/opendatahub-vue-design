---
description: 'Compact category link with a two-letter badge and a dataset count.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The title is an `<h3>` holding the only link; `stretchedLink` extends it over the whole tile and draws the focus ring on the tile edge.
- The two-letter badge is `aria-hidden`, so the accessible name is just the title; put anything meaningful in the title or `countLabel`, not in the abbreviation.

## Responsive

No layout change. The tile fills its container and keeps a 120px minimum height; the grid it sits in is up to the page.
