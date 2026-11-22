---
description: 'Map wireframe with selectable areas and a caption; no tiles are drawn.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- The map is a `role="group"` named by `placeholderLabel`, which is also the visible "wireframe" marker; pass a translation. No tiles are drawn, so nothing else on the map is conveyed to assistive technology.
- Each area is a native `<button>` with `aria-pressed` and the name "Bolzano: 12 locations" (`label`, `count`, `areaLabel`); the visible place name beside the bubble is `aria-hidden`. Enter or Space toggles, and a second press clears the selection.
- A selected bubble inverts to a dark fill with light text as well as `aria-pressed`. Bubbles are 22-54px, and on coarse pointers they grow to at least `min-h-touch` and `min-w-touch`.

## Responsive

The map is portrait (`aspect-[351/620]`, at least 360px high) on phones, landscape 16:9 from `md`, and portrait again from `xl`. Bubbles are placed by percentage so they follow the box, while their diameter stays in pixels.
