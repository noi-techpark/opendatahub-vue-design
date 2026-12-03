---
description: 'A count button, such as +2, that opens the whole list it stands for.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

Use it after a shortened list in a table cell or a line of text: "SASA" followed by "+2" that opens the other two names. The visible text is the default slot; the list goes in the `content` slot as plain text or a list, with no controls. Unlike a `title` it works on touch screens and with the keyboard.

## Accessibility

- The button's name is its visible text followed by `label` ("+2 All providers", the label is screen-reader-only), so the visible text is part of the name; the popover carries `label` as its name.
- It opens on click, Enter and Space, closes on Escape or when focus moves elsewhere, and focus returns to the button.

## Responsive

The popover lines up with the button on the side given by `align` and moves by itself when that would put it off the screen.
