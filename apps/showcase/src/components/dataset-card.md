---
description: 'Card for a dataset in a grid: category, tags, distributions, bookmark and preview.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Pages without bookmarks or a preview turn those buttons off with `bookmarkable` and `previewable`; the header then keeps only the category (and the bell while `following`). The distribution and known-issue lines are written by `distributionsLabel` and `knownIssuesLabel`, functions of the count, so a page can pluralise in its own language; the English defaults cover one and many. When the title or description is in another language than the page's, `titleLang` and `descriptionLang` mark just those two texts, not the card's own words.

A tag takes an `icon` drawn before its label (a lock for access on request); the icon is decorative and the label carries the meaning. `typeChips` draws `distributionTypes` as a row of chips under the distribution line, one per type, instead of appending them to it.

## Accessibility

- An `<article>` with one link: the title, rendered as `h2`-`h4` (`headingLevel`, default `h3`) and stretched over the card. Preview and bookmark sit above that overlay (`z-10`), so they stay separate tab stops.
- The preview button is an `aria-pressed` toggle while `previewing` is set, and its text also changes to `previewingLabel` and the card border thickens, so the state is not carried by colour alone.
- The bookmark is an `IconButton` named by `bookmarkLabel` with `aria-pressed` bound to `bookmarked`; the icon fills when on. The bell shown while `following` is `role="img"` named by `followingLabel`.
- A known issue is written out ("1 with a known issue") next to a decorative `aria-hidden` dot. The small buttons enlarge their hit area on coarse pointers.

## Responsive

No layout change. The card fills its container's width and height; tags wrap onto further lines and the footer is pinned to the bottom.
