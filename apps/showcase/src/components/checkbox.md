---
description: 'Checkbox with a label, optional description and count, bound with v-model.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<input type="checkbox">` (visually hidden, `peer sr-only`) inside a `<label>`, so the whole row is clickable and Space toggles it. The drawn box is `aria-hidden`; the focus ring is drawn on it through `peer-focus-visible`.
- The accessible name is `label` or the default slot content (a rich label with links is allowed); `description` is linked with `aria-describedby`. The `count` text is read as part of the label.
- The checked state is shown by a check icon plus a dark fill and, with `emphasizeChecked`, a bold label, so it does not rely on colour alone. The `icon` slot is decorative (`aria-hidden`).
- On coarse pointers the row is at least 44px tall.

## Responsive

No layout change. It fills its container's width, with the `count` right-aligned and the label wrapping.
