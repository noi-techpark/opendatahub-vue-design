---
description: 'A dashboard tile with a title bar and, while editing, a keyboard-operable handle, configure and remove.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

The frame around one widget on a customisable grid. It does not know the grid: it emits moves and resizes in cells and the parent applies them.

## Accessibility

- The section is labelled by its heading, so a screen reader lists the tiles by name.
- In edit mode the handle is a toggle button (`aria-pressed`). Enter or Space picks it up, arrow keys move, Shift and arrow keys resize, Enter, Space or Escape drops, and leaving the handle drops too. The parent sets `announcement` with the position after each step, read through a polite live region.
- The widget body is `inert` while editing, so drag and key events reach the grid and not the widget.
- Handle, configure and remove are 36px, 44px on coarse pointers, and each is named after the widget.

## Responsive

The frame fills the cell the grid gives it and scrolls its body. Drag is for pointers wider than the grid's compact breakpoint; below it the page offers `ReorderList` instead, and the handle stays as the keyboard route.
