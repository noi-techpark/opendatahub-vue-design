---
description: 'Full-width bar with icon, text and an action that wraps below the text on narrow screens.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The bar is a `role="status"` region (polite live region), so text inserted after load is announced; text present on first render is not.
- The icon wrapper is `aria-hidden`, including a custom `icon` slot, so the icon must not carry the only meaning.
- The `action` slot is yours: give a button or link a clear accessible name, since it sits outside the message `<p>`.

## Responsive

The bar is a wrapping flex row. The message has a minimum width of `min(100%, 16rem)`, so when the `action` does not fit beside it, the action wraps onto its own line below the text. Below `sm` the icon is top-aligned and the horizontal padding is `px-4`; from `sm` the icon is centred on the row and padding is `px-5`.
