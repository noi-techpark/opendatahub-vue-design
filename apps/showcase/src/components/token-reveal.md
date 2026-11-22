---
description: 'Modal that shows a newly created token once, with copy and a warning.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Built on `Modal`, so it is a Reka UI Dialog named by `title` that traps focus, closes on Esc or the overlay (without emitting `done`) and returns focus to where it was.
- The secret is in an `<output>` element, a polite live region, with the copy button beside it; the button announces its "Copied" or "Copy failed" text for two seconds and keeps its default English labels. `copy-failed` is forwarded so the host can tell the user to select the token by hand.
- The warning is text with a bold lead sentence; its icon is hidden from assistive technology. The permission is a `Tag` whose text carries the meaning and `permissionTone` only adds colour.

## Responsive

No layout change. The panel is at most 520px wide and keeps a 16px margin on narrow screens.
