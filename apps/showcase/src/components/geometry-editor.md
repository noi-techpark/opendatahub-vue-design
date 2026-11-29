---
description: 'Draws and edits a Point, LineString or Polygon on a map and exchanges it as WKT.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Edits one geometry on a map. `v-model` is the shape as WKT text: drawing and editing write it, and typing it or setting it from outside redraws the shape and fits the map to it. `geometryType` fixes what the editor draws and accepts (`Point`, `LineString`, `Polygon`); `readonly` shows the shape without tools. Text that does not parse, or is another kind of shape, gives the field an error state with a message, emits `validate` with a code your form can act on, and leaves the last good shape on the map.

Setup is the same as for `MapView`: the `opendatahub-vue-design/map` entry point, the optional peers (`maplibre-gl`, `terra-draw`, `terra-draw-maplibre-gl-adapter`) and `opendatahub-vue-design/map.css`. The drawing library is loaded the first time the component mounts, not with `MapView`. `parseWkt` and `toWkt` are exported for code that needs the conversion without the map.

## Accessibility

- The WKT field is a labelled `<textarea>` and the keyboard route: everything the pointer can draw can be typed. It uses `aria-invalid` and a `role="alert"` message tied to it through `aria-describedby`; empty text is no shape, not an error.
- The tool button is a toggle with `aria-pressed` and turns into "Cancel drawing" while active; a `role="status"` line explains the clicks and keys (Enter finishes a line or polygon, Escape cancels).
- Only 2D Point, LineString and Polygon are read; Multi* types, collections and coordinates with a third value are reported as errors instead of being guessed at.
- Error messages are props (`labels`), keyed by the same codes `validate` emits.

## Responsive

The map is 24rem tall and fills the width; the toolbar wraps over it and the field sits below it.
