---
description: 'Boxed message in info, success, warning or danger tone.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The root has `role="alert"` for `tone="danger"` (assertive announcement) and `role="status"` for the other tones (polite), so only errors interrupt.
- Each tone has its own icon (`Info`, `CircleCheck`, `TriangleAlert`, `CircleAlert`), so the tone is not conveyed by colour alone for sighted users. The icon is `aria-hidden`, so assistive technology does not hear the tone; say it in the `title` or the message.
- `title` renders as a bold `<p>`, not a heading; it does not appear in the heading outline.

## Responsive

No layout change. It fills its container's width, and long text wraps beside the icon.
