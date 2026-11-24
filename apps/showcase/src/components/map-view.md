---
description: 'Points, lines and areas on a map, from the page or from vector tiles, with clustering, a cluster member list, selection, a detail panel and a keyboard route.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Places on a MapLibre map: points, lines and areas, from data the page holds or from vector tiles it never holds. The component draws them on the map's canvas, merges nearby points into numbered clusters, and reports the chosen place through `v-model:selected`. What the page shows about that place goes in the `detail` slot. It fetches nothing itself (the tiles are MapLibre's requests) and keeps no state of its own: data in through props, strings in through `labels`, colours from the design tokens.

## Setup

`MapView`, `MapAreaFilter` and `GeometryEditor` live in their own entry point, `@odh/design-system/map`, so applications that show no map never load MapLibre.

- Install the peers: `npm install maplibre-gl` (^6). `MapAreaFilter` and `GeometryEditor` also need `terra-draw` and `terra-draw-maplibre-gl-adapter`. All three are optional peer dependencies of the package.
- Import the stylesheet once, after `tokens.css`: `import '@odh/design-system/map.css'`. It pulls in MapLibre's own CSS and restyles its controls with the tokens; it styles nothing else.
- The libraries are imported on first use inside the components, so a bundler splits them into their own chunks. MapLibre 6 starts its worker from a file next to its own module, which a bundler such as Vite no longer has once it has folded the library into a chunk. Pass the worker's URL once, from a module that only the pages with a map import: `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'` and `configureMap({ workerUrl })` (both from the places named here; `configureMap` is exported by `@odh/design-system/map`). Without a host that bundles MapLibre this step is not needed.
- Name the map style once if the application takes it from its configuration: `configureMap({ workerUrl, styleUrl })`. Every `MapView`, `MapAreaFilter` and `GeometryEditor` without a `styleUrl` of its own then uses it; the default stays the OpenFreeMap Positron style, so a host that serves its own tiles also states that origin in its Content-Security-Policy.
- Give the map a height: it fills its parent and is at least 20rem tall, so put it in a box that has one.

## Which data source

| Use | When | What the map holds |
|---|---|---|
| `points` or `features` | The page has the records: up to some tens of thousands of places, already loaded for a list or a filter. | Every place, in a GeoJSON source. Points cluster in the browser (`clusterAbove`, `clusterRadius`); lines and areas are drawn as they are. The list searches all of them, and a cluster lists its members exactly. |
| `tiles` | The records live on a server and the page should not download them, as with geo-api. | Only the tiles in view. The server clusters (`clustering` sends `clusterradius` and `clustermaxzoom`); the map cannot search places it has not drawn, and a cluster lists the places the server sent with it, which for geo-api means small clusters only. |

Both can be given at once. `points` is the first name of `features` and takes points only; use `features` for anything new. A place's `id` is the value of `selected`, so keep ids unique across points and shapes. Pass large arrays as a `shallowRef` or a computed array, so Vue does not wrap every item in a proxy.

## Data and look

- A point has an `id`, `lng`, `lat` and `label`; a shape has an `id`, `label` and a GeoJSON `geometry` (LineString, Polygon, MultiLineString or MultiPolygon). `kind` (a dataset id, say) sets the colour, as described under Colours per kind. Places without a kind use the `map-pin` colour token. `initial` is the letter in a pin's disc; shapes have no pin and no letter.
- The pins are the Open Data Hub map pins: a white drop with a soft shadow, a coloured disc with the initial, and a white patch under it with the count. A cluster is the same pin with the number of places it holds and no letter, a single place shows 1. The selected pin is outlined in its own colour and saturated, and while a place is selected the places of other kinds turn the grey of the `map-pin-dimmed` token (so do places with `dimmed`).
- The pins are images drawn on a canvas from the same shapes and the design tokens when MapLibre first asks for them, at the screen's pixel density, so they stay sharp and cost nothing per place. The count is drawn by MapLibre from the basemap's glyphs ("Noto Sans Regular", which the default style has), so a custom `styleUrl` has to serve that font.
- Lines and areas use the pin's hue in a darker tone (a colour named in `kinds` is used as it is): the pastel of a pin has no contrast against a pale basemap on a thin line. Lines are round-capped and widen from zoom 10 to 16; areas have a light fill and an outline. The selected shape is thicker with a stronger fill, the keyboard-focused one takes the focus colour.
- The label of the selected, hovered or keyboard-focused pin appears in a chip beside it.
- The basemap is the quiet greyscale Positron vector style, which needs no key. `styleUrl` swaps it, and changing it restyles the map in place. The style's attribution stays.
- The map fits every point and shape of `points` and `features` on load and whenever the set of ids changes (`fitToData`), and reports the visible area through `boundschange` so a page can narrow a list to what is in view. Tile data is never fitted: give `center` and `zoom`.
- Choosing a place pans to it; selecting one from outside (a card, the list) also zooms far enough to leave its cluster, and fits a shape that is not wholly in view. `prefers-reduced-motion` turns the animations into jumps.

## Colours per kind

By default a kind's colour is the databrowser's hash of the kind string: the same string always gives the same hue, on every map. That is the identity of a dataset, but a hash can put two kinds in alike hues, and a page that shows three kinds together is better served by choosing. The `kinds` prop names a colour, a label and a default letter per kind:

```ts
const kinds: MapKinds = {
  parking: { color: 'map-kind-1', label: 'Car park', initial: 'P' },
  sensors: { color: 'map-kind-2', label: 'Sensors' },
}
```

- `color` is a colour token (`map-kind-1` to `map-kind-8`, also exported as `mapKindTokens`) or any CSS colour. The tokens have the same lightness: at least 3:1 against the pin's white body and about 5:1 against the ink letter in the disc, with hues at least 30 degrees apart, so use them in order. A colour of your own should pass the same two checks.
- Kinds the prop does not list keep the hash, so it can be given for some kinds only.
- Kinds with a `label` make a key at the bottom right, unless the `legend` slot is used.
- In development builds the component warns, once per pair, when two kinds that are shown together have colours within 30 degrees of hue.
- Colour is never the only cue: the letter in the disc and the key name the kind, and the selected pin is outlined.

## Overlap

The pin is 69 by 76 pixels, so the default `clusterRadius` is its diagonal, 103: the clusters of a zoom level are at least a radius apart, so neighbouring pins and clusters do not overlap (measured on 5 000 generated points at eight zoom levels, a radius of 50 gave 524 overlapping pairs among 612 pins, and 103 gave 4 among 189). A smaller radius shows more, overlapping pins. Above zoom 14 points are no longer clustered, so places closer than a pin can still overlap there.

For `tiles` the radius is sent to the server (`clusterradius`, same default), but the older geo-api endpoint ignores it and clusters on its own grid, so its pins can overlap. Hiding the overlapping ones would drop places and cluster counts from the map and from the keyboard route and the list, which only know what is drawn, so the component does not do it.

## Clusters

Choosing a cluster does not zoom at once: it opens its places in the detail area, so a person can pick one without hunting for it on the map. The panel is named by the count, lists the members 25 at a time ("Show more" for the rest, in the browser's own clustering) and has a "Zoom in" button that goes to the level where the cluster splits. Choosing a member selects it, shows it in the `detail` slot and puts a "Back to the list" button above it; Back, the close button and Escape behave as described under Accessibility.

With `tiles`, the members are what geo-api sends with a cluster, which is the names and ids of clusters of up to ten places. A bigger cluster says that the list is partial and leaves "Zoom in". A member chosen from a tile cluster comes without coordinates of its own, so it carries its cluster's, and the map does not pan to it.

## Accessibility

There is no ARIA pattern for an interactive map, so the component combines the established ones and does not use `role="application"`.

- The map is a named `region`. MapLibre's canvas is focusable and keeps its own keys: arrows pan, `+` and `-` zoom.
- Pins and shapes are drawn on the canvas, which a screen reader cannot see, so they have a keyboard route of their own: one visually hidden `listbox` that is a single tab stop and holds one option per pin, cluster and shape in view, named by its label (a cluster by its count). Focus stays on the listbox and `aria-activedescendant` names the active option, so a screen reader announces each place as the arrow keys move: arrows walk them from west to east (Home and End jump to the ends), Enter or Space chooses (a cluster opens its places), Escape clears. `aria-selected` marks the chosen place, and a polite status announces the choice. A screen-reader description explains the keys once, when the listbox takes focus. With more than 150 places in view the listbox holds the 150 nearest the middle; zoom in for the rest.
- Keyboard focus is drawn on the map: a 3px focus-coloured outline round the active pin or cluster, and the focus colour with a thicker stroke on a shape. Selection is drawn by the outline and saturation of the pin, or the thicker stroke of the shape, not by colour alone.
- The "Places" button opens a list that works without sight, without WebGL and without a pointer. A list of thousands is not usable, so it shows the places in view, nearest the middle first, up to `listLimit` (50), with a count of the rest ("50 of 4 312 places in view") announced as it changes; a search field narrows it to the matches among every place the page gave the map. Choosing an entry selects it and moves focus to the detail panel. Turn the button off with `showList` only when the page lists the places next to the map and says so.
- The detail panel is an `<aside>` named by the place (a cluster's by its count), with a close button; Escape closes it. When a place was chosen from a cluster, focus returns to the panel after Back.
- If the map cannot start (no WebGL, style unreachable) a `role="alert"` message replaces it and the list keeps working.
- Pins are 69 by 76px, well above the 44px touch target.

## Performance

The pins are layers of one canvas, not elements, so the page holds no DOM node per place: the keyboard listbox and the list are capped. The browser clusters the points in a worker, off the main thread, and the page can pass `tiles` when even that is too much. Replace the `features` array to update it; the data is handed to MapLibre once, with only the properties drawing needs.

## Responsive

The component measures its own width, not the viewport's: below 560px the detail panel becomes a bottom sheet over the lower part of the map and the legend steps aside; wider, the panel is a card at the bottom left. The cluster panel does the same, and the list stays an 18rem card at the top left. A map in a narrow column on a desktop therefore behaves like a phone.
