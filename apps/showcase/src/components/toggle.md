---
description: 'On/off switch for a setting that takes effect immediately.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Built on Reka UI `Switch`: `role="switch"` with `aria-checked`, toggled by Space and Enter, one tab stop.
- The accessible name is `label` (set as `aria-label`) and there is no visible text, so show your own label next to it and keep both in step. Pass a translation.
- The state is shown by the thumb position (left off, right on) as well as the track colour, so it is not colour alone; a `disabled` switch is dimmed and unreachable.
- Shared focus ring, and a 44px hit area on coarse pointers (the switch is 36 by 20px).

## Responsive

No layout change. The switch has a fixed size (`w-9 h-5`) and does not shrink.
