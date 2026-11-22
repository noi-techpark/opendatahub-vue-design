---
description: 'Row of mutually exclusive options in square, pill or plain shape.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- Built on Reka UI `ToggleGroup` (`type="single"`): the group has one tab stop and the arrow keys move between segments (roving focus); Space/Enter select. Each segment is a button with `aria-pressed`.
- The group has no accessible name of its own; label it with a surrounding `FormField` (`group`) or an `aria-label` on the control. Each segment is named by its `label`.
- The selected segment is dark-filled and, except in `plain`, bold, so selection is not colour alone. A `disabled` option is skipped by the keyboard.
- Clicking the active segment keeps it selected unless `allowDeselect` is set. The control is at least 44px tall on coarse pointers.

## Responsive

No layout change. The control is inline and sizes to its content; with `block` it fills its container and shares the width equally between segments (labels do not wrap).
