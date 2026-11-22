---
description: 'Message for a list or page that has nothing to show yet, with an optional action.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a plain `<div>` with the message in a `<p>`; it has no role and is not a live region, so it is not announced when a list becomes empty.
- The `icon` slot is wrapped in an `aria-hidden` element, so it must be purely decorative; put the explanation in the message.
- The `action` slot holds your own control (for example a create button); name it clearly.

## Responsive

No layout change. It fills its container's width and centres its content; the message is capped at the `max-w-measure` line length.
