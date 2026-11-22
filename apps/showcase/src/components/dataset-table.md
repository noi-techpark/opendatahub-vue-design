---
description: 'Dataset results as a table that stacks into rows on narrow screens, with preview and bookmark.'
exclude: [TableStackedOnMobile, ListOnMobile]
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Wide `table` variant: a real `<table>` with an `sr-only` `<caption>` from `caption`, `scope="col"` headers and a screen-reader-only header for the actions column. Below `md` it is swapped (not hidden) for a `<ul aria-label>` of cards with `role="heading"` titles.
- The `list` variant is a `<ul aria-label>` of rows; its visual column header strip is `aria-hidden`, so the values are read inline with their text. The previewed row has a left border and tinted background in addition to its pressed button.
- Per row, the preview button is `aria-pressed` when `previewingId` matches and reads "previewing"; the bookmark is an `IconButton` with `pressed` and a name from `labels.bookmark`. Pass a full `labels` translation.
- Known issues are written as "1 of 3" (or "None") next to an `aria-hidden` dot, and lifecycle is a text tag, so neither relies on colour.

## Responsive

- Table variant: below `md` each row becomes a card (title and actions on top, then one line with access, category, known issues, lifecycle and update time, then distributions as a labelled field); time coverage is hidden. From `md` it is the full table, `min-w-[960px]`, which scrolls sideways inside a narrower container. The layout is chosen with `useMediaQuery('(min-width: 768px)')`, so only one is mounted.
- List variant: below `md` the update time and known issues move under the tags and the title wraps; from `md` there are five columns (icon, title truncated to one line, known issues, update, actions) under a header strip.
