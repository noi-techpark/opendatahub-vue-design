---
description: 'Dropdown for choosing one option from a list, with an optional visible prefix.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<select>`: the browser provides the dropdown, type-ahead and keyboard handling, and mobile devices show their own picker. `disabled` options are shown but not selectable.
- `label` is always required and rendered as a visually hidden `<label for>`; for a visible label use a surrounding `FormField`, which hands its `id` down. The visible `prefix` ("Sort:") is `aria-hidden`, so `label` is the only name read.
- `invalid`, or the `aria-invalid` a `FormField` hands down, sets `aria-invalid` and turns the border red; the message itself belongs in `FormField`'s `error`. A disabled select is shaded like a disabled text input.
- The focus ring is drawn on the wrapper (`has-[:focus-visible]`), the chevron is `aria-hidden`, and the control is at least 44px tall on coarse pointers.

## Option list

In browsers with customizable selects (`appearance: base-select`, Chromium 135 and later) the list of options is drawn in the design's language: a bordered panel, 36px rows (44px on touch screens), the chosen option in bold with a check mark, and a shaded hover row. Elsewhere the operating system's own list opens instead. The styles come from the Tailwind preset (the `odh-select` class), so an app needs no extra stylesheet.

## Responsive

No layout change. It fits its content by default, or fills its container's width with `block`; long option text is truncated.
