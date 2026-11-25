---
description: 'Heading of a page section with an optional eyebrow and action.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders an `<h2>` or `<h3>` per `level`; pick it for the document outline, not for size.
- `headingId` sets the heading's `id`, so a wrapping `<section>` can name itself with `aria-labelledby`.
- The `description` is a paragraph after the heading, in the muted body colour; it is not part of the heading text.
- The `eyebrow` is a separate `<p>` before the heading, not part of the heading text; the `action` slot sits outside it too.

## Responsive

- **Below md (768px)**: the title is `text-title`; from `md` it grows to `text-title-lg`.
- **Action**: the `action` slot sits at the end of the heading row and wraps below the title when the row is too narrow, at any width.
