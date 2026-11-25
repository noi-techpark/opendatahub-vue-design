---
description: 'A checklist of map layers beside a map, which also serves as its key.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

Use it when a map shows several layers a reader may want to compare or hide, such as the distributions of a dataset. Each layer has a colour swatch that matches its features on the map, so the rail is the legend as well. The map goes in the default slot.

## Accessibility

- The checkboxes form a group named by `title`.
- "Show all" and "Hide all" (shown when `allLabel` and `clearLabel` are set) keep the focus when they do nothing: they are marked `aria-disabled` instead of disabled.
- Colour is never the only cue: beyond the eighth layer, swatches and map features carry a letter.

## Responsive

The rail sits beside the map on wide screens and above it on narrow ones.
