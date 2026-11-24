---
description: 'Radio with a label and optional description, for a single choice from a short list; the group shares a name.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<input type="radio">` (visually hidden, `peer sr-only`) inside a `<label>`, so the whole row is clickable. The radios of a group share `name`, which gives arrow-key navigation and a single tab stop. The drawn dot is `aria-hidden`; the focus ring is drawn on it through `peer-focus-visible`.
- Wrap the group in `FormField` with `group` so a fieldset and legend name it. The accessible name of a radio is `label` or the default slot content; `description` is linked with `aria-describedby`.
- The selected state is shown by a filled dot and a bold label, so it does not rely on colour alone. On coarse pointers the row is at least 44px tall.
- For a choice that needs a headline and a sentence, use `ChoiceCard`.

## Responsive

No layout change. It fills its container's width and the label wraps.
