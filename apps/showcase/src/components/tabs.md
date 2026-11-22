---
description: 'Tabbed panels with counts, driven by v-model and one slot per tab.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Built on the Reka UI Tabs primitive: `tablist`, `tab` and `tabpanel` roles, with roving tabindex, so Tab enters the active tab, the arrow keys move between and select tabs, and Tab then moves into the panel.
- `label` (required) names the tab list. `count` is read as part of the tab's name; the active tab is also bold with an accent underline.
- Only the active panel is mounted and is a tab stop itself (`tabindex="0"`, so content without focusable elements stays reachable), with the shared focus ring. Tabs are at least 44px high.

## Responsive

No breakpoint classes: the tabs never wrap, so when they are wider than the container the tab list scrolls sideways.
