---
description: 'A dashboard tile with a title bar and, while editing, a keyboard-operable handle, configure and remove.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

The frame around one widget on a customisable grid. It does not know the grid: it emits moves and resizes in cells and the parent applies them.

The `plain` variant is for widgets that lay the dashboard out, such as a section heading or a paragraph: no border and no title bar, the content alone. While editing it gets the dashed outline, and its handle, configure and remove sit in a small bar over the top right corner so the content does not move.

## Accessibility

- The `card` variant is a section labelled by its heading, so a screen reader lists the tiles by name. The `plain` variant is no landmark while viewing, so its content (a heading, a paragraph) keeps its own meaning; while editing it is a group named by `title`.
- In edit mode the handle is a toggle button (`aria-pressed`). Enter or Space picks it up, arrow keys move, Shift and arrow keys resize, Enter, Space or Escape drops, and leaving the handle drops too. The parent sets `announcement` with the position after each step, read through a polite live region.
- The widget body is `inert` while editing, so drag and key events reach the grid and not the widget.
- Handle, configure and remove are 36px, 44px on coarse pointers, and each is named after the widget.

## Responsive

A `plain` frame narrower than 280px starts its content below the edit controls instead of under them. A plain body that scrolls takes `tabindex="0"` and becomes a labelled region, so the keyboard can scroll it.


The frame fills the cell the grid gives it and scrolls its body. Drag is for pointers wider than the grid's compact breakpoint; below it the page offers `ReorderList` instead, and the handle stays as the keyboard route.
