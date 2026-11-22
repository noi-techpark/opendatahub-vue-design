---
description: 'Full-width button for continuing with an external identity provider.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Renders a native `<button>` (`type` defaults to `button`) or, with `href`, a link through `SmartLink`. The accessible name is the default slot text ("Continue with GitHub"), so pass a translated string.
- Mark the provider logo in the `icon` slot `aria-hidden`; the label already names the provider.
- `disabled` sets the native attribute and dims the button; a disabled `href` button falls back to an inert `<button>`.
- Fixed 44px height, with a 44px minimum on coarse pointers.

## Responsive

No layout change. It always fills its container's width.
