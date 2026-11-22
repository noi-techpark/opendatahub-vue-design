---
description: 'One-line notice with an optional action, muted or sunken.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The root has `role="status"` (polite live region).
- The action is a real `<a>` (through `SmartLink`) when `actionHref` is set and a `<button type="button">` otherwise, so link and button semantics match what it does. It is underlined, so it is not identified by colour alone.
- The action's accessible name is `actionLabel`, a user-facing string prop; pass a translation. Without `actionLabel` no action is rendered.
- The action shows the shared focus ring and gets a 44px hit area on coarse pointers.

## Responsive

No layout change. The action follows the text inline and wraps with it; with a `title` the title, body and action stack on separate lines at every width.
