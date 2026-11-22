---
description: 'Copies a value to the clipboard and confirms it in place for a moment.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Built on `Button`, so it is a native `<button>` whose accessible name is the visible text; `label`, `copiedLabel` and `failedLabel` are user-facing strings, pass translations.
- The text sits in an `aria-live="polite"` span, so the switch to `copiedLabel` or `failedLabel` is announced; a `Check` or `X` icon (`aria-hidden`) appears with it, so the result is not colour-only. It reverts after two seconds.
- "Copied" and the `copy` event follow only a successful write. When the clipboard rejects the write or `navigator.clipboard` is missing (an insecure context), the button shows `failedLabel` and emits `copy-failed` instead, so a host can offer a manual fallback.

## Responsive

No layout change.
