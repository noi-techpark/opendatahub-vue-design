---
description: 'Square icon-only button whose accessible name comes from a required label.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<button type="button">` whose accessible name and `title` tooltip both come from the required `label` prop; it is a user-facing string, pass a translation.
- `pressed` drives `aria-pressed` for toggles (bookmark, follow); leave it undefined for plain actions and no attribute is rendered.
- The icon slot is not hidden by the component; mark the SVG `aria-hidden` so only `label` is read.
- `sm` is 24px and `md` 36px; both grow to a 44px hit area on coarse pointers.

## Responsive

No layout change.
