---
title: Focus and touch targets
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Focus and touch targets

## Focus ring

Every interactive element shows a 2px outline in `focus` (the accent green), offset by 2px, on
keyboard focus only. Components get it from the exported `focusRing` class string:

```ts
import { focusRing } from 'opendatahub-vue-design'
// 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
```

Press <kbd>Tab</kbd> inside the example to see it on a real button, next to the ring drawn statically.

<!-- story FocusRing -->

## Touch targets

Several controls are drawn smaller than 44px (card actions, chips, extra-small buttons). The exported
`touchTarget` class adds an invisible 44px hit area on coarse pointers without changing the visual
size, through the preset's `pointer-coarse` variant (`@media (pointer: coarse)`).

```ts
import { touchTarget } from 'opendatahub-vue-design'
```

The dashed square marks the hit area a finger gets on a touch screen; on a mouse it is not drawn.

<!-- story TouchTarget -->

`min-h-touch` and `min-w-touch` (44px) are also available for controls that should always be that large.

## Control heights

Text inputs, selects and buttons share two heights so they line up
in a form row: medium is 40px and large is 46px (search bars, sign-in forms). Chips, segmented
controls and the small and extra-small buttons are denser on purpose and are not meant to sit beside
fields.

<!-- story ControlHeights -->
