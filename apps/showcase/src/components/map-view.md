---
description: 'Points, lines and areas on a map, from the page or from vector tiles, with clustering, a cluster member list, selection, a detail panel and a keyboard route.'
---

<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

Places on a MapLibre map: points, lines and areas, from data the page holds, from live positions the page pushes, or from vector tiles it never holds. The page passes **layers** in; the component draws them on the map's canvas, merges nearby points into numbered clusters, and sends the chosen place, the chosen cluster, the view and the hovered place out as events. What the page shows about a place goes in the `detail`, `cluster` and `group` slots, and its own search in the `header` slot. The component knows nothing of the catalog or of any format, fetches nothing itself (the tiles are MapLibre's requests), never reads or writes the page URL, and keeps no state of its own: data in through props, strings in through `labels`, colours from the design tokens.

## Setup

`MapView`, `MapAreaFilter` and `GeometryEditor` live in their own entry point, `opendatahub-vue-design/map`, so applications that show no map never load MapLibre.

- Install the peers: `npm install maplibre-gl` (^6). `MapAreaFilter` and `GeometryEditor` also need `terra-draw` and `terra-draw-maplibre-gl-adapter`. All three are optional peer dependencies of the package.
- Import the stylesheet once, after `tokens.css`: `import 'opendatahub-vue-design/map.css'`. It pulls in MapLibre's own CSS and restyles the controls of the core's maps with the tokens; it styles nothing else. An app that imports `maplibre-gl/dist/maplibre-gl.css` itself (for maps of its own) imports `opendatahub-vue-design/map-core.css` instead, so the page holds one copy of MapLibre's CSS. Every rule is scoped to `.map-core`, the class of the map's root, so the app's other maps keep their own controls, and holds against MapLibre's rules in either order. The map element is positioned inline, so it fills the component whether or not utilities sit in a cascade layer (Tailwind 4).
- The libraries are imported on first use inside the components, so a bundler splits them into their own chunks. MapLibre 6 starts its worker from a file next to its own module, which a bundler such as Vite no longer has once it has folded the library into a chunk. Pass the worker's URL once, from a module that only the pages with a map import: `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'` and `configureMap({ workerUrl })` (both from the places named here; `configureMap` is exported by `opendatahub-vue-design/map`). Without a host that bundles MapLibre this step is not needed.
- Name the map style once if the application takes it from its configuration: `configureMap({ workerUrl, styleUrl })`. Every `MapView`, `MapAreaFilter` and `GeometryEditor` without a `styleUrl` of its own then uses it; the default stays the OpenFreeMap Positron style, so a host that serves its own tiles also states that origin in its Content-Security-Policy.
- Give the map a height: it fills its parent and is at least 20rem tall, so put it in a box that has one.

## Layers

`layers` is the contract. A layer has an `id`, a `title`, a `kind` (it sets the colour and the letter; the layer's id by default), optionally a `color`, an `initial` and a `marker`, a `description`, a `recordCount`, `children` (sub-layers a rail groups), an opaque `meta` the component returns untouched in every event and slot, and one `source`:

| `source.type` | The page gives | The component does |
|---|---|---|
| `tiles` | A URL template with `{z}/{x}/{y}`, the source `layers`, `minzoom`, `maxzoom`, `bounds`, and names for the id, record id, title and cluster attributes | Draws the tiles MapLibre requests. With `serverClustering` it adds `clusterradius` and `clustermaxzoom` to the URL when it has neither. `filter` adds geo-api's `filter` parameter (see `MapLayerFilters`); a change sets the new URL on the source, without rebuilding it. Reads `cluster`, `count`, `members`, `counts` and `key` (names mappable with `tileProperties`), tolerating a missing or malformed field. |
| `features` | `features`: records with an `id`, a `title`, a GeoJSON `geometry`, `properties`, an optional `parentId` and `state` | Draws and clusters them in the browser. Replace the array to change them. |
| `live` | `features`, replaced on every update, and optionally `marker` and `calloutMinZoom` | Draws them as markers updated in place; see Live layers. |

```ts
const layers: MapLayerSpec[] = [
  { id: 'accommodation', title: 'Accommodation', meta: { distributionId: 'accommodation.accommodations' }, source: { type: 'features', features } },
  { id: 'vehicles', title: 'Vehicles', source: { type: 'live', features: positions } },
]
```

With `layers` the map has **no default position**: it starts on the world and the page chooses the view with `center` and `zoom`, with `bounds`, or with `fit`, which fits the extent of the loaded `features` layers and of the tile layers' `bounds` once, when it is first known, with 40 px of padding and at most zoom 15. A map the user has moved is never refitted, and a view that lands below the lowest tile `minzoom` is raised to it. `visible` (`v-model:visible`) holds the ids of the layers that are on; leave it out for all of them. A tile layer's `children` are the keys it draws, so a dataset's merged preview can show or hide one distribution without touching the others.

Tile layers draw nothing below their `minzoom`, so the map says so, once however many layers wait: "Zoom in to see Routes and Stops", with one "Zoom in" button that goes to the lowest `minzoom` among them. A title shared by several layers (two distributions of one dataset) is named once, and a list of more than three keeps the first two and counts the rest ("Routes, Stops and 2 more"). The list is joined with `Intl.ListFormat` in the `locale` prop's language, so the conjunction is the language's own; the sentence is `labels.zoomToLayers` (`{layers}` is replaced) and the count `labels.moreLayers` (`{count}`). Pass the label templates as written, with their `{name}` placeholders: the map fills them in itself.

Selection ids are `<layerId>:<recordId>`, so ids never clash between layers. A feature of a tile layer that is not loaded yet is selected as soon as it is drawn; if the map is idle and it is not there, `error` is raised and nothing is selected. A selection set before a `features` or `live` layer arrives waits for it.

A tile feature is known by its tile id (`idProperty`, default `id`). When that is not the id the page knows the record by, such as a tile id `item/7` for record `7` or `<id>/<n>` for the parts of one geometry, `recordIdProperty` names the property of the record (its `data` merged over the tile's attributes) that holds the record's own id. Selection ids, `featuresInView()` and cluster members then use that value, so a shared link selects the record by the id the page holds, with the same wait and the same `selection-not-found`. A feature without the property, or with an empty value, keeps its tile id, and then shares the key of a record whose id equals it. Features with one record id are one record: one entry in the list, and choosing or focusing any part selects or focuses all of them. Parts that load later are drawn as selected too, and a part stays selected when its tile unloads and loads again. When the property is a tile attribute rather than a key of `data`, the selection is matched by an expression and the tiles are never searched.

## Events, slots and methods

| Event | Payload |
|---|---|
| `select` | `{ feature, layer, source }`: the feature (`layerId`, `id`, `title`, `properties` as the source supplied them, `geometry`, `parentId`), its layer with `meta`, and where the choice came from (`pointer`, `keyboard`, `list`, `api`) |
| `clear` | `{ previous }` |
| `hover` | `{ feature, layer }`, the feature under the pointer or none |
| `selectcluster` | `{ layer, count, layerCounts, members, bbox, shape, center, zoom }`: `bbox` and `shape` (a GeoJSON Polygon) are the hull and extent of the members when all are known, else the grid cell of the cluster |
| `selectgroup` | `{ group, members, parent, count, bbox, shape, center }` |
| `state` | `{ center, zoom, bounds, selected, layers }` after 200 ms of calm |
| `boundschange`, `ready`, `error` | the visible area; the MapLibre `Map`; `selection-not-found`, `shape-invalid` |

The slots are `detail` (the feature, its `record`, its `layer`, `close`, `back`, and `gone` for a live place its feed no longer reports), `cluster`, `group`, `actions` (buttons under the details, the same context), `header` (above the list of features in view), `status`, `empty`, `legend` and `toolbar`. Without a `detail` slot a map with `layers` shows the title, the kind and the scalar properties as labelled rows (`detailFields` orders, renames and formats them); everything is text, only `http:` and `https:` addresses become links. The component never parses a string as markup; what a slot renders is the page's own responsibility.

Methods, through a template ref: `featuresInView()` (every record, group and cluster in view with its screen position and the pixels its marker covers), `select(layerId, id)` (false when not known), `clearSelection()`, `fitTo(bbox)`, `flyTo({ center, zoom })`, `highlight(keys)`, `setLayerVisibility(ids)`, `setFeatures(layerId, features)` (replaces one layer's features until the page passes `layers` again) and `setArea(wkt)`. The component has no search: a page puts its field in the `header` slot and drives the map with these.

## Symbols in place of the letter

`marker: { symbol: 'stop' }` on a layer draws a symbol in the disc of its pins in place of the letter: `stop` (a round sign on a post) or `station` (a gabled building). A cluster of the layer shows the symbol in the disc and the count in the white patch below, as a letter would be, and in the banded pin of a merged cluster the layer's band holds the symbol with its count beside it; with the `dot` marker the symbol sits small in the dot of a place and a cluster is the bubble with its count, as for a letter; with `compact` a cluster shows its count alone, as it does for a letter. A symbol wins over `initial`, the kind's letter and the first letter of the title. The symbols are drawn in the letter colour (`map-letter`), so they read as well as a letter does.

The option is per layer, so a transit feed's two source layers become two entries in the rail: routes (lines, which draw no pin and ignore `marker`) and stops (points with `marker.symbol: 'stop'`). Give the stops a `color` or a `kind` of their own: the disc keeps the colour of the layer's kind, and two layers of one kind share it. The symbol is a second cue beside the colour, so a stop cluster is not read as a pin of the route, and the accessible names do not change: the keyboard list, the cluster details and the features list name places by their titles and clusters by their counts, never by the symbol. `mapSymbolPaths` (from `opendatahub-vue-design/map`) holds the path of each symbol in a 24 by 24 box, for a legend or rail swatch of your own that draws the same symbol.

## Clustering and the banded pin

Only points cluster. A layer of stops and shapes clusters its stops as one set and draws its lines and areas separately at every zoom; a `count` or `cluster` flag on a line or an area is ignored, and the features list shows one row per route however many tiles it crosses.

- **One layer**: today's pin (69 by 76) and today's radius (103 px), a cluster as the layer's pin with letter, colour and count.
- **Two or more layers** (`clustering.strategy` `merged`, the default): all points of all layers on cluster together, and a cluster that holds several layers is the **banded pin**: the coloured head is cut into one band per layer, clipped to the head, each band the layer's letter and count (10 px bold, at least 13 px tall), the total in the white part below. The width stays 69 px; two layers fit today's 76 px, then the pin grows only in height, upward, with the tip on the coordinate: 81.5, 94.5 and 107.5 px for three, four and five or more layers. At most `maxBands` layers (default 4) get a band and the rest are one grey "+N" band on top, then the smallest count up to the largest. The radius is derived from the tallest possible pin (the diagonal of 69 by its height, times `radiusMargin` 1.3): 133, 139, 152 and 166 px for two to five layers. A cluster that holds one layer is that layer's pin with the total.
- `per-layer` clusters each layer on its own (pins of layers can overlap: the baseline of the defect); `per-layer-hide` hides the marker that collides with an earlier one and can hide the largest cluster of a town, so it is not recommended.
- `marker`: `pin` (default), `compact` (the pin at 58 %, the count of a cluster in the disc at a size that reads, radius 60) or `dot` (a 16 px dot with the letter inside, count bubbles of 28, 36 and 46 px, radius 40); `size` scales either. A development warning names a `clustering.radius` below the marker's diagonal.
- A tile source's radius follows only the layers that merge in it (its own keys); a source of one layer is 103 whatever else is on, so the tile URL never depends on the layers switched on.
- The count is part of the pin image, never loose text under it, so a pin drawn over another covers its count; clusters sort above single places and the largest on top. Above 9,999 it reads `12k` or `1.4M`; the accessible name always has the full number and the share of every layer.
- A server cluster that spans layers draws the bands from the `counts` property when geo-api sends it (`{"<key>": n}`, the key being a child layer's id), and until then is today's pin in the neutral colour with the total.
- A click or Enter on a cluster zooms to where it splits (at most zoom 16 for tiles, 15 for client data, easing 600 ms and none under reduced motion); when it cannot split it opens the cluster's details instead, as do Shift+Enter and a Shift-click. The details list the places per layer and the members when known, and the `cluster` slot replaces them.

## Live layers

A `live` layer is a GeoJSON source and canvas symbol layers updated with `setData` from the `features` the page replaces: the page polls, parses and decides the interval, the size cap and the pause while the tab is hidden; the component never fetches. Markers are the layer's disc with its letter, ringed in ink so a vehicle reads apart from a place drawn as a dot, an arrow rotated by `bearing`, and the page's `label`, all given through `featureStyle(feature)` (`color`, `state`, `label`, `bearing`); a live update uploads only that layer's data. Up to 300 features never cluster; above that they cluster as any points. The selected vehicle keeps its details open by id through updates, and when its feed stops reporting it they stay open with the last data and the text "No longer reported". A `status` slot is the page's "updated 12 s ago" line, a polite region over the map. Measured in a browser (4x slower CPU), `setData` for 5,000 features costs the main thread about 0.6 ms; DOM markers cost 72 ms, which is why they are used only for the one selected place.

`marker: 'callout'` on the source draws each feature as a small dot at its exact position with its `label` in a pill above it, the pill's tail pointing at the dot: ink on a light tint of the layer colour, rimmed in the colour, tinted no darker than keeps the text at 4.5:1. Every dot is always drawn, above every static layer, and a dimmed or stale one is ringed in ink. MapLibre places symbols from the top layer down in one collision index, so the pills sit below the pins: the pins of every layer claim their place first, then the dots of every callout layer, then the pills. A pill is therefore never drawn over a pin of any layer or a dot of any callout layer, whatever the clustering strategy, and the pins keep their own placement and visibility (the dots ignore placement, so under `per-layer-hide` they drop no pin); beside a callout layer the pins also hide the basemap's labels beneath them. A pill's own box leaves its tail out, so it never collides with its own dot. A pill that finds no room is left out until there is, a feature without a `label` keeps only its dot, and below `calloutMinZoom` (12 by default) only dots are drawn. A dot may lie over a pin, and the marker of a `dot` live layer over a pill, since both are drawn above. A click within 10 px of a dot selects it, the nearest first. Dimmed and stale features are drawn in the dimmed colour, the selected one keeps its focus ring and chip, clusters above 300 features stay as they are, and no bearing arrow is drawn. Without `marker`, or with `'dot'`, the layer is drawn as above. The story `Live callouts` shows two callout layers beside a layer of places.

```ts
{ id: 'positions', title: 'Positions', source: { type: 'live', marker: 'callout', calloutMinZoom: 13, features: positions } }
```

## Attribution

The credit is mandatory and compliant by default; its form is the `attribution` option. `auto` (default) is MapLibre's compact control fed by the style: expanded at the start, folded to the (i) after the first move. `full` never folds; `compact` is folded from the start; `{ custom, collapse }` adds a text (escaped, never parsed as markup) and folds on `interaction`, after five seconds (`timeout`) or never. Every form keeps the OpenStreetMap credit and its licence link: when a style's attribution lacks either, the component appends "© OpenStreetMap contributors" with the link to `openstreetmap.org/copyright`. The details sheet sits above the control. The wording follows the OpenStreetMap Foundation's attribution guideline and the OpenMapTiles licence as read through a fetch tool; the person who owns licence compliance should confirm it.

## Grouping

Features that name a `parentId`, or the groups a `grouping(features)` function returns (`{ id, parent?, children }`), are groups; with neither nothing is grouped, and a set of fewer than two places is not a group. `groupByCoordinate` (features at one coordinate), `groupByProperty` (a `parent` or `parent_station` attribute) and `groupByParentId` are rules a page may use. Members are resolved within the layer of the group's parent (or first member) before any other, so the same record id on two layers does not cross over.

Below `groupOptions.expandZoom` (15) a group is one point weighted by its size, with the centre's colour, in the clustered points: it clusters with its neighbours, the clusters count every place of the groups in them, and a group on its own is a pin with its size. The members themselves are never separate points. From that zoom it opens: the centre (the parent, else the first member) keeps its place, the other members sit on rings round the head of its pin as real, focusable, selectable places (0.92 to 0.58 of the pin as the group grows, a second ring when the first is full) over a disc at 0.2 opacity in the centre's colour; hover or selection draws a dashed connector between the edges of two heads, over the pins, and the chosen satellite takes the centre (`groupOptions.promoteOnSelect`). The list shows one row "N places here" that opens the group's details (`selectgroup`, the `group` slot), counting the same places the dialog lists. Groups whose members are apart (connectors, MAP-212) are not built.

## Several sources on one map

A page can show a static network and live positions together, such as GTFS (a `tiles` layer from `preview.tiles`, or a `features` layer) and GTFS-RT (a `live` layer): each layer is its own part of the map. A live update sets only the live layer's source; switching a layer on or off, or a live layer growing past 300 features, rebuilds only that layer's sources and never makes another layer's tiles load again (a tile source's URL, `clusterradius` included, follows only the layers that merge in it). Vehicles are drawn above every static layer and never merge with the clusters of tiles; markers of both ignore placement, so a vehicle over a cluster covers part of it and neither hides the other while the vehicle moves; they are in the features list and its count; a stop and a vehicle can be chosen one after the other, each with its own layer and `meta`. The stories `Network and live vehicles` and `Server tiles and live` show it.

## Area

`shape` takes WKT, a POLYGON or MULTIPOLYGON, longitude then latitude, and draws it as an outlined area on any map; an invalid text raises `error` and draws nothing, and an area with no places says "No places in this area.". Drawing and editing it is `MapAreaFilter`'s.

## Moving from `points`, `features` and `tiles`

They keep working: the map turns them into one implicit layer per kind and one tile layer per source, ids stay as they are, and the starting position stays South Tyrol. What changed for such a page: a cluster of several kinds is the banded pin, the cluster radius follows the layers on, the count is inside the pin, a click on a cluster zooms (Shift+Enter or Shift-click opens the places), the list holds records only and the older field of its own search stays only with the older props, and the attribution always carries the OpenStreetMap credit.

## Which data source

| Use | When | What the map holds |
|---|---|---|
| `points` or `features` | The page has the records: up to some tens of thousands of places, already loaded for a list or a filter. | Every place, in a GeoJSON source. Points cluster in the browser (`clusterAbove`, `clusterRadius`); lines and areas are drawn as they are. The list searches all of them, and a cluster lists its members exactly. |
| `tiles` | The records live on a server and the page should not download them, as with geo-api. | Only the tiles in view. The server clusters (`clustering` sends `clusterradius` and `clustermaxzoom`); the map cannot search places it has not drawn, and a cluster lists the places the server sent with it, which for geo-api means small clusters only. |

Both can be given at once. `points` is the first name of `features` and takes points only; use `features` for anything new. A place's `id` is the value of `selected`, so keep ids unique across points and shapes. Pass large arrays as a `shallowRef` or a computed array, so Vue does not wrap every item in a proxy.

## Data and look

- A point has an `id`, `lng`, `lat` and `label`; a shape has an `id`, `label` and a GeoJSON `geometry` (LineString, Polygon, MultiLineString or MultiPolygon). `kind` (a dataset id, say) sets the colour, as described under Colours per kind. Places without a kind use the `map-pin` colour token. `initial` is the letter in a pin's disc; shapes have no pin and no letter.
- The pins are the Open Data Hub map pins: a white drop with a soft shadow, a coloured disc with the initial, and a white patch under it with the count. A cluster is the same pin with the number of places it holds and no letter, a single place shows 1. The selected pin is outlined in its own colour and saturated, and while a place is selected the places of other kinds turn the grey of the `map-pin-dimmed` token (so do places with `dimmed`).
- The letter and the count in a disc or a band are drawn in `map-letter`, not `ink`: the kind colours are tuned to it, so an app that maps `ink` onto its own palette keeps the letters at 5:1.
- The pins are images drawn on a canvas from the same shapes and the design tokens when MapLibre first asks for them, at the screen's pixel density, so they stay sharp and cost nothing per place. The count is drawn into the image, so the style needs no glyphs for it; only live labels use the basemap's "Noto Sans Regular".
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
- Kinds with a `label` make a key at the bottom right, unless the `legend` slot is used. `showLegend` false leaves the key out whatever the kinds or the slot hold, for a page whose own list of layers (`MapLayerList`, `MapLayerRail`) is the key.
- In development builds the component warns, once per pair, when two kinds that are shown together have colours within 30 degrees of hue.
- Colour is never the only cue: the letter in the disc and the key name the kind, and the selected pin is outlined.

## Overlap

On a phone the status stack (the `status` slot, the zoom notice, the empty text) sits below the toolbar row, left-aligned and as wide as the map minus the zoom buttons, and its text wraps; when there is neither a list button nor a `toolbar` slot it moves up to the top edge, so no empty strip is left. From `sm` it is centred at the top.

The pin is 69 by 76 pixels, so the default radius for one layer is its diagonal, 103: the clusters of a zoom level are at least a radius apart, so neighbouring pins and clusters do not overlap. Counts are inside the pin, so a pin on top covers the count under it instead of showing through. Above zoom 14 points are no longer clustered, so places closer than a pin can still overlap there. With several layers see Clustering and the banded pin: the radius follows the tallest pin and was measured on seeded data (no overlap from four layers on, one small pair in 35 views at two and three layers, because a cluster sits at the mean of its points).

For `tiles` the radius is sent to the server (`clusterradius`) when the layer says `serverClustering`; the older geo-api endpoint ignores it and clusters on its own grid, and clusters of separate tile sources never merge, so their pins can overlap. Hiding the overlapping ones would drop places and counts from the map, the keyboard route and the list, which only know what is drawn, so the component does not do it.

## Clusters

A click or Enter on a cluster zooms to where it splits; Shift+Enter, a Shift-click, or a cluster that cannot split any further opens its places in the detail area. The panel is named by the count, lists the places per layer, lists the members (all of a client cluster up to 500, then "Show more" 100 at a time) and has a "Zoom in" button. Choosing a member selects it, shows it in the `detail` slot and puts a "Back to the list" button above it; Back, the close button and Escape behave as described under Accessibility.

With `tiles`, the members are what geo-api sends with a cluster, which is the names and ids of clusters of up to ten places. A bigger cluster says that the list is partial and leaves "Zoom in"; its `bbox` and `shape` are the cluster's grid cell. A member chosen from a tile cluster comes without coordinates of its own, so it carries its cluster's, and the map does not pan to it.

## Accessibility

There is no ARIA pattern for an interactive map, so the component combines the established ones and does not use `role="application"`.

- The map is a named `region`. MapLibre's canvas is focusable and keeps its own keys: arrows pan, `+` and `-` zoom.
- Pins and shapes are drawn on the canvas, which a screen reader cannot see, so they have a keyboard route of their own: one visually hidden `listbox` that is a single tab stop and holds one option per pin, cluster and shape in view, named by its label (a cluster by its count and its layers' shares). Focus stays on the listbox and `aria-activedescendant` names the active option, so a screen reader announces each place as the arrow keys move: arrows walk them from west to east (Home and End jump to the ends), Enter or Space chooses (a cluster zooms, Shift+Enter opens its places), Escape clears. `aria-selected` marks the chosen place, and a polite status announces the choice. A screen-reader description explains the keys once, when the listbox takes focus. With more than 150 places in view the listbox holds the 150 nearest the middle; zoom in for the rest.
- Keyboard focus is drawn on the map: a 3px focus-coloured outline round the active pin or cluster, and the focus colour with a thicker stroke on a shape. Selection is drawn by the outline and saturation of the pin, or the thicker stroke of the shape, not by colour alone.
- The "Features in view" button opens a list of records only, never clusters, that works without sight, without WebGL and without a pointer. A list of thousands is not usable, so it shows the records in view, nearest the middle first, up to `listLimit` (50), with a count ("50 of 4 312 places in view") announced as it changes and one line for what the server has put in clusters ("and 1,240 more in clusters: zoom in"). With `layers` the page's own search goes in the `header` slot; with the older props the map offers a field that narrows the list to the matches among every place it was given. Choosing an entry selects it and moves focus to the detail panel. Turn the button off with `showList` only when the page lists the places next to the map and says so.
- The detail panel is a non-modal `role="dialog"` named by the place (a cluster's by its count), with a close button; it takes focus when it opens, Escape closes it and focus returns to the map. When a place was chosen from a cluster, focus returns to the panel after Back.
- If the map cannot start (no WebGL, style unreachable) a `role="alert"` message replaces it and the list keeps working.
- Pins are 69 by 76px, well above the 44px touch target.

## Performance

The pins are layers of one canvas, not elements, so the page holds no DOM node per place: the keyboard listbox and the list are capped. The browser clusters the points in a worker, off the main thread, and the page can pass `tiles` when even that is too much. Replace the `features` array to update it; the data is handed to MapLibre once, with only the properties drawing needs.

## Responsive

The component measures its own width, not the viewport's: below 560px the detail panel becomes a bottom sheet over the lower part of the map and the legend steps aside; wider, the panel is a card at the bottom left. The cluster panel does the same, and the list stays an 18rem card at the top left. A map in a narrow column on a desktop therefore behaves like a phone.
