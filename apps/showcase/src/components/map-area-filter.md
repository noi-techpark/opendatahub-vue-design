---
description: 'Draws a rectangle or polygon on a map and reports it as GeoJSON and bounding box, to filter by area.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

A map for choosing an area. The toolbar draws a rectangle or a polygon; the result is reported through `v-model` as `{ geometry, bbox }`: a GeoJSON Polygon and its west, south, east and north edges, ready for an API that filters by bounding box. The area stays editable (drag a corner, drag the shape) until it is cleared. It works with or without `points`; given points are shown for orientation only. To filter your own list, `withinArea(items, geometry)` from the same entry point keeps the items that lie inside.

Setup is the same as for `MapView`: the `@odh/design-system/map` entry point, the optional peers (`maplibre-gl`, `terra-draw`, `terra-draw-maplibre-gl-adapter`) and `@odh/design-system/map.css`. The drawing library is loaded the first time the component mounts, not with `MapView`.

## Accessibility

- Drawing with a pointer cannot be done from the keyboard, so the "Enter coordinates" disclosure sets the same rectangle from four number fields: west, south, east, north. It is native `<details>` and a form, shows the current edges, and validates them (range, west left of east, south below north) with an `aria-invalid` field state and a `role="alert"` message.
- Coordinates typed while the map is still loading are kept: the drawing attaches later and does not clear the fields, and an area set meanwhile is drawn once it does.
- The tool buttons are toggles with `aria-pressed`; while one is active a `role="status"` line explains what to click. In drawing mode Escape cancels and Enter closes a polygon.
- The area is drawn in an ink outline and, once finished and editable, in the accent colour with white vertex handles.
- Points shown for context are not focusable while the filter is on screen, since they are not what the control is about.

## Responsive

The map is 24rem tall at every width and the toolbar wraps over it. The coordinate fields are four columns from `sm` and two columns below.
