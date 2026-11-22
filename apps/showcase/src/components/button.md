---
description: 'Triggers an action or navigates, in seven visual variants and four sizes.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Use a Button for the actions on a screen. Passing `href` renders a real link with the same look, so navigation stays keyboard- and crawler-friendly. Use one `primary` per view and `secondary` for the rest; `link` inherits the surrounding font size for inline use.

## Accessibility

- Renders a native `<button>` (default `type="button"`, so it never submits a form by accident) or, with `href`, a link through `SmartLink`. The accessible name is the default slot text; for icon-only content use `IconButton`.
- `loading` disables the button, sets `aria-busy` and replaces the leading slot with a spinner (`aria-hidden`); the label stays visible. A disabled or loading `href` button falls back to an inert `<button>`, so it is not a focusable link.
- The `link` variant is underlined, so it is distinguishable from surrounding text without relying on colour. A link-rendered button activates with Enter only, as any anchor does.
- `xs` and `sm` buttons (23px and 29px high) get a 44px hit area on coarse pointers.

## Responsive

No layout change. The button keeps its fixed height and never wraps its label; `block` stretches it to its container's width.
