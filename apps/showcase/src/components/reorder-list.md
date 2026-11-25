---
description: 'An ordered list whose rows move up and down with buttons, the touch and keyboard alternative to dragging.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Reordering without drag: each row has a move up and a move down button, and a slot for the row's own controls such as a size choice or remove.

## Accessibility

- An `ol` named by `label`; each row's buttons are named after the item (`Move Map up`).
- The first row's up and last row's down buttons are `aria-disabled` and do nothing.
- The new position is announced through a polite live region (`movedText`).

## Responsive

Buttons are 36px, 44px on coarse pointers. Below `sm` the label has a line of its own and the row's controls wrap under it, so a long label is not cut by the controls; from `sm` it shares the line and truncates.
