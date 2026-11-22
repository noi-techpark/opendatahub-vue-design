---
description: 'Panel anchored to the left, right or bottom edge; the small-screen home of sidebars and menus.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Built on the Reka UI Dialog primitive: `role="dialog"` named by `title`, focus moves in and is trapped, Esc, the overlay and the close button dismiss it, the rest of the page is hidden from assistive technology, and focus returns to where it was.
- The close button is an icon button named by `closeLabel` (default "Close", overridable).
- With `headerless` the title becomes screen-reader-only and the content must provide its own close control; Esc still works.
- There is no description, so `aria-describedby` is left unset.

## Responsive

No breakpoint classes; the consumer decides when to open it (`AppHeader` and `FilterLayout` use it below `lg`). A side drawer is 360px wide (520px with `size="lg"`) but never wider than the viewport; the bottom sheet spans the full width and is at most 92% of the viewport height.
