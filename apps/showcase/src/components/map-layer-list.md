---
description: 'The checklist of map layers with show all, hide all and a filter, without a frame or a map.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

The list is what `MapLayerRail` draws beside a map. Use it on its own where the rail does not fit, such as in a bottom `Drawer` on a narrow screen, so the map stays one component that is never mounted again when the layout changes.

Each layer has a colour swatch that matches its features on the map, so the list is the legend as well. "Show all" and "Hide all" come first (when `allLabel` and `clearLabel` are set), then the filter, then the checkboxes. The filter appears when the list has more switchable layers than `filterAbove` (default 8) and `filterLabel` is set; it narrows the list by name, never changes `selected`, and keeps its text itself unless the page binds `v-model:filter`. "Show all" and "Hide all" act on every layer, the filtered-out ones too. The buttons and the filter stay at the top while the list scrolls, in a drawer too.

Entries that the map cannot draw can still be listed: an entry with `kind: 'listed'` is a row without a switch (`label`, `meta`, `note`, optional `href` and `linkLabel`) and never appears in `selected`. The counts are the caller's text: pass `summary`.

A layer that the map draws with a symbol in its pins (`marker: { symbol: 'stop' }`) takes that `marker`, and its swatch draws the symbol in place of the `initial`.

## Accessibility

- The checkboxes form a group named by `title`; with `summary` the group is described by it.
- "Show all" and "Hide all" keep the focus when they do nothing: they are marked `aria-disabled` instead of disabled.
- The filter is a search field named by `filterLabel`; the line shown when nothing matches is a status (`role="status"`), so it is announced.
- A listed row is plain text with no control; its link is named by `linkLabel` and the row's `label`.
- Colour is never the only cue: beyond the eighth layer, swatches and map features carry a letter, or the symbol of the layer's `marker`. The swatch is hidden from assistive technology; the checkbox is named by `label`.

## Responsive

It is as wide as its container and scrolls its own list when its container has a height, or the container when it has not.
