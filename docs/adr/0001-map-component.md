<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# 0001. The map: a generic component in the design system, one map element built on it

- Status: accepted, amended by 0003
- Date: 2026-11-25
- Requirements: [`docs/map/requirements.md`](../map/requirements.md) (numbered MAP-, DSC- and TS- identifiers below refer to it; it is not copied here)

## Context

Open Data Hub has four maps that share almost nothing: the Databrowser's map view (HTML markers, every
record downloaded), analytics-v2's station map (the best marker handling: layers, clusters, groups of
co-located stations), the old catalog experiment (details with links to connected tools, live
vehicles) and the design system's `MapView` with the console's `odh-map-view`, which draws circles and
cannot select anything. The design system's map has known faults (a list of "places" made of
clusters, overlapping cluster counts, lines taking part in clustering, an attribution that was
once omitted), and each consumer decides alone what a click shows. The catalog now serves vector tiles
with server-side clustering, live feeds are read in the browser (catalog ADR 0019) and tools open
records and areas (catalog ADR 0016, 0025, 0033).

The Databrowser stays as it is for now. This decision covers the design system, discovery, the console
and third-party pages.

## Decision

### 1. A generic map component in the design system

- `opendatahub-vue-design/map` is the only renderer. It takes **layers in** (vector tiles, features held
  by the page, or live features pushed by the page) and sends **selection events out**; it knows
  nothing of the catalog, of GTFS, or of any product rule (MAP-001 to 008, 2.3 of the spec).
- **What a click shows is the caller's.** The component provides the selection mechanism, a details
  container (dialog, focus, Esc, bottom sheet on narrow maps) and slots: `detail`, `cluster`, `group`,
  `header` (for the caller's own search), `legend`, `status`, `empty`; the caller decides the content,
  labels, formatting and actions, including links built from the catalog's tool entity. Without a slot
  the component shows the feature's title, kind and scalar properties as text (MAP-300 to 315).
- **Search is the caller's.** The component has no search field. It exposes `featuresInView()`,
  `select()`, `flyTo()`, `fitTo()`, `highlight()`, `setLayerVisibility()` and `setFeatures()` (MAP-402,
  707).
- **No default position and no data fetching.** The caller passes `center` and `zoom`, or `bounds`, or
  asks to fit the loaded data; the component only makes the tile requests MapLibre makes (MAP-700,
  MAP-500, MAP-003).
- **Per-feature look is a hook** (`featureStyle`), not a rule: dimmed, inactive, stale, a route colour
  are the caller's decisions (MAP-105, 107).
- The URL is never read or written by the component; `state` events and props carry the view
  (MAP-706).

### 2. Grouping is a contract, not a policy

Features carry `parentId`, or the caller passes a `grouping(features)` function. The component renders
a group as a centre with satellites from a configurable zoom, with connectors, focusable and listed
satellites (MAP-210 to 213). analytics-v2's rule (same coordinate) and the catalog's `parent` /
`parent_station` attributes are two helpers a caller may use; neither is built in.

### 3. Clustering: points only, one look, a banded pin where layers share a cluster

- Lines and polygons never cluster and never get a pin (MAP-200, 201).
- **Today's pin (69 x 76 px) and today's cluster radius (103 px) stay the default** for one layer and
  for every single feature. `marker = { shape, size }` and `clustering = { strategy, radius,
  maxZoom, maxBands }` are props; `compact` and `dot` markers exist and are not the default (MAP-109,
  202).
- **Where several layers share a cluster, `merged` clustering draws the banded pin** (MAP-204, 209):
  the pin's coloured head is cut into one band per layer (letter and count), clipped to the head, the
  total in the white part below. The width stays 69 px; every band has a readable height, so the pin
  grows only in height and only upward (the tip stays where it is) from three layers; at most
  `maxBands` layers (default 4) get a band, the rest are one grey "+N" band. The clustering radius is
  derived as soon as two layers are on from the tallest possible pin (the diagonal of 69 x its
  height) times a margin of 1.3, 133 to 166 px, because supercluster places clusters at the mean of
  their points. Measured on seeded data: no overlapping pins from four layers on and one small
  residual pair at two and three (appendix 9.5 of the spec); `maxBands`, the margin and the radius are
  props. Options a (per layer, overlapping), b (per layer, smaller hidden), c (ring) and d
  (chips) were built and compared in the design repository's Storybook (`Prototypes/Map lab`) and are
  not the default.
- Over server tiles, the bands need per-layer counts: **geo-api adds a `counts` property to clusters**
  (MAP-207), and until it ships a server cluster that spans layers shows today's pin in the neutral
  colour with the total.

### 4. Attribution is mandatory, its form is an option

The default form is compliant with the OpenStreetMap Foundation's attribution guideline and the
OpenMapTiles licence: visible at start, collapsing to an "(i)" after the first interaction, the
OpenStreetMap credit and licence link always reachable, appended when a style omits them, never
covered by another control. `attribution` takes `auto`, `full`, `compact` or a custom object; nothing
removes the credit (MAP-910, 9.3 of the spec). The wording was read from the guideline pages through a
fetch tool and should be confirmed by the person who owns licence compliance.

### 5. Live layers are canvas layers fed by the caller

A live layer is a GeoJSON source and a symbol layer updated with `setData` from features the caller
pushes. Polling, feed formats, size caps and pausing while the tab is hidden belong to the caller
(catalog ADR 0019). DOM markers are used only for the selected feature. Measured: `setData` costs under a
millisecond of main thread for 5,000 features, 5,000 DOM markers cost 72 ms per update with a slower
CPU and stall for up to 442 ms (MAP-500 to 508, appendix 9.2).

### 6. One shape module for the area filter

Parsing, validating and simplifying WKT for the area filter is one module in the design system,
implementing catalog ADR 0033 exactly (POLYGON and MULTIPOLYGON, 5,000 characters, 250 vertices,
10 polygons, 5 decimals, Douglas-Peucker at 0.0005 degrees). The area filter's manual input (west,
south, east, north, and WKT) is a first-class, keyboard-operable path (MAP-600 to 607). The three
existing implementations converge on it.

### 7. One webcomponent, a client of the component

- **`apps/map-element` in `~/git/opendatahub-platform`**, a Vue `defineCustomElement` built with Vite
  to one ES module, as `apps/search-element` is. The tag stays **`odh-map-view`** (version 1.0.0) so
  the console's catalogue entry and options stay valid; it replaces `packages/widgets`'s map.
  Stencil, as in `webcomp-digiway`, was rejected because it would rewrite the map component.
- It carries the console widget's capabilities (dataset rail with its own search, category filter, up
  to ten layers, `lang`, `odh-widget-*` events, console tokens) and **defines its own search and
  details format**, the same as discovery's, through the component's slots (MAP-1500 to 1503).
- **Published to the webcomponent store as a hidden curated widget** (`"hidden": true` in
  `wcs-manifest.json`, pushed with `webcompstore-cli --push`), loaded by the console and by hosts by
  exact version and SHA-384 `integrity`; CI follows `webcomp-digiway`'s workflow (MAP-1401 to 1407).

### 8. Performance and size budgets

Measured, not guessed (6.2 and appendix 9.2 of the spec): 50,000 client points supported and 200,000
best effort, with a 4x slower CPU giving a 24 ms median frame; a live update under 5 ms of main
thread for 5,000 features; the element's size at most today's `odh-map-view.js` plus 15 % (505 KB
gzipped now); `maplibre-gl` stays an optional peer and a dynamic import.

### 9. The discovery usage stays in the caller

Basic details, links to connected tools (`recordUrlTemplate`, `areaUrlTemplate`, `appliesTo`), tools
loading, dataset search and the rail's parents and children are discovery's and the map element's
code over the component's slots and hooks, in `@opendatahub/catalog-ui` (DSC-001 to 011). The tool
contract gains an `{shape}` placeholder (WKT per ADR 0033) in the catalog, decided in the catalog's
ADR 0034; the Databrowser's tool template is confirmed with the tool owner.

## Considered and rejected

- **The map element as a second renderer** (as `odh-map-view` is today): two looks, two behaviours,
  no way to keep them equal.
- **Stencil for the element:** duplicates the design-system component in another component model and
  toolchain.
- **Details, search and tool links inside the component:** ties the design system to the catalog and
  to one product's meaning of "a place".
- **A default centre in the component:** it was South Tyrol, which is a product decision.
- **DOM markers for live vehicles:** measured and rejected.
- **Per-layer clusters with the smaller hidden (b):** hides the largest cluster of a town.
- **A scaled-up pin or floating chips for merged clusters (an earlier option e):** the banded pin keeps
  today's width and shape.
- **Putting the map in the Databrowser's repository:** the Databrowser is not replaced now and
  would own a public widget.

## Consequences

- **Design repository:** the generic component (layers, selection, groups, clustering strategies,
  the banded pin, live layers, attribution, area filter and shape module) replaces `MapView`'s
  current shape; the `Prototypes/Map lab` stories stay until the banded pin is implemented in the
  component and are then deleted.
- **Platform repository:** `apps/map-element` replaces `odh-map-view` in `packages/widgets`; discovery's
  `PreviewMap`, `FeatureDetail` and `DatasetMap` use the component and bring back the tool links;
  `@opendatahub/catalog-ui` gains the tool, preview-layer and feed helpers; `compactShape` moves to
  the shared shape module (its 100-vertex limit contradicts ADR 0033).
- **Catalog repository and geo-api:** `counts` on cluster features (geo-api); ADR 0034 for `{shape}`
  and the tool template.
- No pin is deployed yet, so the 1.0.0 element needs no migration note.
- The Databrowser's maps and its interim `opendatahub-map` elements are untouched.
- Open items that remain open, with owners, are listed at the end of the spec (8.2): confirmation of
  the attribution wording, the Databrowser tool's `shape=` support, and device checks of the 10 px
  band text.
