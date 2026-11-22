---
description: 'Confirmation after a submit: icon, title, message and next actions.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a `<section>` with the `title` as its `<h2>`. The section has no accessible name of its own, so it is not exposed as a landmark.
- It is not a live region: nothing is announced when it appears. After a submit, move focus to it or announce the result yourself.
- The icon wrapper is `aria-hidden`, including a custom `icon` slot; the result is carried by `title` and the message text.

## Responsive

No layout change; in the `card` variant the padding is `p-6` below `sm` and `p-8` from `sm`. The `actions` row wraps when it runs out of width.
