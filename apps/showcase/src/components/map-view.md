---
description: 'Places on a map with clustering, selection, a detail panel and a keyboard route.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Places on a MapLibre map. Pass `points`; the component draws a marker for each, merges nearby ones into numbered clusters once there are more than `clusterAbove`, and reports the chosen place through `v-model:selected`. What the page shows about that place goes in the `detail` slot. It fetches nothing and keeps no state of its own: data in through props, strings in through `labels`, colours from the design tokens.

## Setup

`MapView`, `MapAreaFilter` and `GeometryEditor` live in their own entry point, `@odh/design-system/map`, so applications that show no map never load MapLibre.

- Install the peers: `npm install maplibre-gl` (^6). `MapAreaFilter` and `GeometryEditor` also need `terra-draw` and `terra-draw-maplibre-gl-adapter`. All three are optional peer dependencies of the package.
- Import the stylesheet once, after `tokens.css`: `import '@odh/design-system/map.css'`. It pulls in MapLibre's own CSS and restyles its controls with the tokens; it styles nothing else.
- The libraries are imported on first use inside the components, so a bundler splits them into their own chunks. MapLibre 6 starts its worker from a file next to its own module, which a bundler such as Vite no longer has once it has folded the library into a chunk. Pass the worker's URL once, from a module that only the pages with a map import: `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'` and `configureMap({ workerUrl })` (both from the places named here; `configureMap` is exported by `@odh/design-system/map`). Without a host that bundles MapLibre this step is not needed.
- Give the map a height: it fills its parent and is at least 20rem tall, so put it in a box that has one.

## Data and look

- Each `MapPoint` has an `id`, `lng`, `lat` and `label`. `initial` is the letter in the pin's disc and `kind` (a dataset id, say) sets the disc colour: the same string always gives the same colour, with the hue function of the databrowser's map. Places without a kind use the `map-pin` colour token.
- The pins are the Open Data Hub map pins: a white drop with a soft shadow, a coloured disc with the initial, and a white patch under it with the count. A cluster is the same pin with the number of places it holds, a single place shows 1. The selected pin is outlined in its own colour and saturated, and while a place is selected the pins of other kinds turn the grey of the `map-pin-dimmed` token (so do points with `dimmed`). The label of the selected, hovered or focused place appears in a chip beside its pin.
- The basemap is the quiet greyscale Positron vector style, which needs no key. `styleUrl` swaps it, and changing it restyles the map in place. The style's attribution stays.
- The map fits every point on load and whenever the set of ids changes (`fitToData`), and reports the visible area through `boundschange` so a page can narrow a list to what is in view.
- Choosing a place pans to it; selecting one from outside (a card, the list) also zooms far enough to leave its cluster. `prefers-reduced-motion` turns the animations into jumps.

## Accessibility

There is no ARIA pattern for an interactive map, so the component combines the established ones and does not use `role="application"`.

- The map is a named `region`. MapLibre's canvas is focusable and keeps its own keys: arrows pan, `+` and `-` zoom.
- Markers are native `<button>`s named by the place's `label` with `aria-pressed`. They form one tab stop (roving `tabindex`): Tab enters the group, the arrow keys walk the markers in west-to-east order, Home and End jump to the ends, Enter or Space chooses, and Escape clears the selection. A screen-reader description explains the keys once, when the group takes focus.
- A cluster is a button too; activating it zooms in, and focus moves to the marker nearest to where the cluster was, so keyboard users do not lose their place.
- The "Places" button opens a list of every point as buttons: the complete alternative to the markers, usable without sight, without WebGL and without a pointer. Choosing an entry selects it and moves focus to the detail panel. Turn it off with `showList` only when the page lists the places next to the map and says so.
- The detail panel is an `<aside>` named by the place, with a close button; Escape closes it.
- If the map cannot start (no WebGL, style unreachable) a `role="alert"` message replaces it and the list keeps working.
- Pins are 69 by 76px, well above the 44px touch target. Selection is shown by the outline and saturation as well as `aria-pressed`; keyboard focus draws a 3px focus-coloured outline around the pin.

## Responsive

The component measures its own width, not the viewport's: below 560px the detail panel becomes a bottom sheet over the lower part of the map and the legend steps aside; wider, the panel is a card at the bottom left. A map in a narrow column on a desktop therefore behaves like a phone.
