---
description: 'Coloured dot with a label that states a status, with a spoken fallback when none applies.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The dot is `aria-hidden`; the status is always the slot text, so it is never conveyed by colour alone. Success, warning and danger dots differ only by colour (the `muted` dot is a rounded square), which is why the label must say the status.
- `strong` bolds the label and colours it with the tone's text colour.
- For `tone="none"` the visible dash is `aria-hidden` and a visually hidden `noneLabel` (default `Not applicable`) is read instead; pass a translation. The slot is not rendered in that case.

## Responsive

No layout change. It is an inline element and sizes to its content.
