---
description: 'Password field with a button that reveals or hides the value.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A `TextInput` of `type="password"` with a reveal `IconButton` (`type="button"`, so it never submits the form) inside the field. It is a tab stop after the input.
- The button's accessible name is the action it performs: `showLabel` while hidden, `hideLabel` while shown (defaults "Show password" / "Hide password"); pass translations. The eye icon is `aria-hidden`.
- Name the input through a surrounding `FormField` or an `aria-label`; attributes are forwarded to the inner input. `invalid` sets `aria-invalid`.
- The input leaves room for the button (`pr-12`), so long values do not run under it.

## Responsive

No layout change. It fills its container's width.
