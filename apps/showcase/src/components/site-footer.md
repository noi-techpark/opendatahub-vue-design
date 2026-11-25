---
description: 'Footer with a tagline and grouped link columns.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `<footer>` named by `label` (default "Footer", overridable). Each group is its own `<nav>` named by the group `title`, with that title as an `<h2>`, so keep titles unique.
- The logo `<img>` takes `logoAlt`. Emphasised links are bold and underlined, not only coloured.
- External links open with `target="_blank"` and `rel="noopener noreferrer"`; the `↗` is hidden from assistive technology, so the new tab is not announced.
- Links are at least 44px high on coarse pointers.

## Responsive

Below `md` the logo block and the link groups stack in one column. From `md` the groups sit in three columns under a logo block that spans the full width. From `lg` there are four columns, the logo block being the first and slightly wider (`1.39fr` against `1fr`).
