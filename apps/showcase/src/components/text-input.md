---
description: 'Single-line text field with a label, two sizes and an invalid state.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<input type="text">`; `type`, `autocomplete`, `inputmode`, `placeholder` and other attributes are forwarded to it. The `label` prop renders a `<label for>`; omit it when a surrounding `FormField` or an `aria-label` names the input.
- `hideLabel` keeps the label for assistive technology only. The placeholder is not a name.
- `invalid` (or the `aria-invalid` a `FormField` hands down) sets `aria-invalid`; the border turns red but the message itself belongs in `FormField`'s `error`, so invalid is not conveyed by colour alone.
- The `trailing` slot holds a control inside the right edge, such as a clear button. It is drawn after the input, so the tab order is the input and then the control; it adds right padding. Unlike `leading` it is not `aria-hidden` and takes pointer events.
- The `leading` icon is `aria-hidden` and ignores pointer events. A read-only input is shaded like a disabled one. The input shows the shared focus ring and is at least 44px tall on coarse pointers.

## Responsive

No layout change. It fills its container's width.
