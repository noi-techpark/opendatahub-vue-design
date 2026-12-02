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
- With `modal: false` the drawer is a non-modal dialog: no overlay, no focus trap, the page is neither hidden nor locked. Esc closes it only when pressed inside it; `escapeKeyDown` lets the consumer keep it open (call `preventDefault()`), for example to step back inside it.
- `minimizable` (non-modal only) adds a button named by `minimizeLabel` that folds the drawer into a tab at its edge (`v-model:minimized`); the content stays mounted, hidden. The tab is a button with `aria-expanded="false"` named by the `tab` slot or the title; focus moves to the tab on minimize and back to the minimize button on restore. It keeps the 44px touch target and the focus ring in either tone; with `tabTone="accent"` its text and icon are white on the accent green (5.4:1, 7.8:1 on hover).

## Responsive

No breakpoint classes; the consumer decides when to open it (`AppHeader` and `FilterLayout` use it below `lg`). A side drawer is 360px wide (520px with `size="lg"`) but never wider than the viewport; the bottom sheet spans the full width and is at most 92% of the viewport height. A non-modal side drawer starts below the app header (`--odh-header-height`) and casts a shadow over the page, which keeps its layout; a non-modal bottom sheet is at most 60% of the viewport height, so the page above it stays in view. A minimized drawer's tab sits at the `end` of a side drawer's edge (near the bottom) and the `center` of a bottom sheet's; `tabPosition="start"` puts it at the top of a side drawer's edge, just below the app header, or at the left of a bottom sheet.
