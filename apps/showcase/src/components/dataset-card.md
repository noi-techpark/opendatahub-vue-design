---
description: 'Card for a dataset in a grid: category, tags, distributions, bookmark and preview.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- An `<article>` with one link: the title, rendered as `h2`-`h4` (`headingLevel`, default `h3`) and stretched over the card. Preview and bookmark sit above that overlay (`z-10`), so they stay separate tab stops.
- The preview button is an `aria-pressed` toggle while `previewing` is set, and its text also changes to `previewingLabel` and the card border thickens, so the state is not carried by colour alone.
- The bookmark is an `IconButton` named by `bookmarkLabel` with `aria-pressed` bound to `bookmarked`; the icon fills when on. The bell shown while `following` is `role="img"` named by `followingLabel`.
- A known issue is written out ("1 with a known issue") next to a decorative `aria-hidden` dot. The small buttons enlarge their hit area on coarse pointers.

## Responsive

No layout change. The card fills its container's width and height; tags wrap onto further lines and the footer is pinned to the bottom.
