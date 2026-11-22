---
description: 'Toggle button for filters; each chip switches on and off on its own.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Accessibility

- A native `<button type="button">` exposing `aria-pressed`, so it reads as a toggle button; each chip is its own tab stop and Space or Enter flips it. For a single choice from a set use `ChoiceChipGroup`, which has the radio keyboard behaviour.
- The selected state is a filled dark chip, not colour alone. `disabled` uses the native attribute, so the chip leaves the tab order.
- Shared focus ring, and a 44px hit area on coarse pointers (the visible chip is 28.5px high). The name is the slot text.

## Responsive

No layout change. The chip keeps its fixed height and does not wrap its text (`whitespace-nowrap`); wrap a set of chips in a flex container yourself.
