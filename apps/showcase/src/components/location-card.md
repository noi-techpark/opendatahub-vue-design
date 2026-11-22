---
description: 'Place with its kind, a meta line and the source it comes from.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- An `<article>` with an `<h3>` title; the only interactive part is the optional source link, which shows the focus ring. Without `sourceHref` the source is plain text.
- The circled `initial` is `aria-hidden`, so the kind of place it stands for is not announced: say it in `meta` or `title`.

## Responsive

No layout change. The card fills its container's width and the text wraps beside the fixed 40px circle.
