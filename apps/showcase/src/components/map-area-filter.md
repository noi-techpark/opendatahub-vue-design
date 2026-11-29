---
description: 'Draws a rectangle or polygon on a map and reports it as GeoJSON and bounding box, to filter by area.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

A map for choosing an area. The toolbar draws a rectangle or a polygon; the result is reported through `v-model` as `{ geometry, bbox, wkt, simplified }`: a GeoJSON Polygon (or MultiPolygon, from the WKT field), its west, south, east and north edges, the area as WKT and, when it had to be simplified, the vertex counts before and after. The WKT is what `GET /v1/datasets?shape=` takes: coordinates rounded to 5 decimals and Douglas-Peucker at 0.0005 degrees, raised until the area holds 250 vertices, 5,000 characters and 10 polygons (catalog ADR 0033). The same shape module is exported (`parseShape`, `simplifyShape`, `validateShape`, `shapeLimits`, `rectangle`, `bboxOf`), so a page that builds a search URL uses it too. The area stays editable (drag a corner, drag the shape) until it is cleared. It works with or without `points`; given points are shown for orientation only. To filter your own list, `withinArea(items, geometry)` from the same entry point keeps the items that lie inside.

Setup is the same as for `MapView`: the `opendatahub-vue-design/map` entry point, the optional peers (`maplibre-gl`, `terra-draw`, `terra-draw-maplibre-gl-adapter`) and `opendatahub-vue-design/map.css`. The drawing library is loaded the first time the component mounts, not with `MapView`.

## Accessibility

- Drawing with a pointer cannot be done from the keyboard, so the group "Set the area without drawing" is always visible beside the drawing tools (a `fieldset`, not a disclosure). It sets every result the tools do: four number fields (west, south, east, north, comma or point as decimal separator) for a rectangle, a WKT field for a polygon or MULTIPOLYGON, "Use the current view" and the `presets` the page names ("South Tyrol", say), and "Clear". Drawing writes back into the fields.
- Errors are tied to their field: `aria-invalid`, `aria-describedby` naming the message, and a `role="alert"` list with the first error. Each coordinate field says whether it is not a number or out of range; WKT errors are empty, syntax, unsupported type, range, too few positions, open ring, `SRID=`, more than 10 polygons, too complex, too long.
- A polite live region announces "Rectangle set, 4 edges", "Polygon set, 7 vertices, simplified from 412", "Area cleared" and "Area is invalid: ..."; a drawn polygon over the limits is redrawn as the simplified outline.
- Coordinates typed while the map is still loading are kept: the drawing attaches later and does not clear the fields, and an area set meanwhile is drawn once it does.
- The tool buttons are toggles with `aria-pressed`; while one is active a `role="status"` line explains what to click. In drawing mode Escape cancels and Enter closes a polygon.
- The area is drawn in an ink outline and, once finished and editable, in the accent colour with white vertex handles.
- Points shown for context are not focusable while the filter is on screen, since they are not what the control is about.

## Responsive

The map is 24rem tall at every width and the toolbar wraps over it. The coordinate fields are four columns from `sm` and two columns below.
