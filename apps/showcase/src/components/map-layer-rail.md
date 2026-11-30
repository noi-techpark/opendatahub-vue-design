---
description: 'A checklist of map layers beside a map, which also serves as its key.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

## Usage

Use it when a map shows several layers a reader may want to compare or hide, such as the distributions of a dataset. Each layer has a colour swatch that matches its features on the map, so the rail is the legend as well. The map goes in the default slot.

Entries that the map cannot draw can still be listed, so the rail names everything the page is about. An entry with `kind: 'listed'` is a row without a switch: `label`, an identifier line `meta`, the muted `note` that says why it is not on the map ("Not on the map") and an optional link (`href`, `linkLabel`; an internal path goes through the link component the app registers with `provideLinkComponent`). Listed rows never appear in `selected`, and "Show all" and "Hide all" act on the layers only. The counts are the caller's text: pass `summary` ("11 distributions · 1 on the map"), which is drawn under the title.

## Accessibility

- The checkboxes form a group named by `title`; with `summary` the group is described by it, so the counts are read with the group.
- A listed row is plain text with no control, and its link is named by `linkLabel` and the row's `label` ("Open page Occupancy history"), so the links of several rows are told apart. The note is text, so the state "not on the map" does not rest on colour.
- "Show all" and "Hide all" (shown when `allLabel` and `clearLabel` are set) keep the focus when they do nothing: they are marked `aria-disabled` instead of disabled.
- Colour is never the only cue: beyond the eighth layer, swatches and map features carry a letter.

## Responsive

The rail sits beside the map on wide screens and above it on narrow ones.
