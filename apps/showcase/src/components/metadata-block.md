---
description: 'Accordion of metadata sections with entry counts and collapsed previews.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A Reka `Accordion` allowing several sections open: each trigger is a button in an `<h3>` with `aria-expanded` and `aria-controls`; Up/Down/Home/End move between triggers and Enter or Space toggles.
- The trigger's accessible name is the title, the `count` and, while collapsed, the `preview` (it is removed from the tree when open). The plus and minus icons are `aria-hidden`; the trigger is at least `min-h-touch` tall.

## Responsive

No layout change. It fills its container's width and the trigger text wraps.
