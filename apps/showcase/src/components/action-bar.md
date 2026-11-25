---
description: 'Bar of form actions that stays at the bottom of the viewport, with room for a saved or failed notice.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A plain container, not a landmark: put the buttons in the `actions` slot and any notice in the default slot. A notice should use a live region (`Alert` does), so a result is announced without moving focus.
- The primary action goes last, as in dialogs.

## Responsive

Sticks to the bottom edge of its scrolling area (turn it off with `sticky`); the actions wrap onto further lines on narrow screens.
