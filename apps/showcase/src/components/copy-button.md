---
description: 'Copies a value to the clipboard and confirms it in place for a moment.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Icon only

`iconOnly` draws the copy icon alone, in an `IconButton` named and given a tooltip by `label` (for example "Copy URL"): use it beside an address or in a tab bar, where a text button would be heavy. The icon turns into a check (or a cross when the clipboard refused) for two seconds, and the result is announced politely through a status next to the button (`copiedLabel`, `failedLabel`). `variant` does not apply.

## Accessibility

- Built on `Button`, so it is a native `<button>` whose accessible name is the visible text; `label`, `copiedLabel` and `failedLabel` are user-facing strings, pass translations.
- The text sits in an `aria-live="polite"` span, so the switch to `copiedLabel` or `failedLabel` is announced; a `Check` or `X` icon (`aria-hidden`) appears with it, so the result is not colour-only. It reverts after two seconds.
- "Copied" and the `copy` event follow only a successful write. When the clipboard rejects the write or `navigator.clipboard` is missing (an insecure context), the button shows `failedLabel` and emits `copy-failed` instead, so a host can offer a manual fallback.

## Responsive

No layout change.
