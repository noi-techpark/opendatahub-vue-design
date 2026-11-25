---
description: 'A small help button that opens a short note next to a heading or a field.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

Put it beside a column heading, a label or a section title when a sentence of explanation would be noise for most readers. The note is plain text: no links, no controls.

## Accessibility

- The button has no visible text; `label` names it, and the popover carries the same name.
- The popover opens on click or Enter and Space, closes on Escape and when focus moves elsewhere, and focus returns to the button.
- The note is announced when it opens.

## Responsive

The popover lines up with the button on the side given by `align` and moves by itself when that would put it off the screen, so it stays inside a 375px viewport.
