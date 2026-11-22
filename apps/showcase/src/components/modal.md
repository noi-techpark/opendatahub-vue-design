---
description: 'Dialog that traps focus and blocks the page until it is dismissed.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use a Modal for a decision or a short task that must be completed or cancelled before the user returns to the page. It is controlled with `v-model:open`; Esc, the overlay and the close button dismiss it, and focus goes back to the element that opened it.

## Accessibility

- Built on the Reka UI Dialog primitive: `role="dialog"` named by `title` and described by `description` (`aria-describedby` is removed when there is none), focus moves in and is trapped, Esc, the overlay and the close button dismiss it, the rest of the page is hidden from assistive technology, and focus returns to where it was.
- The close button is an icon button named by `closeLabel` (default "Close", overridable).
- The `icon` slot is hidden from assistive technology, so it must only decorate the title.

## Responsive

The panel is 32px narrower than the viewport, centred, and capped at 400, 520 or 560px by `size`; its body scrolls when the dialog is taller than the viewport minus 32px. The padding grows from 20px to 28px at `sm`, and the footer actions wrap onto further lines when they do not fit.
