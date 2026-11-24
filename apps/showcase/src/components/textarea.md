---
description: 'Multi-line text field with a label, a row count, an invalid state and an optional monospace face.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<textarea>`; `autocomplete`, `placeholder`, `readonly`, `maxlength` and other attributes are forwarded to it. The `label` prop renders a `<label for>`; omit it when a surrounding `FormField` or an `aria-label` names the field. `hideLabel` keeps the label for assistive technology only.
- `invalid` (or the `aria-invalid` a `FormField` hands down) sets `aria-invalid` and turns the border red; the message itself belongs in `FormField`'s `error`, so invalid is not conveyed by colour alone.
- A read-only field is shaded like a disabled one but stays focusable and selectable. The field shows the shared focus ring.

## Responsive

No layout change. It fills its container's width and can be dragged taller, never wider.
