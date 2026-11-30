<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: CC0-1.0
-->

# Map component: requirements

Status: draft 2 for review, after the answers to the first review. An ADR follows once this is agreed.
Scope: one generic, cross-format map component in the design system (`packages/ui`, entry
`opendatahub-vue-design/map`), and **one** webcomponent built on it, `odh-map-view`, in the platform
repository (`apps/map-element`), published to the webcomponent store as a hidden component.

Decisions taken since draft 1 (they shape everything below):

1. **One webcomponent**, with the capabilities of the console's map widget; it replaces `odh-map-view` in `packages/widgets` and keeps the tag, so the console's catalogue entry and saved pins stay valid. Its home is `apps/map-element` in `~/git/opendatahub-platform`; it is a *client* of the design-system component (section 5.12, 6.6).
2. **The component is generic.** Search, data fetching policy, the meaning of parent and child, the details' content and actions, the default view and styling by product rules all belong to the client. The component exposes hooks (section 2.3).
3. **Grouping is a contract, not a policy:** features carry `parentId` or the client passes a grouping function; the component renders groups. analytics-v2's co-location rule is a helper a client may call (MAP-210 to 213).
4. **Decided: keep today's pin (69 x 76) and today's cluster radius (103 px) for one layer.** Where several layers share a cluster, the pin's coloured head is cut into one band per layer (option e, the banded pin, 5.3.1, MAP-209): the width stays 69 px, every band has a readable height, so the pin grows only in height, upward, from three layers; at most `maxBands` (default 4) layers get a band and the rest one grey "+N" band; the radius follows the tallest possible pin. Cross-layer clustering and marker size stay configurable and were built as comparison pages (5.3.1, 5.3.2, appendix 9.1).
5. **Attribution** is legally required; the smallest compliant form is a component option with a compliant default (MAP-910).
6. **The tool contract gains `{shape}`** (catalog contract change, not made here) (DSC-005).
7. **Live layers** are canvas layers fed by the client, chosen by measurement (MAP-500 ff., appendix 9.2).
8. **Legacy is out of scope.** The Databrowser is not replaced now; its maps and the old webcomponents are references to learn from, not regression gates.

Words used throughout. A **layer** is one thing the user can switch on and off: a distribution, a
dataset's merged preview, a GeoJSON set, a live feed. A **feature** is one record on a layer: a point,
a line or a polygon. A **kind** is what sets a layer's colour and letter. A **client** is the page or
element that embeds the component (discovery, the map element, analytics, a third party).
"Must", "should" and "later" are the priorities of the capability table and of every requirement.

## 1. Evidence base

Everything below was read in the repositories or run; paths are given so the claims can be checked.

| Source | Where | What it is |
|---|---|---|
| analytics-v2 | `~/git/opendatahub-analytics-v2` (`src/components/ui/map/Map.vue`, `src/utils/map-marker-utils.ts`, `src/utils/map-utils.ts`, `src/views/MapView.vue`, `src/components/ui/MarkerCard.vue`) | The reference "best map". MapLibre 5.5, one client GeoJSON source per station type. Run locally (copy in the scratchpad, Vite on port 5199; the app needs no login for the map) and screenshotted. |
| Databrowser, old map view | `~/git/opendatahub-databrowser/databrowser/src/domain/datasets/ui/mapView/**`, `src/components/map/**` | The view being replaced. Described by `bf0fafd1`; still in the tree. |
| Databrowser, interim webcomponent | `databrowser/src/webcomponents/opendatahub-map/` (README, `lib/*`, `components/*`), spec `~/git/opendatahub-catalog/docs/workpackages/tooling-integration/map-component.md` | `<opendatahub-map>` and `<opendatahub-databrowser-map>` on geo-api tiles, built at `dc7a86cb`. Already reproduces much of the old view. This spec supersedes it as the single target. |
| Old catalog experiment | `git -C ~/git/opendatahub-catalog show b08b9c3:frontend/src/components/map/{PreviewMap,FeatureDetail,LiveMap,markers,BaseMap}`, `.../presentation/{preview,realtime,tools}.ts`, `.../components/distribution/LivePanel.vue`, `frontend/e2e/maps.spec.ts`, ADR 0019 | HTML-marker map with details, tool links, member lists, GTFS shapes and live vehicles. |
| Design system today | `packages/ui/src/components/maps/{MapView,MapAreaFilter,MapLayerRail,GeometryEditor}`, `packages/ui/src/utils/maps/*` | `MapView` (pins on canvas, client and tile sources, keyboard proxy, "Places" list), `useMapInstance`, WKT parser, terra-draw drawing. |
| Consumers | `~/git/opendatahub-platform/apps/discovery/src/components/{map,dataset,search}`, `packages/widgets/src/map-view/*` | Discovery's dataset and distribution map tabs and area dialog; the console's `odh-map-view`. |
| Store and element precedents | `~/git/webcomp-digiway` (`wcs-manifest.json`, `stencil.config.ts`, `.github/workflows/main.yml`), `~/git/opendatahub-webcomponent-store/{backend,webcompstore-cli}/README.md` (hidden widgets), `~/git/opendatahub-platform/apps/search-element` | How a webcomponent is built and published to the store. |
| Catalog contracts | `~/git/opendatahub-catalog/contracts/catalog.openapi.yaml` (`Preview`, `Tool`), `backend/internal/geo/README.md` (what a tile carries), ADR 0019 (live), ADR 0033 (WKT shape) | The data the map reads. |

Screenshots (scratchpad, not in the repository): `/tmp/claude-1000/-home-mroggia-git-opendatahub-catalog/71ce4a93-bb30-4bef-a835-0fa2e09b4050/scratchpad/map-spec/`
(`av2-*.png` analytics-v2, `ds-*.png` the current design system). They are cited as `[av2-04]`, `[ds-06]` below.

### 1.1 What analytics-v2 does that makes it "the best map"

1. **One layer, one source, one identity.** Every station type is its own clustered GeoJSON source, coloured by the layer, with the layer's letter in the pin ("P" for parking, "W" for weather). Layers toggle in a sidebar with a colour dot; "All" is a checkbox. `Map.vue`, `views/MapView.vue`. `[av2-08]`
2. **Clusters are pins too.** A cluster is the layer's pin with the count printed on the pin's white patch. Click eases to `getClusterExpansionZoom`. Radius 60 px, `clusterMaxZoom` 14. `[av2-01]`
3. **Parent and children are co-located siblings, shown as a group.** Markers sharing an exact coordinate form an *overlap group*: below zoom 15 one preview pin; from zoom 15 a translucent disc (20 % opacity, layer colour) with the siblings as ring "satellites" around the centre pin (inner ring 39 px, outer 48 to 64 px, two rings above 18 members, satellites scaled 0.58 to 0.92), a dashed connector line from the centre to the hovered or selected satellite, the selected sibling promoted to the centre, an alarm badge on a satellite. The dominant station type (most members, ties by name) is the centre. `src/utils/map-marker-utils.ts` (`spreadOverlappingMarkers`), `Map.vue` (`OVERLAP_SATELLITE_MIN_ZOOM = 15`, layers `-overlap-group-area`, `-overlap-satellite`, `overlap-hover-connection-layer`). `[av2-04]`, `[av2-06]`
   - Note for the review: analytics-v2 does **not** use the stations' explicit parent (`pcode`); the relation is "same coordinate". The data does carry an explicit parent (see 1.4).
4. **A detail card per record.** Selecting a pin opens a card with Metadata and Measurements tabs (`MarkerCard.vue`). `[av2-06]`
5. **Filters that matter to operators.** Data provider (`sorigin`) filter per type, "Highlight alarms on dataset", "Hide inactive sensors" (`MapSettingsDropdown.vue`, `MapOriginFilterCard.vue`). `[av2-07]`
6. **Search over loaded markers** (by name) that selects and flies to a marker at zoom 15.1.
7. **State survives.** Layer selection and filters are saved to the URL and the session (`useQueryInit`).
8. **Performance work for tens of thousands of stations.** Feature building yields to the browser every 200 (up to 1200) features, with thresholds at 1500, 12000 and 30000 features; `setData` is coalesced per source per animation frame; existing sources are updated in place instead of rebuilt; icons are drawn once per state and registered lazily on `styleimagemissing`; a loader overlay follows MapLibre's `idle`.
9. **States are encoded in the marker:** normal, selected, alarm, inactive, and their combinations, drawn as icons (grey for inactive).

What it does not do (and the new component must): a caller-supplied details slot with actions, lines and polygons, live data, area drawing, i18n (English only), a keyboard path to the pins, a list alternative, light/dark theming, a webcomponent build.

What it does badly, seen in the screenshots: per-layer clusters with a 60 px radius are smaller than the 69x76 pin, so neighbouring pins and counts overlap; the count printed under the pin is hidden by the next pin `[av2-04]`, `[av2-09]`; the attribution is a long string that overlaps itself on narrow widths `[av2-09]`.

### 1.2 What the Databrowser's old map view can do (to learn from; it is not replaced now)

This is reference, not a regression list. In short: a dataset rail with fuzzy search (Fuse, threshold 0.3), expandable parents with children, checkbox, colour badge with the first letter, record count, spinner, error popover, empty-result message; header with "N records from M datasets selected" and the total, a language picker, close; on mobile the rail becomes a "Datasets" panel (the "Filter" button next to it is a disabled placeholder); pins with letter and count in the dataset colour, grey for other datasets, an active state; MapLibre clustering (radius 50, `clusterMaxZoom` 16); lines and polygons from WKT `GeoData` and GeoJSON shape references, hidden below a size-dependent zoom, thicker when selected, pointer cursor on hover; record detail that fetches the record and renders the Databrowser's view fields, with "Detail", "Edit" (signed in) and "Raw" buttons plus "Detail page of dataset" and "Table view"; cluster detail with a searchable virtual list of every member (each a link to the record) and "open this area in the table" (content API: `polygon=POLYGON((convex hull))`, timeseries API: `where=scoordinate.bbi.(bbox)`); view state in the URL (`mapCenter`, `mapZoom`, `datasetIds`, `activeRecord`) with the active record reopened after load; a dismissible note; zoom range 3 to 18; default centre 11.3551, 46.4997 at zoom 6; OpenFreeMap positron basemap; the attribution is a single link to the project site and **omits OpenStreetMap** (`components/map/utils.ts`, `consts.ts`). It downloads every record (`pagesize=1000000`, `mapView/store/utils.ts`), the reason the catalog's tiles replace it. The Databrowser keeps its maps and its interim `opendatahub-map` webcomponent as they are.

Other Databrowser maps (single point `SimpleMap`, GPX `GeoTrackMap`, the cell editors `GeoDataMap` and `EditableWktMap`) are out of scope; the WKT parser (`components/map/utils/wktParser.ts`, 266 lines) is one of the three shape implementations MAP-605 and 606 converge.

### 1.3 What the old catalog experiment did

HTML markers painted on `idle` from `queryRenderedFeatures` (reused by `kind:id:position`); round count badges sized by count; GTFS shapes and tracks as lines (round caps, width 2 to 4 px from zoom 10 to 16, opacity 0.8), polygons at 15 % fill; line and polygon clicks through a 5 px box; pointer cursor over shapes; a non-modal dialog for details that takes focus on its heading, closes on Esc and returns focus to the opener; "Open record in the API" (`data.href`) and **one "Open in <tool>" button per catalog tool whose `appliesTo` matches the distribution and that has a `recordUrlTemplate`**; the distribution link; clusters of 2 to 10 members listed with their titles, larger ones eased in by two zoom levels; a collapsible "List the N features in view" (max 100) as the keyboard and screen-reader route; "Zoom in to see the features" below `minzoom`; fit to the dataset bbox (max zoom 15); light and dark basemap. `LiveMap`/`LivePanel`: GTFS-RT JSON vehicle positions polled every 20 s (paused while the tab is hidden, feed at most 3 MB, ADR 0019), vehicle chips with label and bearing arrow, details with route, trip, status, stop, delay, "Updated N s ago", a "read now" button, an error banner with a fall back to the access URL, a protobuf feed keeps the access instructions only. The e2e spec (`frontend/e2e/maps.spec.ts`) checks: POI preview by geometry type and opening a feature with the heading focused and Esc closing it, cluster click zooms in, GTFS shapes drawn as lines, dataset preview with the distribution in the detail, GTFS-RT JSON vehicles live and keyboard-reachable, protobuf not rendered.

**The tool entity is why discovery's details must offer "open in tool" (a caller concern, section 5.11).** `Tool` (catalog contract) has `urlTemplate` (`{distributionId}`, `{datasetId}`, `{accessURL}`, `{accessPath}`), `recordUrlTemplate` (`{distributionId}`, `{datasetId}`, `{recordId}`), `areaUrlTemplate` (`{distributionId}`, `{datasetId}`, `{bbox}`), and `appliesTo` (`standards`, `natures`; empty list matches all, ADR 0016). The local catalog has one tool today: `databrowser`, `recordUrlTemplate = https://databrowser.opendatahub.com/catalog/distributions/{distributionId}/records/{recordId}`, `areaUrlTemplate = .../catalog/distributions/{distributionId}?bbox={bbox}`, applying to `opendatahub-content` and `opendatahub-timeseries`. `recordId` is the id in the feature data (`data.id`), never the numeric tile feature id (`backend/internal/geo/README.md`). The current discovery map has **lost these links** (a regression of the discovery caller, not of the map) (`apps/discovery/src/components/map/FeatureDetail.vue` shows rows and one "open the distribution" link only).

### 1.4 What the data offers (what the map must handle)

| Source | Shape | Notes |
|---|---|---|
| geo-api vector tiles, per distribution (`distribution.enhancement.preview`) | MVT, layer key = distribution id | Layers by format: content `points`, `tracks`, `areas`; timeseries and GBFS `stations`; GTFS `stops`, `shapes`; NeTEx `stop_places`, `stops`, `parkings`, `service_links`. Feature properties `id`, `title`, `title_it`, `title_de`, `kind`, `href` plus at most four format attributes. Server clustering of points only: `cluster`, `count`, `members` (2 to 10 points). Realtime distributions have no preview. |
| geo-api dataset tiles (`dataset.preview`) | multi-key endpoint | Features carry `key` (the distribution id); points of several distributions cluster together; a cluster's `key` is the sorted, comma-joined keys of its members. |
| GeoJSON from the catalog or other APIs | FeatureCollection in the browser | Client-side clustering; the tile and list code paths must behave identically. |
| Timeseries API stations | `scoordinate {x, y, srid}`, `sname`, `scode`, `stype`, `sorigin`, `sactive`, `pcode` | Thousands of stations; `pcode` is the explicit parent (tile attribute `parent`). |
| Content API records | `GpsInfo`, `Geo` (WKT `Geometry`), `Shortname` | Points, tracks, areas. |
| GTFS | `stops` (`parent_station`), `shapes` (lines; `route_color`, `route_text_color` hex without `#`, `route_short_name`) | Lines are the point of the layer. |
| NeTEx | stop places, stops, parkings, service links (lines, `from_point_ref`, `to_point_ref`) | |
| Live: GTFS-RT JSON, SIRI VM | polled in the browser, never tiled, never stored (ADR 0009, 0019) | `https://gtfs.api.opendatahub.com/v1/realtime/sta-time-tables/vehicle-positions` (about 160 KB, CORS `*`); SIRI VM is XML (`https://siri.api.opendatahub.com/v1/rest/vm?datasetId=SAD-trains`). |
| Several layers at once | any mix | The console widget caps at 10 layers. |

Explicit parent/children in the data (verified against `https://mobility.api.opendatahub.com/v2/flat/ParkingStation`): `607440_0` and `607440_1` ("Parcheggio Stazione Bressanone 01-Priel", "02-Rosslauf") have `pcode` `607440` at the same coordinate 11.6505, 46.7137; `105` ("P05 - Laurin", Bolzano, 11.3573, 46.4982) has `pcode` `105_facility`. In the catalog, `parking-stations` has two distributions (`parking-stations.facilities-inventory`, `parking-stations.inventory`) and its tile attribute `parent`. GTFS stops carry `parent_station`. analytics-v2's own example: the facility "Parcheggio Demo" with its sensors `[av2-06]`.

### 1.5 Current design system and its reported problems

`MapView` already has the right bones: canvas pins in the Databrowser pin shape (69x76, `utils/maps/pinImage.ts`) with tokens (`--color-map-pin`, `--color-map-kind-1..8`, `--color-map-pin-dimmed`), `points`, `features` (points, lines, polygons) and `tiles` inputs, client clustering above `clusterAbove`, server clustering parameters (`clusterradius`, `clustermaxzoom`), an off-canvas keyboard proxy (`role="listbox"` with `aria-activedescendant`), a detail slot, a legend, a bottom sheet below 560 px, `reduced-motion`, compact attribution, a WKT parser and a terra-draw `MapAreaFilter` with W/S/E/N fields. Reported problems, with what the code shows:

| Problem (user report) | Finding |
|---|---|
| "Places (N)" lists server clusters named "places" | The toolbar button reads `{labels.list} ({placesCount})` (`MapView.vue`); the list in `[ds-06]` is made of `SceneItem`s of type `cluster` ("Sensors 21", "Charging station 37") and the cluster label template is `'{count} places'`. A cluster has no identity; a list of clusters is not a list of places. Line features enter the list at the centre of their bbox (`tileItem` in `scene.ts`), one per tile they cross. |
| Cluster numbers overlap | Default tile radius is the pin diagonal (103 px) but "the older geo-api tile endpoint ignores the radius" (`MapView.vue` prop docs); `[ds-04]` shows clusters and their counts stacked on each other. Counts are drawn under the pin, so any neighbour hides them (same flaw as analytics-v2). Clusters of different sources never cluster together (client: `CLUSTER_MAX_ZOOM = 14`; tiles: per source). |
| Clustering on lines (GTFS/NeTEx routes) is confusing | Not reproduced from the code: geo-api clusters only points (`geom_type = point`) and `scene.ts` keeps lines in a separate shapes source. Candidate causes to check in the prototype (TS-02): the stops of the same distribution clustering next to the shapes, a line segment per tile appearing as many "places", route lines reduced to a bbox-centre pin in the list, `count` set on a track by an older server. The requirement is stated independent of the cause (MAP-201). |
| Dashboard map widget ignores the design-system marker | `packages/widgets/src/map-view/index.ts` draws `circle` layers (radius 6, white stroke), has no clustering, no click, no detail, no list, no legend, a vanilla-DOM rail. It is a separate 2.0 MB module (505 KB gzipped; `dist/odh-map-view.js`) with MapLibre and its worker inlined. It shares no code with `MapView`. |
| Attribution | `useMapInstance` uses `attributionControl: { compact: true }`: the style's sources (OpenFreeMap, OpenMapTiles, OpenStreetMap) are shown, collapsed behind an info button on narrow maps and expanded on wide ones. The Databrowser omitted OpenStreetMap. See MAP-910. |
| Area filter: manual coordinate input clunky | `MapAreaFilter` offers four fields (W, S, E, N), a rectangle only, in a `<details>`. A polygon cannot be entered without a pointer except in `GeometryEditor` (WKT text). Three separate shape implementations exist (MAP-620). |

## 2. Goals and non-goals

### 2.1 Goals

- **G1.** One map component for the Open Data Hub frontends and, through the map element, for third parties, with one look: the design system's marker, one clustering behaviour, one details container. No second renderer to maintain.
- **G2.** Learn from analytics-v2's marker handling, the old catalog's details and live vehicles, and the Databrowser's map view (section 4 is reference, not a regression list). Where those did something well and generic, the component does it; where it was product-specific, a client does it.
- **G3.** Format-agnostic: one feature model for points, lines and polygons whatever the source (vector tiles, GeoJSON, stations, records, GTFS, NeTEx, live feeds).
- **G4.** A generic API: layers in, selection events out, a client-provided details renderer or slot and actions, grouping in, hooks for search and styling. What the details show, which actions they offer and what a group means is the client's (5.4, 5.3).
- **G5.** Fully usable without a pointer and without sight; the canvas is never the only route.
- **G6.** Two forms from one core: a Vue component in the design system, and the map element (a Vue `defineCustomElement` client of that component) for the store.

### 2.2 Non-goals

- Basemap hosting, geocoding or address search, routing, measuring tools, 3D, printing.
- Search of any kind inside the component (2.3).
- Fetching data or deciding what to fetch: no HTTP client for the catalog, tools, records, feeds or tiles beyond MapLibre's own tile requests.
- Editing geometry of records (the Databrowser's cell editors; they may reuse the shared shape module).
- Time-series values or charts in the map (a client adds them in the details slot).
- Product meaning: parent/child semantics, status colours, route colours, labels of kinds.
- Tiling or proxying realtime data (CLAUDE.md rules 6, 8; ADR 0009, 0019); GTFS-RT trip updates and alerts as layers; GTFS-RT protobuf and SIRI ET/SX.
- Replacing the Databrowser's maps or the old webcomponents (`opendatahub-map`, `opendatahub-databrowser-map`): they stay as they are for now.

### 2.3 What is in the component and what is a client's

| Concern | In the component | In the client | Hook |
|---|---|---|---|
| Layers, sources, rendering, selection, focus, keyboard route, details container, list of features in view, rail, legend, area drawing and manual input, attribution, i18n of its own strings, tokens | yes | | |
| Which layers exist, their `kind`, colours, letters, titles, `meta` | | yes | `layers` prop |
| What to fetch, when, with which credentials; polling; tile URL parameters; tool lists | | yes | `layers[].source`, `transformRequest`, `features` |
| Search (of features, datasets, places): UI, ranking, data | | yes | `list-header` slot, `featuresInView()`, `select()`, `flyTo()`, `highlight(ids)`, `setFeatures()` |
| Details content, labels, formatting, actions, links | | yes | `detail`, `cluster`, `group` slots; `detailRenderer` |
| Meaning of parent and child | | yes | `parentId` on features, or `grouping(features) => groups` |
| Per-feature look beyond the layer's (status, route colour, dimming, inactive) | | yes | `featureStyle(feature) => { color?, state?, label? }` |
| Initial view | | yes | `center`/`zoom`, `bounds`, or fit to loaded data |
| Where the state lives (URL, store) | | yes | `state` events, `center`, `zoom`, `selected`, `layers` props |
| Cluster strategy and marker size | defaults and options | picks | `clustering`, `marker` props |
| Attribution | mandatory, option for form | may choose the form | `attribution` prop (MAP-910) |

## 3. Users and contexts

| # | Context | Where | What the user does | Distinctive needs |
|---|---|---|---|---|
| C1 | Discovery dataset map | `apps/discovery` dataset page, `DatasetMap.vue` | See all distributions of a dataset, toggle them in a rail, open a feature | Rail with distribution colours and letters; dataset-merged tiles as fallback; "open in tool"; bbox fit |
| C2 | Discovery distribution map | distribution page, `PreviewMap.vue` | See one distribution; live tab for realtime ones | One layer, no rail; live layer (ADR 0019) |
| C3 | Map element (the console's map widget, store) | `apps/map-element`, loaded by the console and third parties | Pick datasets in a rail, pan, open a feature; configured by an options schema; embedded in dashboards (small tiles, 4x4 cells and up) | A client of the component with its own search and details; shadow DOM, SRI single file, `worker-src blob:`, console tokens, `lang`, events `odh-widget-*`, up to 10 layers |
| C4 | Databrowser map (later, not now) | not replaced in this work | Would be a client like the others | Nothing is built for it; its maps stay |
| C5 | Area filter for search | discovery search, `AreaFilterDialog.vue`; Databrowser | Draw or type a shape, get WKT for `GET /v1/datasets?shape=` (ADR 0033) | Rectangle, polygon, manual input, validation and simplification identical to the API's limits |
| C6 | Third-party page | any site | Drop `<script>` and the map element with `catalog-url` and `dataset`, or use the component in its own client | Anonymous CORS, no framework, strict CSP, small |
| C7 | Operators (analytics-style) | analytics and future operational maps | Many stations, states (inactive, alarm), parent/children groups | Marker states, 30k+ points, auto refresh |

## 4. Capability inventory

Legend: **yes** = present and adequate; **part** = present with a defect or limit (noted); **no** = absent; "n/a" = not applicable. "Databrowser" is the old view `mapView/**` (the interim webcomponent keeps the rows marked †). **The table is reference**: it records what each source does so the component can learn from it. The last column says what the new component, or its clients, provide: **must**, **should**, **later**, or "client" where the behaviour belongs to the embedding page.

| # | Capability | Databrowser | analytics-v2 | Old catalog | Current design system | Required |
|---|---|---|---|---|---|---|
| 1 | Pin in the dataset colour with letter and count | yes (SVG marker) | yes (canvas icons) | part (SVG pin, no letter) | yes (canvas pin, kind token or hash) | must |
| 2 | Pins on the canvas (not DOM) for performance | no (HTML markers) | yes | no (HTML markers) | yes | must |
| 3 | Colour per layer from tokens, same colour for same layer everywhere | part (hash) | part (config) | no (one brand colour) | yes (`kinds`, `map-kind-1..8`) | must |
| 4 | Grey-out of other layers when one is active | yes | no | no | yes (`activeKind`) | must |
| 5 | Client-side point clustering | yes (radius 50, max 16) | yes (radius 60, max 14) | n/a | yes (radius 103, max 14) | must |
| 6 | Server (tile) clustering consumed | no (downloads all) † yes | no | yes | yes | must |
| 7 | Counts never overlapping | part | no | n/a (badges) | no | must |
| 8 | Cluster click expands (zoom to expansion level) | yes | yes | part (zoom +2) | yes | must |
| 9 | Cluster member list (small clusters) | yes (all members, searchable, virtualised) | no | part (<= 10) | yes (<= 10 from tiles; paged from client clusters) | must |
| 10 | Lines and polygons with selection highlight | yes (WKT, GeoJSON) | no | yes | yes | must |
| 11 | Lines never clustered, never shown as pins | n/a | n/a | yes | part (see 1.5) | must |
| 12 | Line style from data (`route_color`) | no | no | no | no | should |
| 13 | Size-dependent shape visibility | yes (minZoom from bbox) | no | no (tiles simplify) | no (tiles simplify) | later |
| 14 | Parent/children: a group rendered as a centre with satellites | no | yes (by co-location) | no | no | must (contract and rendering; what groups is the client's, MAP-210) |
| 15 | Parent/children from an explicit parent attribute (`parent`, `parent_station`, `pcode`) | no | no | no | no | client policy; helper `groupByProperty` (should) |
| 16 | Marker states: selected, inactive, alarm, stale | partial (active) | yes | selected | part (selected, dimmed) | should (selected, dimmed, inactive); alarm later |
| 17 | Details container: selection, focus, close, slot; default title, kind, attribute rows | yes (fetches record, view fields) | yes (metadata, measurements tabs) | yes | yes (slot; discovery lists tile attributes) | must (container, default rows; content is the caller's) |
| 18 | Title in the content language | no | no | yes (`title_it/de`) | no | must (source adapter) |
| 19 | "Open record in tool" from the catalog's tool entity (`recordUrlTemplate`) | part (hard-wired to itself) | no | yes | **no** (lost in discovery) | must in discovery usage (DSC-003); the map offers the slot and `meta` |
| 20 | "Open area in tool" from a cluster (`areaUrlTemplate`, bbox) | yes (polygon hull / bbox) | no | no | no | must in discovery usage (DSC-005); the map supplies `bbox` |
| 21 | Links: record in the API (`href`), dataset page, distribution page | yes (raw, dataset detail) | no | yes | part (distribution link only) | must in discovery usage (DSC-004) |
| 22 | Edit link when signed in | yes | no | no | no | caller action (MAP-305, DSC-009) |
| 23 | Detail rendering from a record fetch (Databrowser view config) | yes | n/a | no | no | caller (slot, DSC-009) |
| 24 | Detail is a non-modal dialog, focus to heading, Esc returns focus | no | no | yes | yes | must |
| 25 | Layer rail: checkbox, colour, letter, count, spinner, error | yes | yes (sidebar, dot) | no | part (`MapLayerRail`: no count/spinner/error) | must |
| 26 | Rail search | yes (Fuse) | yes (marker search) | no | no | client (`header` slot and hooks, MAP-402) |
| 27 | Parents with expandable children in the rail | yes | no | no | no | must (generic `children`, MAP-401) |
| 28 | Legend | rail badges | sidebar dots | no | yes (`kinds` legend) | must |
| 29 | List of features in view as keyboard/screen-reader route | no | no | yes ("List N features in view") | yes ("Places (N)") but lists clusters | must (fixed, MAP-420) |
| 30 | Search among loaded features | no | yes | no | yes (loaded features; not tiles) | client (hooks, MAP-402) |
| 31 | Keyboard navigation of pins | no | no | yes (button markers) | yes (listbox proxy) | must |
| 32 | Live vehicle layer (GTFS-RT JSON, SIRI VM) | no | no | yes (GTFS-RT JSON; "Updated N s ago") | no | must (rendering of client-fed positions, MAP-500 ff.); feeds and polling are the client's |
| 33 | Draw area (rectangle, polygon) | no | no | yes (`ShapeDraw`) | yes (`MapAreaFilter`, terra-draw) | must |
| 34 | Manual coordinate input (W/S/E/N and WKT) | no | no | no | part (W/S/E/N only) | must |
| 35 | WKT parse, validate, simplify to the API's limits (ADR 0033) | part (own parser) | no | no | part (own parser, no limits, no MULTIPOLYGON) | must (one shared module) |
| 36 | Fit to bbox, max zoom 15 | no | no | yes | yes (`fitToData`; discovery fits) | must (no default centre, MAP-700) |
| 37 | "Zoom in to see features" below `minzoom` | no | no | yes | yes (discovery note) | must |
| 38 | View state out (centre, zoom, selection) and in (restore record) | yes (URL query) | yes (URL, session) | no | part (`selected`, `boundschange`) | must (events/props; the component never writes the URL) |
| 39 | Language (en, it, de) for UI | yes (picker) | no | no | yes (`labels`, `controlLabels`) | must |
| 40 | Light and dark | no | no | yes | part (pin tokens yes, basemap style switch no) | must |
| 41 | Mobile: rail as drawer, detail as bottom sheet | yes | no | yes | yes (< 560 px sheet; rail stacks) | must |
| 42 | Attribution complete and compact | no (omits OSM) | part (long) | yes | yes (compact control) | must |
| 43 | Performance at 30k+ points on the client | no (1M record download) | yes (chunking) | no | part (untested above 5k, story) | must |
| 44 | Webcomponent form | yes † (two elements) | no | no | part (`odh-map-view`, separate code) | must (one element as a client of the component, MAP-1401) |
| 45 | Works without WebGL (list stays usable) | no | no | no | yes (`loadError`, list) | should |
| 46 | Dismissible note about missing coordinates | yes | no | no | no | later |
| 47 | Cluster area to table by hull polygon (content) | yes | no | no | no | later (caller action; needs the `{shape}` contract change, DSC-005) |

## 5. Functional requirements

Numbering: MAP-0xx data and layers, 1xx rendering, 2xx clustering and relations, 3xx selection and
details, 4xx rail, legend, list and search, 5xx live layers, 6xx area, 7xx view, 8xx states, 9xx
attribution, language, theming, and 5.11 the catalog-specific "discovery usage" (DSC-). Each is **must**, **should** or **later**. "Details" is the container the map opens for a selected feature or cluster; its content is the caller's (5.4).

### 5.1 Layers and sources

- **MAP-001 (must).** The component draws any number of layers. A layer has: `id`, `title`, a `kind` (colour and letter), optionally `description`, `recordCount`, `children` (sub-layers, for a rail that groups, MAP-401), an opaque client `meta` (MAP-308), and exactly one data source: *tiles* (a vector-tile URL template with `layers`, `minzoom`, `maxzoom`, optional `bounds`), *features* (GeoJSON features held by the client, replaceable) or *live* (features the client pushes, 5.5). The component never fetches a layer's data itself except for the map tiles MapLibre requests.
- **MAP-002 (must).** One internal feature model for every source: `{ layerId, id, title, titleLang?, kind?, properties, geometry (Point | LineString | Polygon and Multi*), parentId? }`, no catalog vocabulary. `id` is the source's record id; `properties` are the source's scalars untouched. For tiles, a client-supplied `idProperty`/`titleProperty` (defaults `id`, `title`) says where they are, and `recordIdProperty`, when the tile feature's id is not the record's, names the property of the record's `data` that holds it; features sharing it are the parts of one record.
- **MAP-003 (must).** Tile sources are described, not interpreted: the component reads `cluster`, `count`, `members` and `geom_type` as the documented tile contract (geo-api's, `backend/internal/geo/README.md`) through a mapping option (`tileProperties`) so another server can map its names. Building the tile URL (extra parameters such as `jsonselector`, `enableclustering`, `clusterradius`, a dataset's multi-key endpoint) is the client's, with one convenience: the component appends `clusterradius` and `clustermaxzoom` from its `clustering` option when the URL does not carry them and the source declares `serverClustering: true`. Parsing `data` and each member's `data` as JSON is tolerant: a missing or malformed field never breaks a layer.
- **MAP-004 (must).** Titles: the client supplies `title` (or `titleProperty` with `titleLangProperty` for `title_it`, `title_de`) already in the content language; the component displays it wherever it needs a name (list, chip beside a pin, keyboard route, announcements) and sets `lang` on the element when `titleLang` differs from the UI language.
- **MAP-005 (must).** GeoJSON layers: points, lines and polygons, optional `id` property or `promoteId`; clustering as in 5.3; replacing the `features` array updates the source in place.
- **MAP-006 (should).** Adapters from specific APIs (timeseries stations `scoordinate.x/y` and `pcode`, content records `GpsInfo`/`Geo`, the catalog's `Preview`, GTFS-RT JSON, SIRI VM) are **outside** the component, in a client-side helper package (the platform's `@opendatahub/catalog-ui` or a new `@opendatahub/map-adapters`), pure functions with their own tests, so any client uses them with its own fetch. **The contract of the distribution-to-layers helper** (platform work, the next wave; the component needs nothing from it beyond `MapLayerSpec`) is in MAP-006a.
- **MAP-006a (must for the helper, not for the component).** `distributionLayers(distributions, { tools?, lang, previewUrl? }) => { layers: MapLayerSpec[], live: LiveFeed[] }`, pure, with unit tests on recorded samples:
  - **Static.** A distribution with `enhancement.preview` becomes one `tiles` layer: `source = { type: 'tiles', url: preview.tiles (the page adds the parameters it wants: `operationmode`, `jsonselector`), layers: preview.layers, minzoom, maxzoom, bounds: preview bbox, serverClustering: true }`, `id` = the distribution id, `title` in the content language, `kind` = the distribution id, `meta = { distributionId, datasetId, standard, nature }`. A dataset's merged preview (`dataset.preview`, keys = distribution ids) is **one** `tiles` layer whose `children` are the distributions (`id` = distribution id, the key geo-api sends), so one source draws several distributions and the component bands their clusters from `counts` (MAP-207).
  - **Live.** A distribution that ADR 0019 qualifies (`nature = realtime`, `standard.name` `gtfs-rt` with a JSON feed, or `siri` with a vehicle-monitoring `accessURL`) becomes a `live` layer with the same `id` scheme (`<distribution id>`), an empty `features` array and a `LiveFeed = { layerId, url, kind: 'gtfs-rt-json' | 'siri-vm-xml', intervalMs: 20000 }`; the page owns the timer. `poll(feed, { fetch, now })` returns `MapFeatureInput[]`. A feed that is not JSON GTFS-RT or XML SIRI VM (protobuf, SIRI ET or SX) gives no live layer and no error.
  - **GTFS-RT VehiclePosition JSON** (`https://gtfs.api.opendatahub.com/v1/realtime/<dataset>/vehicle-positions`): one feature per `entity[]` that has `vehicle.position.latitude` and `longitude` (finite, within range); `id` = `vehicle.vehicle.id` (else `entity.id`); `title` = `vehicle.vehicle.label` (else the id); `geometry` Point `[longitude, latitude]`; `properties` = `{ id, route_id, trip_id, bearing, speed, current_status, stop_id, timestamp, delay? }` as the feed has them (scalars only); the `featureStyle` the helper also returns sets `bearing` from `position.bearing` and `label` from the route's short name when the static distribution is loaded, and `state: 'stale'` when `timestamp` is older than the page's threshold (default 5 minutes).
  - **SIRI VM XML** (`https://siri.api.opendatahub.com/v1/rest/vm?datasetId=…`): parsed with `DOMParser` as `text/xml` (never `innerHTML`), one feature per `VehicleActivity`; `id` = `MonitoredVehicleJourney/VehicleRef` (else `FramedVehicleJourneyRef/DatedVehicleJourneyRef`); `title` = `PublishedLineName` or `LineRef`; Point `[VehicleLocation/Longitude, VehicleLocation/Latitude]`; `properties` = `{ id, line_ref, direction_ref, bearing, recorded_at }`.
  - **Polling rules (ADR 0019).** Every 20 s (two reads in 41 s), none while the tab is hidden, one immediate read on return, backoff on failure (20, 40, 80 s, at most 5 minutes), a response over 3 MB or a non-2xx gives the error state with the access URL and keeps the last positions, credentials omitted. Each poll replaces the layer's `features` once (`layers` reassigned, or the component's `setFeatures`), which is all the component needs.
  - **Several sources on one map.** The helper returns the static and the live layer of the same dataset side by side (`sta-public-transport.gtfs-static` and `sta-public-transport.gtfs-rt-vehicle-positions-json`), so a page shows GTFS and GTFS-RT at once (MAP-509). Layer ids are distribution ids, so selection ids are `<distribution id>:<record id>`.
- **MAP-007 (must).** Layer changes (add, remove, reorder, recolour, replace features) update in place: no flash of the whole map, selection kept when the selected feature's layer stays.
- **MAP-008 (must).** Z-order: polygons below lines below points; clusters above pins; selected above all; live layers above static ones; between layers, later layers on top, the active layer's features above grey ones.

### 5.2 Styling per kind

- **MAP-100 (must).** Points are the design system's marker (default the pin: outline, white body, coloured disc, letter, count), drawn once per colour, letter, state and size to a canvas and registered through MapLibre's image store; never HTML markers for static layers (the one selected or hovered feature may have a DOM chip). The map element uses the same drawing (the console widget's `circle` layers go away).
- **MAP-101 (must).** Colour: the page's `kinds` choice (token name `map-kind-1..8` or CSS colour), else the Databrowser's hash `hsl(hash(id), 100%, 75%)` so a layer id keeps its colour across clients when none chooses one (clients normally pass `kinds`). Colour is never the only cue: the letter (first letter of the layer's title in the content language, or `initial`) is always drawn; lines and polygons carry the layer colour **and** appear in the legend with a line/area glyph.
- **MAP-102 (must).** Contrast: pin disc against white at least 3:1 (non-text contrast), letter against disc at least 4.5:1 (the design tokens are chosen for it; hash colours must be checked or darkened). Lines at least 3:1 against both light and dark basemaps (the old default hash tone `hsl(h, 70%, 40%)`, `utils/maps/kinds.ts`); a 1.5 px white casing under lines on the dark basemap.
- **MAP-103 (must).** Lines: round caps and joins, width 2 px at zoom 10 growing to 4 px at zoom 16, opacity 0.8 (Databrowser and old catalog parity); selected: width 5 to 8 px, opacity 1; hover: pointer cursor and a 1 px wider line. Hit area 5 px (old catalog).
- **MAP-104 (must).** Polygons: fill opacity 0.02 to 0.15 (the Databrowser used 0.02, the catalog 0.15; the prototype decides by contrast with the basemap), 2 px outline in the layer colour, selected: fill 0.6, outline 5 px.
- **MAP-105 (should).** Per-feature look is a hook, not a rule: `featureStyle(feature) => { color?, state?, label?, bearing? }`. A client may colour GTFS lines from `route_color`; the component draws the colour if it passes 3:1 against the basemap, else it keeps the layer colour and uses the supplied one as casing; `label` is drawn along lines from zoom 13 (text halo, collision-resolved).
- **MAP-106 (must).** Selected feature: pin gets the "active" look (stroke, saturation) and moves above others; a line or polygon is highlighted (MAP-103/104); a chip with the feature's title appears beside a selected or hovered pin (design system parity).
- **MAP-107 (should).** Marker states, set by the client through `featureStyle` (or the feature's `state`): `dimmed` (greyed, `--color-map-pin-dimmed`), `inactive` (grey disc with strike glyph, as analytics-v2), `stale` (MAP-505); the component knows no domain rule for any of them. `alarm` (badge) is later.
- **MAP-108 (must).** Feature order is deterministic so the same data gives the same picture (important for screenshot tests).
- **MAP-109 (must).** **Marker shape and size are props:** `marker = { shape: 'pin' | 'compact' | 'dot', size? }`; the drawing code takes the size (today's `pinImage.ts` has fixed constants). **The default is `pin`, today's marker and size (69 x 76 px), unchanged (decision of the review).** `compact` (about 40 x 44 px, count in the disc for clusters) and `dot` (a 16 px dot with count bubbles of 28, 36 and 46 px) stay selectable; `size` scales a shape. The shapes share the layer colour, the letter (where there is room), the states (MAP-107) and the contrast rules (MAP-102); `dot` must add a non-colour cue to meet MAP-1002. The banded pin of MAP-209 is a variant of `pin` for clusters of several layers and never changes the pin's width.

### 5.3 Clustering and groups

- **MAP-200 (must).** **Only points cluster.** Lines and polygons are never clustered, never reduced to a pin, never counted in a cluster, never labelled "N places".
- **MAP-201 (must).** A layer with points and lines (GTFS `stops` and `shapes`; NeTEx `stop_places`/`stops` and `service_links`; content `points`, `tracks`, `areas`) clusters its points as one set and draws its lines and polygons separately, at every zoom. A cluster's count includes points only; a `count` or `cluster` flag on a track is ignored.
- **MAP-202 (must).** **Clustering and marker size are configurable.** `clustering = { strategy, radius, radiusMargin, maxZoom, maxBands, bandHeight }` and `marker = { shape, size }` (MAP-109). The `badge` option (`chips`, `ring`) of the first draft was dropped: options c and d stay lab comparisons and the banded pin is the one badge. `radius` defaults to the value that keeps two markers from overlapping: **103 px for one layer** (today's pin, its diagonal, as today); and, **as soon as two or more layers are on, derived from the tallest pin that can occur** (MAP-209): the diagonal of 69 x (that height), times a margin of 1.3 (`clustering.radiusMargin`) because a cluster sits at the weighted mean of its points, so two clusters can end up closer than the radius (measured, appendix 9.5: at the bare diagonal pins overlapped in every layer count; with the margin there is no overlap from four layers on and one small pair in 35 views at two and three layers). With `maxBands` 4: 133 px for two layers, 139 for three, 152 for four, **166 px for five or more** (the height stops growing at four bands and "+N"). A larger radius spaces the single-layer pins of the same set more widely too; it is the price of pins that do not overlap, and a client may override the radius or the margin. The radius follows the number of layers switched on, not the clusters on screen, so it does not change while panning; the client may override it. It is applied to client clustering and sent to servers that declare `serverClustering`. `maxZoom` defaults to 16 for tiles (geo-api's grid stops there) and 14 for client data.
- **MAP-203 (must).** **Counts never overlap.** The number is part of the marker (inside the disc, bubble or chip), never loose text under it, abbreviated above 9,999 (`1.2k`, `12k`, `1.4M`) with the full number in the accessible name. No two cluster markers overlap at any zoom: guaranteed by the radius within one clustering set and by the strategy across layers (MAP-204).
- **MAP-204 (must).** **Cross-layer strategy** `clustering.strategy`:
  - `per-layer`: each layer clusters on its own; markers of different layers may overlap (option a). Allowed for a single layer and for tile layers whose server clusters per layer.
  - `per-layer-hide`: as above, colliding markers are hidden, the later layer wins (option b). **Not recommended** (it hid the largest cluster in the lab; 5.3.1).
  - `merged`: all points of all visible layers cluster together; the marker is the banded pin, the per-layer breakdown (option e; chips and ring, options d and c, are not built); with the `pin` badge, `clustering.maxBands` (default 4) is the number of layers that get a band. **`merged` with the `pin` badge (the banded pin, option e, MAP-209) is the default when more than one layer is on**, and `per-layer` with today's pin when exactly one is (radius 103 px, nothing changes).
  A client may change the strategy at any time; the choice never changes a layer's colour or letter.
- **MAP-205 (must).** Cluster interaction: click or Enter expands to the zoom where it splits (`getClusterExpansionZoom` for client clusters; current zoom + 2, capped at `maxZoom`, for tile clusters), eased unless reduced motion (MAP-704). When it cannot split (identical coordinates, or `maxZoom` reached) the cluster details open instead (MAP-310).
- **MAP-206 (must).** A single-layer cluster, and every single feature, renders exactly as today (the layer's pin with letter, colour and count), also inside a `merged` set; a merged cluster shows each layer's share by letter and colour (bands, chips) or by colour (ring); a server cluster that spans layers without per-layer counts is drawn as the banded pin's outline with the total only (MAP-207).
- **MAP-207 (should, geo-api change).** For `merged` clusters over server tiles the bands of MAP-209 need per-layer counts, which geo-api's dataset endpoint does not send today (a cluster's `key` is the sorted, comma-joined keys of its members, with no counts). The tile contract gains an optional `counts` property (`{"<key>": n}` JSON) on clusters; the component uses it when present. **Until geo-api sends it, a server cluster that spans layers is drawn as today's 69 x 76 pin in the neutral colour with the total count** (no bands, no letter), so the size and the clustering radius do not change when the counts arrive. Recorded as a dependency in the ADR.
- **MAP-209 (must).** **Option e, the banded pin.** Where a cluster holds more than one layer, the coloured head of today's pin (the disc where the letter sits) is cut into **one horizontal band per layer**, clipped to the head's rounded shape, filling it edge to edge with no floating pills; each band carries the layer's letter and its count ("A 207") in the ink colour on the layer's colour, and a 0.8 px white hairline separates bands. **The total count stays in the white part below, exactly where today's count sits.** The pin's width is never scaled (69 px). **Every band has the readable height of 13 px or more, with 10 px bold text** (a band of 13 gives 10 px text with about 3 px above and below), and the pin grows in height only as far as that needs: **two layers fit today's head** (two bands of 16.75 px, text 11 px bold), so the pin stays 69 x 76; **three layers: 81.5 px; four layers: 94.5 px; five or more layers: 107.5 px** (four layer bands and one grey "+N" band). The growth inserts a straight section into the head at its widest line; the head's top and the lower body are today's shapes, unchanged. **At most `maxBands` layers get a band (default 4, a prop, `clustering.maxBands`); the other layers are summed into one neutral grey band reading "+N", N being the number of further layers** (the full breakdown is in the pin's accessible name and in the cluster details); the height at the limit is `maxBands + 1` bands, which is what the radius follows (MAP-202). A client that sets `maxBands` 6 gets pins up to 134.5 px tall and a radius derived from that. The tip anchor is today's (the image's bottom edge lies 8 px under the coordinate), so a taller pin grows upward. Bands run **the "+N" band on top, then the smallest count, up to the largest at the bottom**, because the head is narrowest at the top and the longest text belongs in the widest band. Measured legibility and overlap: appendix 9.5.
- **MAP-208 (should).** A single click on a cluster zooms (the default); the details ("Show the N places", MAP-310) are the keyboard-reachable secondary action, so mouse and keyboard users have the same two options.
- **MAP-210 (must).** **Groups: the component renders what the client defines.** The contract accepts grouping in two equivalent forms: (a) a `parentId` on a feature naming another feature's `id`; (b) a function `grouping(features) => Group[]` with `Group = { id, parent?: featureId, children: featureId[] }` (or `groups` as data). Without either, nothing is grouped. The component has no opinion on what makes a group (co-location, `pcode`, `parent_station`, a business rule).
- **MAP-211 (must).** **Rendering a group**, with these options (`grouping.render`): below `expandZoom` (default 15) the group is one marker showing the group's size and the centre's colour; from `expandZoom` it opens: the centre feature (`parent` when present, else the first child in the client's order) stays in place and the other members sit on a ring of satellites around it (inner radius 39 px, outer 48 to 64 px, two rings above 18 members, satellite scale 0.58 to 0.92; the geometry analytics-v2 uses, as defaults of `ringLayout`), over a translucent disc in the centre's colour (opacity 0.2) marking the group's extent. Satellites are real features: focusable, selectable, listed. Hover or selection of a satellite draws a dashed connector (2 px, dash 2 2, opacity 0.85) from the centre to it; selecting a satellite may promote it to the centre (`promoteOnSelect`, default true); the group's members are in the group details (MAP-312). Layout is computed in screen space so it stays compact at every zoom. *Built:* the closed group is a point weighted by its size (`w`) with the centre's colour in the clustered source, so it clusters with its neighbours and the clusters count the places of its groups (the members are never separate points); from `groupOptions.expandZoom` the centre keeps its place and the satellites sit on rings round the **head** of the centre's pin (`ringLayout`: satellites 0.92 to 0.58 of the pin, a second ring when the first is full), over a disc at 0.2 opacity; the first ring is about 66 px from the centre's head where analytics-v2's smaller markers use 39, because the heads of 69 px pins are 49 px wide and would overlap at 39, and the dashed connector between two heads needs a gap to be seen. Hover or selection draws the dashed connector; `promoteOnSelect` (default true) makes the chosen satellite the centre. Satellites are real features (keyboard route, list, selection). Connectors for groups whose members are apart (MAP-212) are not built.
- **MAP-212 (should).** Groups whose members are not co-located (a station and platforms 30 m apart) draw the members at their true positions joined by thin connectors from the parent from zoom 16 (`render: 'connectors'`); a group whose parent is on another layer (stations and facilities) draws connectors across layers; selecting a parent highlights its children and vice versa.
- **MAP-213 (should).** The package ships helpers a client may use, none applied by default: `groupByCoordinate(features, { epsilon })` (analytics-v2's co-location rule, `spreadOverlappingMarkers`), `groupByProperty(features, 'parent')` (explicit relations such as the tile attribute `parent` or `parent_station`). Which one a client uses is its decision.
- **MAP-214 (later).** Cluster and group markers showing state (alarm, inactive share), as analytics-v2's pin variants, via `featureStyle`.

#### 5.3.1 Cross-layer clustering: the options, built and compared

Page: **Storybook, `Prototypes/Map lab`** in `packages/ui` (`src/components/maps/MapLab/`; run `npm run dev -w packages/ui`, then `iframe.html?id=prototypes-map-lab--cross-layer-clustering` and `--cross-layer-clustering-towns`). The same 1,750 seeded places in three layers (accommodation A, parking P, bike sharing B) over South Tyrol, five maps that move together (a to e). Option e also has `grown-pin-versus-today`, `grown-pin-versus-today-towns`, `grown-pin-five-layers`, `grown-pin-two-to-five-layers`, `grown-pin-six-to-eight-layers`, `grown-pin-radius-sweep` (the margin) and `grown-pin-closeup` (the pin at 1x and enlarged, 2, 3, 4, 5 and 8 layers). Screenshots: zoom 8 and zoom 10.5 over Bolzano.

![Cross-layer clustering options a to e at zoom 8](img/lab-3a-cross-layer-z8.png)

![Cross-layer clustering options a to e at zoom 10.5, Bolzano](img/lab-3b-cross-layer-z10.png)

Option e (the banded pin) against today's option a, side by side (zoom 8, zoom 10.5 over Bolzano, five layers), then two to eight layers, then the pin enlarged (two, three, four, five and eight layers):

![a against e, zoom 8](img/lab-3e-grown-pin-z8.png)

![a against e, zoom 10.5](img/lab-3e-grown-pin-z10.png)

![a against e, five layers](img/lab-3e-grown-pin-five-layers.png)

![e with 2, 3, 4 and 5 layers](img/lab-3e-grown-pin-two-to-five-layers.png)

![e with 6, 7 and 8 layers: still four bands and +N](img/lab-3e-grown-pin-six-to-eight-layers.png)

![the banded pin enlarged: 2, 3, 4, 5 and 8 layers](img/lab-3e-closeup.png)

| Option | What you see | Judgement |
|---|---|---|
| a. Per layer, collisions allowed | A separate pin per layer; in the towns a P pin sits on top of an A pin and their counts are half hidden | This is the reported defect ("cluster numbers overlapping"). Acceptable only with one layer. |
| b. Per layer, smaller one hidden | Collisions are resolved by hiding; the layer drawn last wins | Clean but **wrong**: at zoom 8 the Bolzano accommodation cluster of about 320 places disappears because a smaller parking cluster claims the spot. MapLibre ranks by layer order, not by count, across sources, so "smaller hidden" cannot even be done properly with one source per layer. Rejected. |
| c. One merged cluster, ring breakdown | One round marker per place; a ring in the layers' colours, total in the centre | Compact, no overlap, reads at a glance for two layers; minority layers (36 bikes among 300 places) become slivers that cannot be read, and it needs a legend to decode. |
| e. Banded pin (decided) | Today's pin and radius where one layer. Where layers share a cluster the coloured head is cut into one band per layer (letter and count, e.g. "A 207"), clipped to the head, the total in the white part below; every band is at least 13 px tall (10 px text), so the pin stays 69 x 76 for two layers, then grows only in height, upward, with the tip where it was: 81.5, 94.5 and, from five layers, 107.5 px (four bands and a grey "+N") | Single-layer look and size unchanged, so the map reads as today's map with richer merged pins; exact counts, colour plus letter; the radius follows the tallest pin (133 to 166 px, margin included) and the measured overlap is zero from four layers on (appendix 9.5). Text is 10 px bold (11 px for two layers). **Chosen.** | 
| d. One merged cluster, chips per layer (found while building) | One marker with one chip per layer present: letter and exact count in the layer's colour, largest first | No overlap, exact numbers, colour plus letter (accessible), scales to 3 or 4 layers (the rest as "+N"), survives dark themes. Wider than a pin (about 60 x 50 px for three layers), so its `radius` is about 70 px. Kept as a lighter alternative (`badge: 'chips'`). |

Production rendering of c, d and e: the lab draws the merged badges as DOM markers over `clusterProperties` counts, which is fine for tens of clusters in view (single-layer pins and singles are canvas symbols); the component draws them on the canvas (an image per layer set, count and order, for the banded pin; quantised proportions for the ring; text layers for chips) so a map with hundreds of clusters stays cheap. Chips also work as a list row ("A 209, P 55, B 36").

#### 5.3.2 Marker size against cluster radius: presets, built and compared

Page: **Storybook, `Prototypes/Map lab`**, stories `pin-presets` (zoom 8) and `pin-presets-towns` (zoom 10.5). Per-layer clusters with collisions allowed, so overlap is visible; 

![Marker presets at zoom 8](img/lab-4a-pin-presets-z8.png)

![Marker presets at zoom 10.5, Bolzano](img/lab-4b-pin-presets-z10.png)

| Preset | Marker | Radius that avoids overlap | Seen in the page |
|---|---|---|---|
| `pin` (today, **kept as the default**) | 69 x 76 pin, letter in the disc, count on the white patch | 103 px (diagonal) | No overlap; at zoom 8 the province shows a handful of large clusters with wide gaps between them, so the map looks sparse and loses density information. |
| `pin` at radius 50 (the Databrowser's) | same pin | 50 px | Heavy overlap, numbers hidden: the reported defect. Never pair this pin with this radius. |
| `compact` | 40 x 44 pin, letter in the disc; clusters show the count in the disc (no letter) | 60 px | More, smaller clusters than today's pin, no overlap, letters kept on single places, counts legible at 12 px. Selectable, not the default. |
| `dot` | 16 px dot; clusters are count bubbles of 28, 36 or 46 px | 40 px | Densest and calmest; but colour is the only layer cue (fails "not by colour alone" unless a shape or letter is added) and singles carry no name. For overviews and small dashboard tiles. |

Decision after review: the default stays the `pin` at 103 px; the banded pin of option e covers the multi-layer case. Both are props: `marker = { shape: 'pin' | 'compact' | 'dot', size? }` and `clustering.radius`; presets set a consistent pair, either may be overridden, and the component warns in development when the radius is smaller than the marker's diagonal. Making the production pin drawing size-aware (the `pinImage.ts` constants are fixed today) is part of the ADR's implementation work.

### 5.4 Selection, details and actions (generic API)

The map knows layers, features, selection and a place to show details. **What the details show and
which actions they offer is decided by the caller** (the app or widget that embeds the map), never by
the map and never by the catalog integration. The catalog's tool entity is one way discovery fills the
slot; it is specified in section 5.11, not here.

- **MAP-300 (must).** Selection: click or tap a pin, a line or a polygon (5 px hit box for shapes), Enter on a focused feature of the keyboard route, or a choice in the features list, selects it. Click on empty map selects nothing and opens nothing. One selection at a time; choosing the same feature again, Esc or the details' close control clears it.
- **MAP-301 (must).** Selection is a `selected` model (a feature id namespaced by layer, `<layerId>:<recordId>`), settable from outside. A feature that is not loaded yet (tiles) is selected when it enters the viewport; if it never does, the map emits `error` and selects nothing.
- **MAP-302 (must).** **Events out.** `select` with `{ feature, layer, source: 'pointer' | 'keyboard' | 'list' | 'api' }` and `clear` with `{ previous }`; `feature` is the feature model of MAP-002 (id, title, kind, `properties` exactly as the source supplied them, geometry, `parentId`), `layer` is the layer object the caller passed in, including its opaque `meta` (MAP-001). Cluster and group selection emit `selectcluster` / `selectgroup` with `{ layer, count, members?, bbox, shape, center }` (members when known, MAP-310). Events carry data only: no markup, no URLs built by the map.
- **MAP-303 (must).** **Details container.** The map provides the container and its behaviour; the caller provides the content through a `detail` slot (Vue) or detail renderer (webcomponent: a `detail` slot filled by the host from the `select` event, or a `detailRenderer(feature, layer, ctx)` property returning DOM nodes; never an HTML string). The container is a non-modal `role="dialog"` labelled by its first heading (or by the caller's `detailLabel`), takes focus when it opens, closes on Esc and returns focus to the opener (or the canvas); left card on wide maps (about 320 to 384 px, at most a third of the map), bottom sheet at most 70 % high below 560 px width, leaving the attribution and zoom controls reachable (MAP-910). The slot receives `{ feature, layer, close, back? }` and may render anything, including actions (links, buttons, further panels).
- **MAP-304 (must).** **Default details when no slot or renderer is given:** the feature's title as the heading, its `kind` as a tag, and its scalar properties as labelled rows (`dl`), empty values left out, long values wrapped, objects and arrays not rendered, labels humanised from the keys. The caller can restrict and rename the rows without writing a renderer: `detailFields` (ordered list of `{ key, label?, format? }`, `format` one of `text`, `number`, `date`, `datetime`, `url`) on the map or per layer. The default is a convenience, not a requirement of any consumer.
- **MAP-305 (must).** **Actions are the caller's.** The container offers an `actions` slot area (below the content) and the same `{ feature, layer, close }` context, so a caller adds buttons and links the same way in the default and the custom layout. The map ships no link, button or label of its own beyond Close, Back and "Zoom in".
- **MAP-306 (must).** Titles: the feature model's `title` comes from the source adapter (MAP-004), never from the details. The map displays it where it needs a name itself (list row, chip beside a pin, keyboard route, announcements) in the content language.
- **MAP-307 (must).** **Navigation is the caller's too, and observable.** The map itself navigates nowhere. Links the caller renders in the details are ordinary anchors. The webcomponent additionally re-emits clicks on `[data-odh-action]` elements inside its details as a cancelable `odh-widget-navigate` (`{ url, kind?, ... }`) so a host can route internally.
- **MAP-308 (must).** Layers carry an opaque `meta` (any serialisable object the caller wants back: distribution id, dataset id, standard, nature, tool context). The map stores and returns it untouched in every event and slot; it never interprets it.
- **MAP-309 (must).** The map makes no network request on behalf of the details (no record fetch, no tool fetch, nothing on hover or selection). A caller that needs data does its own fetch in the slot and shows its own loading and error states; the container tolerates content that changes height.
- **MAP-310 (must).** **Cluster details container.** Selecting a cluster zooms (MAP-205); the secondary action ("Show the N places") opens the same container with the cluster context. Default content: header "{count} places" with the layer badge, a "Zoom in" button and the members when known (tile clusters of 2 to 10: from `members`; client clusters: paged 25 at a time with "Show more", virtualised above 200), each member a button that selects that feature (details show "Back to the cluster" from the container); search field above 10 members; partial-list notice when the server sent only some. The client can replace the content with a `cluster` slot receiving `{ layer, count, members, bbox, shape, center, zoom, close }` and add actions there ("open these places elsewhere"). `bbox` and `shape` (a GeoJSON Polygon) are always supplied: the extent and convex hull of the members when known, else the cluster's grid cell at the current zoom (`clusterExtent`), else the group's.
- **MAP-311 (must).** The same context (`bbox`, `shape`, `center`) is supplied for a drawn area and for the current view, so a caller can offer area actions without the map knowing what they do (MAP-601).
- **MAP-312 (must).** Group details (MAP-210/211): default content lists the siblings and the parent, each selectable; replaceable by the same slot with `{ layer, members, parent? }`.
- **MAP-313 (must).** Slots and renderers are the only places caller content enters the map; the map keeps their DOM isolated (no styles from the caller leak into pins, no map styles into the slot beyond inherited typography and tokens).
- **MAP-314 (must, security).** All text the map itself draws (titles, property rows of the default details, member titles, layer titles, announcements, list rows) is set as text: never `innerHTML`, never `v-html`, never MapLibre `setHTML`; any popup is built from DOM nodes; the webcomponent's `detailRenderer` returns nodes and the `detail` slot is real light DOM, so the map never parses caller strings as markup. URLs that the map itself reads from data (default details' `url` format, `href` rows) are accepted only when `http:`/`https:` (and `mailto:` where the host allows), parsed with `new URL`; `javascript:`, `data:` and `blob:` are dropped. Layer icons are loaded as images, never inlined as markup. What a caller's own renderer puts in the slot is the caller's responsibility; the documentation says so and shows the safe pattern.
- **MAP-315 (should).** Default details offer "Copy ID" and "Copy coordinates"; a caller turns them off with `detailTools=false`.

### 5.5 Live layers

Decided with measurement (appendix 9.2). The component renders live positions; the client fetches and parses them.

- **MAP-500 (must).** A live layer is a layer whose `features` the client replaces every time it has new positions (`layer.setFeatures(features)`; Vue: reassigning the array). The component never polls, fetches or parses a feed, and knows nothing of GTFS-RT or SIRI; the client (the platform's feed helper, from the old catalog's `useLiveFeed` and `realtime.ts`) owns the polling interval, pause while the tab is hidden, backoff, size cap and format decisions (ADR 0019's rules live there). Which feeds qualify is the client's decision.
- **MAP-501 (must).** **Rendering decision: a GeoJSON source and canvas symbol layer, updated with `setData`; not DOM markers, not `updateData`.** Measured (appendix 9.2): `setData` costs under 1 ms of main thread for 5,000 features (the rendering work runs in the worker and on the GPU; under software GL it showed as frames of 50 to 70 ms, which a GPU does not have); 5,000 DOM markers cost 19 ms per update at full speed and 71 ms with a 4x slower CPU, with stalls of 122 and 442 ms, and 1.4 to 2.3 s to create; `updateData` was no better than `setData` (equal at 2,000, 25 % slower at 5,000).
- **MAP-502 (must).** Live markers are canvas symbols in the layer's colour with the label the client supplies (`featureStyle`: label text, bearing for a rotation arrow). Fewer than 300 on screen never cluster; above that they cluster as any points (MAP-200 ff.). A position update moves the marker in place without flicker; no animation longer than 500 ms, none under reduced motion.
- **MAP-502a (should).** A live source may ask for callouts (`marker: 'callout'`, from `calloutMinZoom`, default 12): a small dot at every feature's exact position, always drawn above every static layer (a dimmed one ringed in ink), and the client's label in a pill whose tail points at the dot, ink on a light tint of the layer colour at 4.5:1 or more. A pill never covers a pin of any layer, a dot of any callout layer or another pill; one without room, or without a label, is left out and its dot stays. Pins keep their placement and visibility in every clustering strategy. A dot is hit within 10 px. Below the zoom only dots are drawn; no bearing arrow is drawn. Without the option the markers stay as in MAP-502.
- **MAP-503 (must).** The selected live feature gets an HTML chip (one DOM node) as the old catalog did for the selected pin, so its details and focus ring stay readable while others update; the selection survives updates by `id`. If the feature is absent from an update, the details stay open, marked "no longer reported" by the component's default text, keeping the last data.
- **MAP-504 (must).** The component offers the status area for the client: a `status` slot over the map (`role="status"`, polite) where the client writes "N vehicles, updated 12 s ago", its "Read now" button and its error banner; announcements from it are throttled by the client.
- **MAP-505 (should).** `featureStyle` may return `state: 'stale'` (dimmed marker); the client decides staleness (the old catalog's 5 minutes is a client default).
- **MAP-506 (must).** Live features belong to the keyboard route and the features list like any point; overlapping vehicles are a group the client defines (MAP-210), never hidden.
- **MAP-507 (should).** Live layers sit beside static ones; the rail shows a "live" badge (a layer flag) and the client's "updated" text (`layer.status`).
- **MAP-509 (must).** **Several sources on one map: a static network and live positions together.** A page shows, for example, GTFS static (`tiles` or `features` layer: route lines and clustered stops) and GTFS-RT vehicles (`live` layer) on one map, and the same for NeTEx and SIRI VM. The component guarantees:
  - the layers are independent parts: a live update sets only the live layer's source, never a tile or client source, and a layer switched on or off, or a live layer that grows past 300 features, never makes another layer's tiles load again (a tile source's URL, including `clusterradius`, depends only on the layers that merge in it, not on which layers are on);
  - live markers are drawn above every static layer, and the clusters of tiles and the points of a live layer never merge (separate sources);
  - live features are in the features list and its count, in the keyboard route and in `featuresInView()` like any point;
  - a stop (tile or client feature) and a vehicle can be selected one after the other, each with its own layer and `meta`, one selection at a time; the selected vehicle survives updates by id.
  The page, not the component, decides which distributions are layers (MAP-006a).
- **MAP-508 (must).** Budget: replacing up to 5,000 live features costs the main thread under 5 ms per update (measured 0.6 ms with the CPU 4x slower, appendix 9.2); the budget is checked in CI with the harness of appendix 9.2 against the component, not against a feed.

### 5.6 Layers, rail, legend, list

- **MAP-400 (must).** The rail (`MapLayerRail`, extended) lists layers: checkbox with an accessible name, colour swatch with letter, title, description, record count when the client supplies `recordCount`, a spinner while its tiles/data load, an error indicator with a popover (message, "Try again"), a "live" badge, "Show all" and "Hide all"; swatches equal the map's markers so the rail is the key.
- **MAP-401 (must).** Parents and children in the rail are generic: a layer with `children` expands to them, each with its own checkbox; ticking the parent ticks all children; the parent shows the mixed state when only some are on; collapsing keeps the children's state. What a parent is (a dataset, a group of distributions) is the client's; whether the parent additionally draws a merged source is its own layer definition.
- **MAP-402 (must).** **No search in the component.** The rail and the list have a `header` slot above their content where a client puts its own search field and results (discovery: its dataset search; a third party: whatever it has). The component supplies the hooks a search needs: `featuresInView()` (records with ids, titles, kinds, screen positions), `select(layerId, id)`, `flyTo(target)`, `fitTo(bbox)`, `highlight(ids)` (ring on the map, 422) and `setLayerVisibility(ids)`. Ranking, fuzzy matching, remote lookup and result rendering are the client's.
- **MAP-403 (must).** Rail on narrow maps (< 768 px of the element's width): a "Layers (n)" button opens the rail as a drawer over the map; Esc and the close button return focus to the opener; the drawer is not a focus trap that hides the map's controls.
- **MAP-404 (must).** Legend: when there is no rail, a compact legend chip lists the layers (swatch, letter, title, a line glyph for line layers); it never covers the attribution and collapses under 480 px; a `legend` slot replaces it.
- **MAP-405 (later).** A header summary slot ("N selected", "M features in view") fed by `featuresInView().length` and the layers; the text is the client's.
- **MAP-420 (must).** **The features list replaces "Places (N)".** A button "Features in view (n)" opens a list of **records only**, never clusters: points, lines and polygons in the viewport, deduplicated by `<layerId>:<id>` (a line crossing twelve tiles appears once), ordered by distance from the centre, 50 at a time, each row title, layer and kind, selectable. Clusters appear as one summary line "and 1,234 more in clusters: zoom in" and, with their members, only in their own cluster details; groups appear as one row "N places here". The list works without WebGL and has the `header` slot of MAP-402.
- **MAP-421 (must).** The keyboard route to the canvas features (the existing `listbox` proxy with `aria-activedescendant`) lists the same records plus clusters as "{count} places, zoom in" so a cluster can be expanded from the keyboard; arrows move west-east then north-south, Home/End jump, Enter chooses, Esc clears; capped at 150 items nearest the centre.
- **MAP-422 (should).** `highlight(ids)` and hover or focus on a list row draw a ring on the feature on the map.

### 5.7 Area

- **MAP-600 (must).** Area drawing: rectangle and polygon tools (terra-draw, loaded only when `area` tools are enabled), edit by dragging vertices, clear, cancel; the result is `{ geometry (Polygon or MultiPolygon), bbox, wkt, simplified }`.
- **MAP-601 (must).** An `area` can be shown on any map (read-only display or editable), and the map can report which features of loaded layers fall inside it (`withinArea`); tile layers report only what is in view. The area's `bbox` and shape are supplied to the caller's area actions (MAP-311; discovery: DSC-005).
- **MAP-602 (must).** **Manual input is a first-class path, not a fallback.** In a labelled group beside the drawing tools (visible, not hidden in a `<details>` when no pointer is available; always reachable by keyboard): W/S/E/N fields for a rectangle (decimal degrees, comma or point accepted per locale, hints with ranges and an example), and a WKT field for a polygon/multipolygon (`POLYGON ((lng lat, ...))`, longitude then latitude) with "Apply" and "Clear"; validation messages in the UI language, each tied to its field (`aria-describedby`, `aria-invalid`), `role="alert"` on the first error after Apply; applying redraws the shape and fits the view; drawing writes back to the fields.
- **MAP-603 (must).** Keyboard drawing alternative: because terra-draw is pointer-driven, WCAG 2.1.1 and 2.5.1 require the manual path (MAP-602) to offer every outcome the pointer tools do (rectangle, polygon, clear, edit by changing the text) and to be described in the drawing hint. Optional later: add vertices by keyboard at the map centre ("Add a vertex here", arrow keys pan).
- **MAP-604 (must).** Announcements: "Rectangle set, 4 edges", "Polygon set, 7 vertices, simplified from 412", "Area cleared", "Area is invalid: ..." through a polite live region.
- **MAP-605 (must).** **One shape module**, no second copy anywhere: `parseWkt` (POINT, LINESTRING, POLYGON, MULTIPOLYGON with holes; reports `empty`, `syntax`, `unsupported`, `range`, `tooFewPositions`, `openRing`), `toWkt`, `validateShape`, `simplifyShape`, `bboxOf`, `rectangle`, in the design system's `utils/maps` and exported from `opendatahub-vue-design/map`. It implements ADR 0033 exactly: WKT `POLYGON`/`MULTIPOLYGON`, longitude then latitude, EPSG:4326, no `SRID=` suffix, rings closed; limits **5,000 characters, 250 vertices over all rings, 10 polygons**; the client **rounds coordinates to 5 decimals and applies Douglas-Peucker with 0.0005 degrees, raising the tolerance until the vertex limit holds**; it never sends a shape the API would answer with a 400; it tells the user when it simplified (MAP-604) and shows the simplified outline.
- **MAP-606 (must).** The three existing implementations converge on that module: the design system's `wkt.ts` (no MULTIPOLYGON, no limits), discovery's `@opendatahub/catalog-ui/core/search/shape.ts` (`compactShape`: 100 vertices, smallest-triangle removal; it contradicts ADR 0033's 250 vertices and Douglas-Peucker), and the Databrowser's `wktParser.ts`. Parity tests (TS-13) lock the module to ADR 0033's numbers.
- **MAP-607 (should).** Presets for the area dialog: "Current view" and "South Tyrol" (as buttons that fill the fields).

### 5.8 View, fit, zoom, state

- **MAP-700 (must).** **No default position in the component.** The initial view is the client's: `center` and `zoom`, or `bounds` (west, south, east, north), or `fit: true`, which fits the extent of the loaded `features` layers (and of tile layers' declared `bounds`) as soon as they are known, padding 40 px, max zoom 15 (a single point fits at max zoom). Until a view or an extent is known the map shows the world fitted to its box and the client's `loading` state; the component never invents a centre such as South Tyrol. Discovery fits to the dataset's catalog bbox; the console passes its options' `lng`, `lat`, `zoom`.
- **MAP-701 (must).** A view that lands below the lowest `minzoom` of the visible tile layers is raised to it so something is drawn (discovery's `fit`).
- **MAP-702 (must).** Re-fit rules: with `fit: true` the map fits on the first known extent only; layers added or removed later do not move a map the user has panned or zoomed; an explicit `fitTo(bbox)` or a "Fit to layers" control (should) fits.
- **MAP-703 (must).** Zoom range 2 to 18, clamped per tile layer to its `minzoom`/`maxzoom`; above a layer's `maxzoom` the last level is enlarged; below `minzoom` the layer draws nothing and the component shows one status note "Zoom in to see <layers>" for all such layers (titles named once, joined in the map's locale, more than three shown as "A, B and N more") with one "Zoom in" button that goes to the lowest `minzoom` among them (never an unexplained empty map). The range is overridable (`minZoom`, `maxZoom`).
- **MAP-704 (must).** Motion: all `flyTo`/`easeTo` durations are 0 under `prefers-reduced-motion`; otherwise at most 600 ms for clusters and 1000 ms for list flights.
- **MAP-705 (must).** Controls: zoom in/out buttons (labelled in the UI language), no compass by default; "Fit to layers" (should); keyboard map controls stay enabled (arrows pan, +/- zoom) and are in the keyboard hint.
- **MAP-706 (must).** State out: events `state` (`{ center, zoom, selected, layers, bounds }`, after move end or selection change, debounced 200 ms) and `boundschange`. State in: props `center`, `zoom`, `bounds`, `selected`, `layers` (visible ids). The component never reads or writes the page URL and defines no query keys; where state lives is the client's.
- **MAP-707 (must).** Programmatic API: `select(layerId, id)` (returns whether found; tile features are found when rendered), `clearSelection()`, `fitTo(bbox)`, `flyTo(target)`, `featuresInView()`, `highlight(ids)`, `setArea(shape)`, `setFeatures(layerId, features)`, and the underlying MapLibre `map` for clients that draw on it (`ready` event).

### 5.9 Empty, error and loading states

- **MAP-800 (must).** Loading: the map shows the basemap immediately; each layer shows its own spinner in the rail and a polite status ("Loading <layer>") only after 600 ms; the first idle is reported (`ready`); tiles already drawn stay on screen while new ones load (no blanking on pan).
- **MAP-801 (must).** Empty: no layers selected ("Nothing is switched on."; the client may replace the text through the `empty` slot); layers on but no features in the current view ("No places in view. Zoom out."); no features in a drawn area ("No places in this area."); tool links for an empty area are not offered; each message in the UI language, announced politely.
- **MAP-802 (must).** Error: per layer (tile errors for a layer's source, a feed that fails, a GeoJSON that is invalid) with the message, the layer's name, "Try again", and the rest of the map unaffected; a style that cannot load shows `loadError` and keeps the rail, the list and the detail working (WebGL-less and offline behaviour); tile and sprite errors for single tiles are routine and are counted, not announced individually (announce when a layer has had three failures in a row).
- **MAP-803 (must).** Slow network: spinner and status as MAP-800; request count bounded (no per-feature requests, no fetches by the map other than tiles, MAP-309); a 10 s stall on a layer shows its error state with retry.
- **MAP-804 (should).** Zero-feature layers show "0 places" in the rail; not an error.

### 5.10 Attribution, language, theming

- **MAP-910 (must).** **Attribution is mandatory and compliant by default; its form is an option.** What the licences require (appendix 9.3 has the sources and what is verified):
  - OpenStreetMap data (ODbL): the credit "must name OpenStreetMap" and indicate that the data is under the Open Database Licence; "OpenStreetMap" linking to `openstreetmap.org/copyright` does both; "Map data from OpenStreetMap" and "© OpenStreetMap contributors" are both acceptable.
  - Placement: in a corner of the map, or adjacent to it, where users expect it; the usual place is the lower right.
  - Visibility: "should not require individuals to interact with the map ... to see the attribution". It may be shown at the start and then **collapse** immediately with a dismiss action, automatically on map interaction, or automatically after five seconds, provided "the user must still be able to find the licence information if they look for it", such as an "(i)" button in the map corner.
  - Legibility: readable in font, size, colour, contrast, position and time visible (WCAG is the suggested yardstick).
  - OpenMapTiles (the schema of the default OpenFreeMap style): products "need to visibly credit 'OpenMapTiles.org'" with a link, "in the corner of the map", the example being "© OpenMapTiles" and "© OpenStreetMap contributors". OpenFreeMap's own style carries "OpenFreeMap © OpenMapTiles Data from OpenStreetMap" as its attribution string.
  **Smallest compliant form:** a single line in the lower-right corner reading "© OpenMapTiles © OpenStreetMap contributors" (links to `openmaptiles.org` and `openstreetmap.org/copyright`), visible at start, which may collapse after the first map interaction, or after five seconds, to an "(i)" button that expands it again. A basemap provider's own credit comes from its style; Open Data Hub's credit is optional and goes in the expanded text only.
  The component's option `attribution` takes `'auto'` (default), `'full'`, `'compact'` or an object `{ custom?: string, collapse?: 'interaction' | 'timeout' | 'never' }`. `'auto'` is MapLibre's compact control fed by the style's attribution strings: expanded at start, collapsed to the "(i)" on the first move (measured on the current design-system map at 375 and 1200 px), which is compliant with the rules above. Every form keeps at least the OpenStreetMap credit and the licence link reachable; an option value or a `styleUrl` whose attribution lacks OpenStreetMap does not remove it: the component appends it. The control has an accessible name in the UI language, is never covered by the legend, details sheet, drawer or a toast (the sheet sits above it), and meets the contrast and size rules of MAP-1002. **Removing or hiding the credit is not an option.** The "OpenStreetMap omitted" attribution of the old Databrowser map is the case this requirement exists to prevent.
- **MAP-911 (must).** UI language `en`, `it`, `de` (the Vue component takes `labels` and `controlLabels`, any missing key falls back to English; the map element takes `lang`); the component's own strings, announcements, empty and error states and MapLibre's controls come from tables, never concatenated in code; numbers, dates and "x seconds ago" through `Intl`; layer titles, feature titles and everything in the details are supplied translated by the client.
- **MAP-912 (must).** Theming: colours only from design tokens (`--color-map-pin`, `--color-map-pin-dimmed`, `--color-map-kind-1..8`, `surface`, `ink`, `line`, `focus`) read from the nearest ancestor (so a themed subtree and the element's host both work; fallbacks equal the token defaults); marker images are redrawn when the theme or a token changes; `styleLight` and `styleDark` basemap styles, switched with `prefers-color-scheme` or the client's `data-theme`; the focus ring is the `focus` token at 3:1.
- **MAP-913 (should).** The map element exposes `::part(root)`, `::part(rail)`, `::part(detail)`, `::part(legend)`, `::part(list)` and the `--color-*` channel triples; no styles leak into or out of its shadow root.

### 5.11 Discovery usage (catalog-specific, built on the generic API)

Everything here is **client behaviour**: discovery implements it with the generic surface of sections 5.1 to 5.8 (layers with `meta`, `select`/`selectcluster` events, `detail`/`cluster` slots, `bbox`/`shape` context, `header` slots). None of it is a requirement on the component. It is specified so the old catalog's behaviour (1.3) comes back and so the generic API is proven against a real client. A shared helper package (`@opendatahub/catalog-ui`, not the design system) holds the code below.

- **DSC-001 (must).** Layer mapping: each distribution (or a dataset's merged preview) becomes a layer with `kind` = distribution id, `title` in the content language, `recordCount` when the catalog reports it, tiles from `enhancement.preview` / `preview` (URL built here: `operationmode`, `displaytracksonzoomlevel`, `enableclustering`, `jsonselector`), and `meta = { distributionId, datasetId, standard, nature }`. Realtime distributions become live layers only when ADR 0019's rule says so; polling is here.
- **DSC-002 (must).** Basic details of a feature, in discovery's `FeatureDetail`: layer badge and title, "Belongs to <dataset> > <distribution>", the feature title, `kind` as a tag, `id`, then the scalar properties as labelled rows (`feature-rows.ts`), through the `detail` slot or the component's `detailFields`. The record id used by every action is `data.id`.
- **DSC-003 (must).** **Open-in-tool actions from the catalog's tool entity.** One action per tool that (a) has a `recordUrlTemplate`, (b) whose `appliesTo` matches the distribution's `standard.name` and `nature` (empty list matches all, ADR 0016), (c) is allowed by the page's `tools` allow-list. URL = template with `{distributionId}`, `{datasetId}`, `{recordId}` each `encodeURIComponent`-encoded. Label and tooltip from the tool's `detail` in the content language, icon from `icon`. Order: tools in catalog order, then the API link, then catalog links.
- **DSC-004 (must).** Other record actions: "Open record in the API" = `data.href` when absolute `http`/`https`; "Open in the catalog" and the dataset page; "Table view" = the tool's `urlTemplate`. When no tool applies (GTFS, NeTEx today) the details still offer `href` and the catalog link.
- **DSC-005 (must).** **Area actions** in the `cluster` slot and for a drawn area: for each applicable tool with an `areaUrlTemplate`, "Open these N places in <tool>" with `{bbox}` (`west,south,east,north`, decimal degrees, 6 decimals, encoded as one value) and, **new**, `{shape}`: the area as WKT per ADR 0033 (`POLYGON`/`MULTIPOLYGON`, longitude then latitude, EPSG:4326, no `SRID=`, at most 5,000 characters, 250 vertices and 10 polygons, simplified by the shared shape module, encoded as one value). The component supplies the cluster's `bbox` and `shape` (the convex hull of its members when known, else its grid cell) and a drawn area's shape (MAP-310/311). **This is a catalog contract change** (`Tool.areaUrlTemplate` gains a `{shape}` placeholder and its description and example; `contracts/catalog.openapi.yaml`, generated types, the seed's `databrowser` tool): an addition to ADR 0033's family of WKT conventions, recorded as an ADR 0033 follow-up or a new ADR in the catalog repository. **Not made in this task.** It restores what the old Databrowser did for content (`polygon=POLYGON((hull))`); for timeseries the tool keeps using `{bbox}`.
- **DSC-006 (must).** The link logic is one pure, unit-tested module (`appliesTo` matching, template filling, URL validation, ordering) in the helper package; the design system imports no catalog type.
- **DSC-007 (must).** Tools come from `GET /v1/tools` (anonymous, cached per page); a failure means no tool actions and no error banner; loading never delays first paint nor blocks the details.
- **DSC-008 (must).** Navigation: actions are anchors with `rel="noopener noreferrer"`, `target="_blank"`, and fire a cancelable navigate notification `{ kind: 'tool' | 'api' | 'catalog' | 'area' | 'table', toolId?, url, bbox? }` so a host app can route internally.
- **DSC-009 (must).** Search in discovery is discovery's: its own field in the `header` slot over its own data (the catalog's dataset search; the features in view through `featuresInView()`), selecting through `select()` and `flyTo()`.
- **DSC-010 (must).** Discovery fits to the dataset or distribution `bbox` (`fit` or `bounds`), builds its rail from the dataset's distributions (parent/child per MAP-401), and mirrors `state` into its own URL.
- **DSC-011 (should).** Grouping in discovery: `groupByProperty(features, 'parent')` for timeseries stations (tile attribute `parent`), GTFS stops (`parent_station`); none otherwise.

### 5.12 The map element (client: `odh-map-view`, the console's map widget)

The element is a client of the design-system component and defines its own search, details and options. It carries the capabilities of the console's map widget today (`packages/widgets/src/map-view`): a left rail listing the catalog's geographic datasets, search over that list, up to ten layers, category filter, rail `open`/`collapsed`/`hidden`, a title, centre and zoom, `lang`, the `odh-widget-*` events and the console's design tokens.

- **MAP-1500 (must).** Capabilities kept from the console widget: dataset rail with its search and the "N of M" summary, `category` filter, `layers` (up to 10), `rail`, `title`, `lng`/`lat`/`zoom`, hidden `apiBase` and `styleUrl`, loading/error with "Try again" and an empty state, `lang`, events `odh-widget-ready`, `-error`, `-change`, `-navigate`, console tokens read from any ancestor with fallbacks, shadow DOM, up to 10 datasets.
- **MAP-1501 (must).** New in the element, all built in the element, not in the component: markers in the design-system style (the circle layers go), clustering by the default strategy (MAP-204, option e), selection with a details panel whose **content and format the element defines** (the same as discovery's: title, kind, scalar rows, belongs-to, tool actions through the shared helper, DSC-002 to 005), `detail` mode `panel` | `none` | `slot`, its own dataset search in the rail (`header` slot), and a live layer for qualifying distributions using the shared feed helper.
- **MAP-1502 (must).** Options schema (`schema.json`, JSON Schema as the console reads it): the current options plus `detail`, `tools` allow-list, `catalog-site`, `cluster` (`strategy`), `marker` (`shape`), `attribution` (`auto` | `full` | `compact`), each with a default, bounds and a title; hidden options (`apiBase`, `styleUrl`) stay `x-hidden`.
- **MAP-1503 (must).** Events: the console's `odh-widget-*` plus `odh-map-select` (`{ layerId, id, properties, meta }`) and `odh-map-state`, composed and bubbling, so a host page can render its own details (`detail="none"`).

## 6. Non-functional requirements

### 6.1 Accessibility (WCAG 2.2 AA)

- **MAP-1000 (must).** **Every action has a keyboard path.** Tab reaches: skip-to-list, the rail (and the client's search field in its `header` slot), the features list button, the canvas keyboard route (one tab stop, MAP-421), the detail, the area fields and tools, the zoom buttons, the attribution toggle. Arrow keys pan the map when the canvas has focus; `+`/`-` zoom; in the route, arrows move between features. No keyboard trap; Esc closes list, detail, drawer in that order.
- **MAP-1001 (must).** Screen readers: the map region has an accessible name and a one-line instruction (`keyboard` label); polite announcements for: selection ("<title> selected"), cluster expand ("Zoomed to 7 places"), layer toggles ("<layer> on, 1,204 places"), area changes (MAP-604), live updates (throttled, MAP-504), errors (assertive only for the failure that blocks the map); the features list and the detail are real DOM (headings, `dl` for rows, lists), reading order matches visual order; dynamic text uses `aria-live` regions that exist at load.
- **MAP-1002 (must).** Visual: contrast per MAP-102; focus ring visible on every control and on the keyboard route's active feature (a ring on the canvas); target size at least 24x24 CSS px and 44x44 on coarse pointers (`touchTarget`); no information by colour alone (letter, glyph, text); animations respect `prefers-reduced-motion`; zoom to 200 % and text spacing do not break the layout; works at 320 px width.
- **MAP-1003 (must).** The canvas is not required to be operable: everything it offers exists in the features list, the rail and the detail (G5).

### 6.2 Performance budgets (measured; method and numbers in appendix 9.2)

Budgets follow web practice: no main-thread task over 50 ms after first render (a "long task"), 200 ms for an interaction to show a result (INP "good"), 60 fps as the target and 30 fps as the floor on a throttled CPU, a bounded memory footprint and a bundle that is loaded lazily. The measurements ran in headless Chromium with SwiftShader (software GL) at 1280 x 800, so the absolute frame figures are pessimistic for GPU hardware; the main-thread figures (CPU throttled 4x as a stand-in for a mid-range phone) are the ones the budgets rest on.

| Budget | Target | Measured |
|---|---|---|
| Client GeoJSON points, clustered, first render (symbol layer, radius 103) | 50,000 points within 1.5 s; 200,000 within 3 s (best effort) | 50,000: 0.5 s; 200,000: 1.3 s (4x CPU: 0.85 s and 2.5 s) |
| Frame time while panning and zooming that data | median under 33 ms, 95th percentile under 50 ms with the CPU 4x slower | 4x CPU: median 24 ms, 95th percentile 31 to 32 ms at 10,000, 50,000 and 200,000 points; no long task |
| Heap | under 100 MB at 200,000 points | 60 MB |
| Live layer update (`setData`) | main-thread cost under 5 ms per update for 5,000 features | 0.6 ms (4x CPU); 0.1 ms at full speed |
| Live layer via DOM markers | not used (MAP-501) | 71 ms per update at 5,000 (4x CPU), stalls of 442 ms, 2.3 s to create |
| Tile layers | one request per tile per layer; at most 10 layers; properties parsed lazily | by design |
| Marker images | at most (layers x 4 states x 4 tiers) images, drawn once per theme | by design |
| Map element size | gzipped single file no larger than today's `odh-map-view.js` plus 15 % (about 580 KB, MapLibre included); the design-system component adds at most 40 KB gzipped over MapLibre and Vue; terra-draw is a lazy chunk the element does not load | `odh-map-view.js` today: 2.0 MB raw, 505 KB gzipped |
| Pages without a map | pay nothing: `maplibre-gl` stays an optional peer and a dynamic import | existing rule |

The shape of the result that matters for the decision: the symbol-layer approach scales with the data in the worker and on the GPU, not with the main thread, so the limits are set by the data's clustering cost (about 1 s per 100,000 points at 4x slower CPU) rather than by drawing. The component documents 50,000 client points as the supported size and 200,000 as best effort; beyond that a client uses server tiles (which cluster on the server).

### 6.3 Mobile

- **MAP-1100 (must).** Layout follows the element's width (not the window's): below 560 px the detail is a bottom sheet (at most 70 % high, draggable handle optional, scrolls inside, close button 44 px), the rail a drawer (MAP-403), the legend collapsed, the features list a full-width sheet; at 375 px nothing overlaps the attribution or the zoom buttons.
- **MAP-1101 (must).** Touch: pinch/rotate disabled for rotate (no rotation by default: `touchZoomRotate` without rotation), two-finger zoom, tap selects (a 44 px hit area around pins), long press does nothing special, no hover-only features (hover chips are an addition, the selected chip is the touch equivalent), double-tap zoom retained; the page can scroll past the map (`cooperativeGestures` option for embeds in scrolling pages, should).
- **MAP-1102 (must).** Orientation change and soft keyboard (area fields) resize the map without losing state.

### 6.4 CSP and hosting

- **MAP-1200 (must).** Documented minimum CSP per form. Design-system component: `connect-src` the catalog API, the tile origin(s) (`preview.tiles` must be on the allow-list: discovery's deploy charts already warn about it), the style, glyph and sprite origin, live feed origins; `img-src` `data:` `blob:`; `worker-src` the host's origin (the host passes the worker URL once with `configureMap({ workerUrl })`, as `useMapInstance` does for MapLibre 6) or `blob:`. Webcomponent single file: `script-src` the widgets host (SRI), `worker-src blob:` (MapLibre's worker is inlined and started from a blob), `child-src blob:` for Safari, `connect-src` as above. No `unsafe-eval`, no `unsafe-inline` for scripts; styles are adopted through constructable stylesheets (or a nonce) in the shadow root; no inline event handlers.
- **MAP-1201 (should).** An ES-module build of the map element (peer `vue`/`maplibre-gl`, worker from a file) for hosts with a strict `worker-src` (the Databrowser's interim element already ships one), and a CSP build of MapLibre if the ADR prefers it.
- **MAP-1202 (must).** Feeds and tiles must send CORS for the page's origin; the component reports a CORS failure as a layer error with the layer's name, not as a silent empty map.

### 6.5 Security

- **MAP-1300 (must).** MAP-314 (no HTML injection, URL allow-list). Additionally: property keys are used as text only and never as object keys of a prototype-sensitive object (use `Map`/`Object.create(null)`); JSON in `data` and `members` is parsed in a try/catch and size-limited (100 KB per feature); a feed's XML is parsed with `DOMParser` as `text/xml` (never `innerHTML`), entity expansion cannot happen in browsers' XML parsers but the size cap applies; `window.open` always with `noopener`; no tokens in URLs; the component sends no credentials to tile or feed hosts (`credentials: 'omit'`), except to the catalog API when the host opts in.
- **MAP-1301 (must).** Anonymous by default: the public catalog and tiles are anonymous; operator-only layers and any sign-in-gated action (an "Edit" link, say) are a client concern (the host passes layers and actions after authenticating).

### 6.6 Packaging

- **MAP-1400 (must).** **One core, one client.** The design-system component (`packages/ui/src/components/maps/MapView/` and siblings: `.vue`, `.stories.ts`, `.test.ts`, as `docs/conventions.md` asks) is the only renderer, exported from `opendatahub-vue-design/map`; `maplibre-gl` and `terra-draw` stay optional peers. The map element renders it; nothing is drawn by a second implementation.
- **MAP-1401 (must).** **The map element's home is the platform repository, `apps/map-element`** (not `packages/map-widget`). Reasons: it is an app that produces a built artefact for a host to load, exactly like `apps/search-element` (also a Vue `defineCustomElement` in `*.ce.vue` files, built to one ES module `odh-search.js` by Vite lib mode with Vue inside, with a `dist/demo.html`); `packages/*` in the platform are libraries other workspaces import (`catalog-ui`, `api`, `i18n`), which the element is not; it consumes `opendatahub-vue-design`, `@opendatahub/catalog-ui` (the tool, feed and adapter helpers), `@opendatahub/api` and `@opendatahub/i18n`, as `apps/discovery` does. Pipeline: `pnpm --filter @opendatahub/map-element build`. Its helpers are shared through `packages/catalog-ui`, not copied.
- **MAP-1402 (must).** **Vue `defineCustomElement`, not Stencil.** Compared with `~/git/webcomp-digiway`, which is a Stencil project (`@stencil/core`, `stencil.config.ts` with `dist-custom-elements`, a `scripts/generate-bundles.js` that rolls the output up with Rollup, JSX components): Stencil would need the design-system map written again as Stencil components, which is the duplication this spec exists to remove, and adds a second component model, a second toolchain and a second test setup next to Vue, Vitest and Vite that the platform and the design system share. Vue's `defineCustomElement` renders the design-system component unchanged inside a shadow root, as `search-element` already proves and as the existing `odh-map-view` did without a framework. What is taken from digiway is the **publishing contract** (below), not the framework.
- **MAP-1403 (must).** **Store publication as a hidden curated widget.** `apps/map-element/wcs-manifest.json`, shaped like digiway's: `title`, `shortName`, `description`, `descriptionAbstract`, `license` (`AGPL-3.0-or-later`), `repositoryUrl`, `copyrightHolders`, `authors`, `image`, `searchTags`, `dist: { basePath: "dist", files: ["odh-map-view.js", ...], scripts: [{ "file": "odh-map-view.js", "parameter": "type='module'" }] }`, `configuration: { tagName: "odh-map-view", options: [ { key, type, label, required, options: { values, default } } ] }` generated from the element's options schema, and `"hidden": true` (kept out of the store's list, search and showcase, served by URL: `webcompstore-cli.py --push <version>`, which prints `/dist/<uuid>/<version>/odh-map-view.js`). Hosts load that exact version with `<script type="module" integrity="sha384-..." crossorigin="anonymous" src="...">`; the console's `catalogue.json` keeps the `url` and the SHA-384 `integrity` (files are immutable and served with `Access-Control-Allow-Origin: *`). CI mirrors digiway's workflow: build, REUSE check (`fsfe/reuse-action`), the store's `webcomp-test` action on `dist`, `webcomp-push` to the test store on `main`, and to production on a `v*` tag, with the store CLI's Keycloak secret.
- **MAP-1404 (must).** Single-file ES module with no imports (SRI covers only the file it is set on), Vue and MapLibre inside, MapLibre's worker started from a Blob (`worker-src blob:`, MAP-1200); an optional second build with `vue` and `maplibre-gl` as peers and the worker as a file, for hosts with a strict CSP.
- **MAP-1405 (must).** The tag stays `odh-map-view`; the version moves to 1.0.0 (the console's catalogue entry and pins reference the tag and the options, which stay compatible; changed options are added with defaults, none removed).
- **MAP-1406 (must).** Component and element tests: unit tests for the pure modules (links, shape, clustering options, grouping helpers, feed and adapter helpers, option validation); component tests with the MapLibre fake (`utils/maps/maplibre.fake.ts`); Playwright acceptance tests for section 7 against recorded tile fixtures (no live endpoints in CI; a `live` mode for the owner), screenshots per scenario at 1280 and 375 px, light and dark.
- **MAP-1407 (must).** Retirement: when the element passes section 7, `odh-map-view` in `packages/widgets` is removed (the package keeps the timeseries chart); discovery's `PreviewMap.vue`, `FeatureDetail.vue` and `DatasetMap.vue` use the component. Nothing in the Databrowser or its webcomponents changes in this work.

## 7. Test scenarios (the prototype's acceptance tests)

Data comes from the local catalog (`http://localhost:8080/v1`, tiles via the edge `http://catalog.localhost:8800/tiles/...`) so the scenarios run against recorded copies in CI. Expected results are the acceptance criteria; "journey" scenarios are Playwright tests, "unit" ones run without a browser.

**TS-01 Dense POIs: accommodation clusters.** Layer: `accommodation.accommodations` (content, `points`, tiles minzoom 4, maxzoom 16, about 16,000 records; keys `accommodation`). Open at the default view (zoom 6), then zoom 8, 11, 14, 16.
Expected: pins with the layer colour and letter "A"; counts inside the pin; **no two cluster pins or counts overlap at any zoom** (assert pairwise bounding boxes of `featuresInView()` pins do not intersect, MAP-203); count text abbreviates above 9,999; click on a cluster zooms to where it splits (MAP-205); at zoom 16 singles; frame times meet the budgets of 6.2 (record median FPS, long-task count); `Features in view` lists records only, no cluster rows (MAP-420) plus the "and N more in clusters" line.

**TS-02 Lines: STA GTFS shapes and NeTEx links.** Layers: `sta-public-transport.gtfs-static` (`shapes` lines, `stops` points) and `sta-public-transport.netex` (`service_links` lines, `stop_places`, `stops`, `parkings`). Zoom 8 over South Tyrol, then 12.
Expected: shapes and service links drawn from zoom 4 with the layer colour (or `route_color` when it passes 3:1, MAP-105); **no cluster badge, count or pin is ever drawn for a line** at any zoom (assert: no cluster feature whose source layer is `shapes` or `service_links`, MAP-200/201); stops cluster as points independently; click a line: it highlights (width 5 to 8), the detail shows route short name, route id, `kind`, and (no tool applies) the API link `route_url` when present and the catalog link; the features list shows one row per route even where the line crosses tile edges. Verifies or refutes the user report (1.5): record which stage first produced a "line cluster" if one appears.

**TS-03 Dataset merged tiles: mixed layers.** Dataset `sta-public-transport` (`dataset.preview`, layers `service_links`, `shapes`, `stop_places`, `stops`, keys `gtfs-static,netex`). Rail shows the dataset expanded to `sta-public-transport.gtfs-static` and `sta-public-transport.netex`.
Expected: all distributions on by default; unchecking `netex` removes its features without moving the map and without recolouring `gtfs-static` (MAP-007/401); dataset checkbox shows the mixed state; a cluster of stops from both feeds uses the neutral pin and its detail lists counts per distribution (MAP-206); the `select` event of a stop carries the stop and its layer (`meta.distributionId = sta-public-transport.gtfs-static`); the discovery caller's details (DSC-002) show "Belongs to STA public transport > GTFS static".

**TS-04 Several layers, one map.** Layers: `accommodation.accommodations`, `parking-stations.inventory`, `bike-sharing.merano` (tiles minzoom 13), `hiking-trails.pois`, `sta-public-transport.gtfs-static`. At zoom 8 then 13.
Expected: five distinct colours, letters and legend rows; `bike-sharing.merano` shows "Zoom in to see Bike sharing Merano" below zoom 13 with a button to go there (MAP-703); active layer's pins keep colour and the others grey when a feature is selected; clusters of different layers never overlap (MAP-204, pairwise box test); toggling any layer is stable (no map move); the map never exceeds 10 layers (the eleventh is refused with a message in the widget).

**TS-05 Groups: the component renders what the client defines.** Layers `parking-stations.inventory` (children) and `parking-stations.facilities-inventory` (parents). Fixture 1: stations `607440_0` and `607440_1`, parent `607440`, all at 11.6505, 46.7137 (Bressanone station car park). Fixture 2: station `105` with parent `105_facility` ("P05 - Laurin", 11.3573, 46.4982, Bolzano). Optional: analytics-v2's "Parcheggio Demo" group (`[av2-06]`). Run three times: with no grouping, with `groupByCoordinate`, with `groupByProperty(features, 'parent')`.
Expected: with no grouping nothing is grouped (the component has no built-in policy); with either helper, below zoom 15 one marker per group showing the group size, and from zoom 15 the satellite ring, the group disc at 0.2 opacity (MAP-211); the centre is the parent when the group has one; hover a satellite draws a dashed connector; selecting a satellite promotes it (default) and opens its details with the group context; all satellites are reachable with the keyboard route and listed as one row "N places here"; two rings above 18 members (synthetic group of 25); a cross-layer group keeps each member's layer colour; a custom `grouping(features)` function gives the same rendering for its groups.

**TS-06 Live vehicles (client-fed).** Layer fed by the platform feed helper from `sta-public-transport.gtfs-rt-vehicle-positions-json` (`gtfs.api.opendatahub.com/v1/realtime/sta-time-tables/vehicle-positions`, about 160 KB, CORS `*`), with the STA `gtfs-static` shapes beneath. Use a recorded feed plus a mocked clock for CI; one live run per release. Component tests use `setFeatures` directly.
Expected (component): markers on the canvas in the layer colour with the client's label and bearing, above static layers; `setFeatures` with 5,000 features costs the main thread under 5 ms per update with the CPU throttled 4x (appendix 9.2); selection survives an update by `id`; a feature that disappears keeps its details open marked as no longer reported; two vehicles at one coordinate form a group only if the client's grouping says so; keyboard: Tab to the route, Enter selects. Expected (client, helper tests): requests every 20 s (two in 41 s), none while the tab is hidden, an immediate read on return, backoff on failure, a 5 MB or 500 response gives the error state with the access URL and keeps the last positions; protobuf and SIRI ET/SX do not offer a live layer.

**TS-07 Empty area.** Draw or type a rectangle with W/S/E/N `0, 0, 1, 1` (open sea) over `accommodation`.
Expected: the area is drawn; status "No places in this area."; the list says "No places in view"; no area action offered by the discovery caller (the `bbox` context is empty); the announcement is spoken; clearing restores the view; the same for a polygon given as WKT.

**TS-08 Phone, 375 px.** Viewport 375x667, touch. Open dataset `parking-stations` with the rail.
Expected: no horizontal scroll; rail is a "Datasets (n)" drawer; detail is a bottom sheet at most 70 % high with a 44 px close; the attribution and zoom buttons stay reachable with the sheet open; tapping a pin selects it (44 px hit area); the features list is a full-width sheet; legend collapsed; pinch zooms, no rotation; rotating the device keeps the selection; text zoom to 200 % keeps every control usable.

**TS-09 Keyboard only.** Same page, no mouse.
Expected: Tab order rail, search, "Features in view", canvas route, zoom buttons, attribution toggle; in the rail Space toggles, arrow keys within the search results; in the canvas route arrows move west to east and north to south, Enter on a cluster zooms (or opens its detail with Shift+Enter), Enter on a pin opens the detail with focus on its heading, Esc closes and returns focus to the previously focused item; an action the caller put in the details slot is reachable and activates; the area can be set by typing W/S/E/N or WKT and Apply; every state change is announced (assert the live region text); no focus trap; screen-reader smoke test with NVDA or VoiceOver is logged once per release (not automated).

**TS-10 Slow and failing network.** Throttle to "Slow 3G" and a 600 ms delay on tiles for `accommodation`; then fail one layer's tiles (500) while another succeeds; then block the style host.
Expected: basemap first, layer spinner in the rail after 600 ms, tiles drawn progressively and kept while panning; the failed layer shows its name, message and "Try again" in the rail and the other layer keeps working; a stalled layer errors at 10 s; with the style blocked, `loadError` shows and the rail, the features list and the detail's cached data still work; no request storm (assert request counts).

**TS-11a Selection API (generic, no catalog).** Three layers with different `meta` objects and a caller `detail` slot that renders a custom block plus one button.
Expected: clicking, Enter and a list choice each emit `select` with `{ feature, layer, source }` where `layer.meta` is returned untouched; clearing emits `clear`; a cluster emits `selectcluster` with `count`, `bbox` and `center` (members when the server sent them); the slot receives `{ feature, layer, close }` and its content, including the button, appears in the container; with no slot, the default rows (MAP-304) show and `detailFields` reorders, renames and formats them; the container takes focus on its heading, Esc closes and returns focus; the map issues no network request caused by selection (assert request log).

**TS-11b Discovery usage: tool links (caller).** Layers: `accommodation.accommodations` (content), `parking-stations.inventory` (timeseries), `sta-public-transport.gtfs-static`; tools fixture = the `databrowser` tool; the discovery caller fills the slot and `cluster` slot.
Expected: selecting an accommodation shows "Open in the databrowser" with href `https://databrowser.opendatahub.com/catalog/distributions/accommodation.accommodations/records/<data.id>` (id URL-encoded; the tile's numeric id is not used; a feature with a `/track/1` suffix uses `data.id`); a parking station shows the same pattern for its distribution; a GTFS shape shows no tool action but its `route_url`; a cluster of 7 accommodations shows "Open these 7 places in the databrowser" with `?bbox=west,south,east,north` (commas encoded, one value) equal to the members' extent; a cluster of 700 uses the grid cell extent; a `tools=` allow-list that excludes the tool removes the action; a host cancelling the navigate notification receives `{kind:'tool', toolId:'databrowser', url}` and the link does not open; a tool with `appliesTo.natures: ['realtime']` appears only for live layers; a failed `GET /v1/tools` leaves the details working without tool actions.

**TS-12 Hostile data (security, unit and journey).** A feature with title `<img src=x onerror=alert(1)>`, a property value `<script>`, `href` `javascript:alert(1)`, another `data:text/html,...`, `title_de` containing a bidi override, 10,000 properties and a 2 MB `data`.
Expected: titles and values shown as literal text; the unsafe `href`s produce no link; no script runs (assert no dialog, no injected node: `document.querySelectorAll('img[src="x"]')` is empty); oversized `data` is ignored with a layer warning; the page stays responsive.

**TS-13 Area shape parity with ADR 0033 (unit).** Vectors for the shared module: valid `POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))`; a `MULTIPOLYGON` with a hole; an open ring (`openRing`); latitude 95 (`range`); `SRID=4326;POLYGON...` (rejected: no SRID suffix); `POINT` (rejected for search, `unsupported`); 300 vertices simplified to at most 250 using 5-decimal rounding and Douglas-Peucker at 0.0005 degrees, with the tolerance raised until the limit holds; output above 5,000 characters is simplified further until it fits; 11 polygons are refused with a message; the same input yields the same WKT in the design system's `MapAreaFilter`, `GeometryEditor` and discovery's search URL; the Databrowser's `wktParser` fixtures parse identically.

**TS-14 Language.** Load with `lang=de`, then `it`, then an unsupported `fr`. Layers with `title_de` and `title_it`.
Expected: UI strings, MapLibre control names, announcements and number/date formats in the language (`fr` falls back to English); feature titles prefer `title_<lang>` with `lang` set on the title when it differs; a missing key shows English, never a raw key; layer titles supplied translated by the host; switching `lang` restarts the element without losing selection.

**TS-15 Theme.** Light, dark (`prefers-color-scheme` and `data-theme`), and a host overriding `--color-map-kind-1`.
Expected: basemap style switches, pins and lines redraw with the new tokens, lines keep 3:1 on both basemaps, the focus ring is visible on both; a host token change recolours the pins in place.

**TS-16 Map element embedding and CSP.** A static page loads the built `odh-map-view.js` with SRI under a CSP of `script-src <widgets host>`, `worker-src blob:`, `connect-src` the catalog, tiles and style hosts, `img-src data: blob:`, no `unsafe-eval`. Two instances on one page; one inside a console dashboard tile at 4x4 cells; the store test (`webcomp-test`) passes on `dist`.
Expected: no CSP violation reported; both maps independent; `config` JSON, attributes and properties resolve in the documented priority and an invalid option is corrected, not thrown; events (`odh-widget-ready`, `-change`, `-navigate`, `-error`, `odh-map-select`) are composed and observable on the host; the same rendering as the Vue component in a screenshot comparison; size within the budget of 6.2; `wcs-manifest.json` is valid, `hidden: true`, and its options match the schema.

**TS-17 Scale.** Client GeoJSON: 50,000 synthetic points over South Tyrol in 8 layers; and 2,000 synthetic live vehicles.
Expected: budgets of 6.2; building features yields to the browser; the rail and the list stay responsive while building; no cluster overlap; memory stays bounded across 20 layer toggles.

**TS-18 Rail, parents and children, and the search hook.** 37 datasets (the local catalog list) as layers with `children` (distributions); a client search field in the rail's `header` slot.
Expected: an expandable parent shows its children; ticking a parent ticks them and shows the mixed state when some are on; the component's own UI contains no search field; the `header` slot content is focusable in tab order, and the hooks (`featuresInView()`, `select`, `flyTo`, `highlight`, `setLayerVisibility`) drive the map from the client's results; keyboard focus stays in the client's field while results change.

**TS-19 State round-trip.** Select feature `<id>` of `accommodation.accommodations` at zoom 14; read the `state` event; remount a client that passes `center`, `zoom`, `layers`, `selected`.
Expected: the same view and the feature selected once it is rendered; a feature not in view is reported through `error` and nothing is selected; the component touches no URL.

**TS-20 No-WebGL.** Disable WebGL.
Expected: `loadError` shown; the rail, the features list (from the loaded features; tile layers show what the page can list), and the detail still work.

**TS-21 Cross-layer clustering options.** The lab's data (`Prototypes/Map lab`, 1,750 places in layers A, P, B; two to eight layers for the banded pin) at zoom 6 to 12 over five towns under `strategy` `per-layer`, `per-layer-hide`, `merged` with `badge: 'ring'`, `'chips'` and `'pin'` (the default, option e).
Expected: `merged` + `pin`: single features and single-layer clusters are pixel-identical to `per-layer`'s pin; a cluster of two layers is today's 69 x 76 px with two bands (text 11 px bold), of three, four and five or more layers 69 x 81.5, 94.5 and 107.5 px; every band is at least 13 px tall with text of at least 10 px; width is 69 px at every height; bands are clipped to the head (no pixel of a band outside it) with the total in the white part where today's count sits; with `maxBands` 4 and six layers present, four layer bands and one grey "+2" band (the two smallest layers), and with `maxBands` 6 six bands; the "+N" band is on top, then ascending counts; the pin's tip is on the cluster's coordinate (within 1 px) at every height, so a taller pin grows upward; the clustering radius is 103 px with one layer and 133, 139, 152 and 166 px for two, three, four and five or more layers (margin 1.3); **the pairwise box test finds no overlap from four layers on, and at most one pair (at most 10 % of the smaller box, no head overlap) at two and three layers, over the 35 views of appendix 9.5, which is the acceptance threshold**; a server cluster without `counts` shows today's neutral pin with the total. `merged` + `chips` has no overlapping markers (pairwise box test) and shows exact per-layer counts that sum to the cluster's `point_count`; `merged` + `ring` the same with proportional arcs; `per-layer` reproduces overlap (the defect baseline); `per-layer-hide` is documented as lossy and never the default; switching strategy keeps colours, letters and selection.

**TS-22 Marker presets.** The lab's `pin-presets` stories under `marker.shape` `pin`, `compact`, `dot` with their default radii, and `pin` at radius 50.
Expected: the default `pin` at 103 px is pixel-identical to today's map; with default radii no two cluster markers overlap at zoom 6 to 14 (box test); `pin` at 50 px overlaps and logs the development warning (radius below the marker diagonal); `compact` keeps the letter on single places and the count in the disc; `dot` shows a layer cue other than colour when `shape` redundancy is on; changing `marker` or `clustering.radius` at run time re-renders in place.

**TS-23 Attribution.** The default map at 375 and 1200 px, then with `attribution: 'compact'`, `'full'`, a custom object, and a `styleUrl` whose attribution lacks OpenStreetMap.
Expected: at start the credit (OpenStreetMap and the licence link, OpenMapTiles) is visible without interaction; after the first pan it collapses to an "(i)" that expands it again (measured on the current map); every form keeps the OpenStreetMap credit and licence link reachable and the component appends them when a style omits them; the control is never covered by the legend, the sheet or the drawer; contrast and size pass MAP-1002; no option removes the credit.

**TS-24 No default view.** Mount with (a) no view and no data, (b) GeoJSON features and `fit: true`, (c) `center` and `zoom`, (d) tile layers with `bounds`.
Expected: (a) world view and the client's loading state, never a hard-coded centre; (b) fitted to the data's extent, padded, max zoom 15; (c) exactly the given view; (d) fitted to the union of the declared bounds; adding layers later does not move a map the user has moved.

**TS-25 Area context and `{shape}` (unit).** A cluster of 7 and one of 700 and a drawn polygon with 300 vertices.
Expected: the component's `selectcluster` context has `bbox` and a Polygon `shape` (hull of the members; the grid cell for 700); the discovery helper fills `{bbox}` and `{shape}` with WKT within ADR 0033's limits (simplified when needed), URL-encoded as one value, for a tool whose template has them; a template without `{shape}` keeps working.

**TS-26 Network and live vehicles on one map.** Layers: `sta-public-transport.gtfs-static` (tiles: `shapes` lines, `stops` points; or the story's features) and `sta-public-transport.gtfs-rt-vehicle-positions-json` (live: a recorded feed, replaced every 20 s by the helper of MAP-006a). A third layer (any) to switch on and off.
Expected: both appear at once; vehicles are drawn above the clustered stops and lines and never inside a stop cluster; each update sets the live source only (assert `setData` calls: live only; no `addSource` or `removeSource`; no new tile request for the network, counted at the network layer); switching the third layer, or the live layer, off and on again makes no tile request for the network (the network layer off and on does); "Features in view (n)" counts the vehicles in view and lists them with the stops; selecting a stop shows its details with `meta.distributionId` of the network, then selecting a vehicle shows the vehicle's with the live distribution's, and back; the selected vehicle's details stay open through updates and say "No longer reported" when the feed drops it; the map at rest (no updates, no input) stays idle: no `setData` on any source and no `render` in five seconds. Component test: `MapViewScene.test.ts` ("network and live vehicles on one map"); browser measurement: `Components/Maps/MapView` stories `Network and live vehicles` and `Server tiles and live`.

## 8. Decisions taken and what is still open

### 8.1 Answers received and where they landed

| # | Answer | Where |
|---|---|---|
| 1 | One webcomponent with the console widget's capabilities; home in the platform repo; hidden in the store; Vue or Stencil by reuse | 5.12, MAP-1401 to 1405 (`apps/map-element`, Vue `defineCustomElement`, digiway's manifest and CI) |
| 2 | Parent/child meaning is the caller's; the contract accepts grouping | MAP-210 to 213 |
| 3 | Cross-layer clustering options built to compare | 5.3.1, `Prototypes/Map lab`, appendix 9.1 |
| 4 | Keep today's pin and radius for one layer; the banded pin where layers share a cluster (width fixed, height grows only as needed, `maxBands` 4, radius from the tallest pin); size and radius stay props | MAP-109, 202, 209, 5.3.1, 5.3.2, appendix 9.1 and 9.5 |
| 5 | Attribution is mandatory; smallest compliant form as an option | MAP-910, appendix 9.3 |
| 6 | Generic component; discovery's basic details and tool actions are discovery's | 2.3, 5.4, 5.11 |
| 7 | `{shape}` in the tool contract | DSC-005 (catalog contract change, not made) |
| 8 | Live: what fits and performs best, by measurement | 5.5, appendix 9.2 |
| 9 | Performance budgets by measurement | 6.2 |
| 10, 12, 14 | Search, data fetching policy and product meaning out of the component; hooks instead | 2.3, MAP-402, MAP-003, MAP-006, MAP-500 |
| 11 | The webcomponent is a client with its own search and detail format | 5.12 |
| 13 | No default position; client decides or fit to the data | MAP-700 |
| 15 | Legacy dropped | 2.2, header, section 4 as reference |

### 8.2 Closed at review, and what is left

Decided by the user after the second review:

1. **Defaults (8.2.1).** Today's pin (69 x 76) and radius (103 px) for one layer. Where layers share a cluster the banded pin (MAP-209) is used from two layers on, with bands of readable height (13 px, 10 px text), so the pin grows in height from the point where today's head cannot hold them (three layers; two layers still fit today's head). The radius is derived from the tallest possible pin as soon as two or more layers are on (MAP-202). **1b. More than four layers:** accepted with tall pins, with a grey "+N" band after the fourth; the limit is the prop `clustering.maxBands` (default 4) and the radius follows the height at that limit.
2. **geo-api per-layer counts (8.2.2).** A geo-api change, and it is built (MAP-207). Until it ships, a merged server cluster shows today's neutral pin with the total.
3. **`{shape}` (8.2.3).** Goes into the catalog's ADR 0034, which the catalog work writes. The Databrowser tool's template (does its route take `shape=`) stays to be confirmed with the tool owner.
4. **Attribution (8.2.4).** The compact form, worded as in 9.3 (visible at start, collapsing to an "(i)" after the first interaction; OpenStreetMap and OpenMapTiles credits and the licence link always reachable).
5. **`dot` shapes (8.2.5).** None until `dot` becomes a supported preset.
6. **Helpers (8.2.6).** Catalog helpers (tools, preview layers, feeds) in `@opendatahub/catalog-ui`; generic ones (shape module, grouping helpers) in the design system.
7. **Console contract (8.2.7).** No migration note: no pins are deployed yet.

Still open, with owners:

- **Attribution wording** to be confirmed by the person who owns licence compliance (9.3: the guideline pages were read through a fetch tool).
- **Databrowser tool template** for `{shape}` (the tool owner).
- **The 10 px band text on a real phone** (a device check; 9.5).
- **Two-layer pins:** with 13 px bands, two layers fit today's 76 px head (bands of 16.75 px), so the pin does not grow at two layers; the user asked for growth "from 2 layers on". If the pin should be taller than today's even at two layers, the band height rises above 13 px; say so and the number changes (the geometry is one constant).
- **Spacing against overlap (radius).** The radius of 133 to 166 px (diagonal x 1.3) leaves no pin overlap from four layers on and one small residual pair at two and three layers (9.5); it spaces multi-layer maps much more widely than today's 103 px. The margin is a prop; if the spacing is too wide, lower it and accept some overlap, or add a collision pass over the finished clusters.
- **The "+N" band's place:** on top (the narrow cap, where its short text fits), not below the fourth band; one line to change if the bottom is wanted.

## 9. Appendix: evidence

### 9.1 The comparison pages

Run: `cd ~/git/opendatahub-design && npm run dev -w packages/ui` (Storybook on 6006; the screenshots were taken on 6399), then open `Prototypes/Map lab`:

| Story (id under `iframe.html?id=prototypes-map-lab--`) | Shows | Screenshot |
|---|---|---|
| `cross-layer-clustering` | options a to e, zoom 8, five maps that move together | `img/lab-3a-cross-layer-z8.png` |
| `cross-layer-clustering-towns` | the same at zoom 10.5 over Bolzano | `img/lab-3b-cross-layer-z10.png` |
| `grown-pin-versus-today`, `-towns`, `grown-pin-five-layers`, `grown-pin-two-to-five-layers`, `grown-pin-six-to-eight-layers`, `grown-pin-radius-sweep`, `grown-pin-closeup` | a against e: zoom 8, zoom 10.5, five layers; 2 to 8 layers; the radius margin; the pin enlarged | `img/lab-3e-grown-pin-z8.png`, `-z10.png`, `-five-layers.png`, `-two-to-five-layers.png`, `-six-to-eight-layers.png`, `lab-3e-closeup.png` |
| `pin-presets` | pin 69x76 at 103 px, pin at 50 px, compact pin at 60 px, dot at 40 px, zoom 8 | `img/lab-4a-pin-presets-z8.png` |
| `pin-presets-towns` | the same at zoom 10.5 | `img/lab-4b-pin-presets-z10.png` |

The four lab screenshots are committed in `docs/map/img/`; the other screenshots (analytics-v2 `av2-*`, design system `ds-*`, attribution `attr-*`) are in `/tmp/claude-1000/-home-mroggia-git-opendatahub-catalog/71ce4a93-bb30-4bef-a835-0fa2e09b4050/scratchpad/map-spec/` (not in the repository). Code: `packages/ui/src/components/maps/MapLab/` (`lab-data.ts` seeded data, `lab-pins.ts` the three marker presets, `MapLab.vue` one panel, `MapLab.stories.ts`). It is a prototype: the merged badges are DOM markers, the `strategy` and `marker` props do not exist on `MapView` yet, and nothing is exported from the library.

### 9.2 Measurements

Harness: `scratchpad/perf/perf.html` and `run.mjs` (Playwright, headless Chromium, `--use-gl=swiftshader`, 1280 x 800, MapLibre 6.19, an empty style with the basemap's glyph server, no basemap tiles so only the data is measured). "4x" is Chrome's CPU throttling (`Emulation.setCPUThrottlingRate`), a stand-in for a mid-range phone. Software GL makes drawing slower than on a GPU, so frame figures are an upper bound; main-thread figures are what the budgets use. One run each; the harness is not in the repository.

**Client GeoJSON, clustered (radius 103, max zoom 14), symbol layer with icon and count:**

| Points | First render | Frame median / p95 during a scripted pan and zoom (150 frames) | Long tasks | Heap |
|---|---|---|---|---|
| 1,000 | 481 ms | 16.6 / 17.9 ms | 0 | 24 MB |
| 10,000 | 359 ms | 16.6 / 18.1 ms | 0 | 29 MB |
| 50,000 | 508 ms | 16.7 / 18.0 ms | 1 (99 ms) | 45 MB |
| 200,000 | 1,294 ms | 17.6 / 25.5 ms | 0 | 58 MB |
| 10,000, 4x CPU | 733 ms | 24.3 / 30.9 ms | 0 | 25 MB |
| 50,000, 4x CPU | 853 ms | 23.9 / 30.6 ms | 0 | 42 MB |
| 200,000, 4x CPU | 2,534 ms | 24.6 / 32.0 ms | 0 | 60 MB |

**Live layer, positions replaced six times (mean of the last five), by approach:**

| Features | Approach | First render | Main-thread cost of the update | Update to idle | Worst frame gap (5,000 only) |
|---|---|---|---|---|---|
| 500 | `setData` | 458 ms | 0.0 ms | 83 ms | |
| 500 | `updateData` | 281 ms | 0.1 ms | 80 ms | |
| 500 | DOM markers | 103 ms | 2.0 ms | 26 ms | |
| 2,000 | `setData` | 350 ms | 0.1 ms | 148 ms | |
| 2,000 | `updateData` | 421 ms | 0.1 ms | 146 ms | |
| 2,000 | DOM markers | 312 ms | 8.2 ms | 55 ms | |
| 5,000 | `setData` | 462 ms | 0.1 ms | 254 ms | 71 ms, 23 frames over 50 ms |
| 5,000 | `updateData` | 451 ms | 0.2 ms | 318 ms | |
| 5,000 | DOM markers | 1,379 ms | 18.8 ms | 122 ms | 122 ms, 4 frames over 50 ms |
| 2,000, 4x CPU | `setData` / `updateData` / markers | 656 / 658 / 644 ms | 0.6 / 0.5 / 30.6 ms | 243 / 229 / 179 ms | |
| 5,000, 4x CPU | `setData` | 720 ms | 0.6 ms | 419 ms | 142 ms, 22 frames over 50 ms |
| 5,000, 4x CPU | `updateData` | 745 ms | 0.9 ms | 435 ms | |
| 5,000, 4x CPU | DOM markers | 2,264 ms | 72.4 ms | 439 ms | 442 ms, 4 frames over 50 ms |

Reading: for the canvas layer the update is a worker and GPU job (software GL here, so its frames over 50 ms are the rasteriser, not JavaScript) and costs the main thread under a millisecond; DOM markers move the work to the main thread (style and layout), costing 19 ms at normal speed and 72 ms with a slower CPU for 5,000 markers, with single stalls of 122 and 442 ms and a creation cost of 1.4 to 2.3 s; `updateData` did not beat `setData`. Decision: `setData` on a canvas symbol layer; DOM only for the one selected feature (MAP-501, 503). The 20 s feed interval leaves more than ten times the update time free.

### 9.3 Attribution sources and what is verified

| Source | URL | Read how | Verified |
|---|---|---|---|
| OSMF Attribution Guidelines | `https://osmfoundation.org/wiki/Licence/Attribution_Guidelines` | fetched during this task and summarised by the fetch tool, quotes as returned | **Unverified by a person.** The rules for interactive maps (corner placement, must not require interaction to see it, may collapse on dismiss, interaction or after five seconds, must remain findable, e.g. "(i)", must name OpenStreetMap and indicate the ODbL, link to `openstreetmap.org/copyright`, legibility) came from this reading. The page does not mention "one click" and has no rule specific to small maps. |
| OpenMapTiles licence | `https://github.com/openmaptiles/openmaptiles/blob/master/LICENSE.md` | fetched and summarised | Unverified by a person: visibly credit "OpenMapTiles.org" with a link, in the corner of electronic maps, e.g. "© OpenMapTiles" and "© OpenStreetMap contributors"; exceptions only in writing from MapTiler. The `openmaptiles.org/docs/website/attribution/` page returned 404; `openmaptiles.org/docs/` gave the example string. |
| OpenFreeMap | `https://openfreemap.org/quick_start/` | fetched | The page states no requirement; its example shows "OpenMapTiles Data from OpenStreetMap" and the provider's name. The style's own attribution string is what MapLibre displays. |
| Current design-system behaviour | `utils/maps/useMapInstance.ts`, run at 375 and 1200 px | measured | At start: "OpenFreeMap © OpenMapTiles Data from OpenStreetMap" plus "(i)", expanded; after the first pan: collapsed to the "(i)" (`maplibregl-compact` without `-show`). Screenshots `attr-375-initial.png`, `attr-375-after-pan.png`, `attr-1200-*.png`. |

### 9.4 Sources of the numbers used elsewhere

| Number | Source |
|---|---|
| Pin 69x76, offset `[0,-30]`, count at 65 %, hash `hsl(h,100%,75%)` | `packages/ui/src/utils/maps/pinImage.ts`, `pin.ts` |
| Satellite rings, thresholds, zoom 15 | `analytics-v2/src/utils/map-marker-utils.ts`, `Map.vue` |
| Line width 2 to 4 over zoom 10 to 16, opacity 0.8; polygon fill | Databrowser `useMapViewLayerHandler.ts`; old catalog `preview.ts` |
| 20 s polling, 3 MB cap | ADR 0019, old catalog `realtime.ts` (client concerns now) |
| 5,000 characters, 250 vertices, 10 polygons, 5 decimals, 0.0005 degrees | catalog ADR 0033 |
| Widget size 2.0 MB raw, 505 KB gzipped | `packages/widgets/dist/odh-map-view.js` (measured with `gzip`) |
| Console contract, options schema | `packages/widgets/README.md`, `src/map-view/schema.json` |
| Store manifest, hidden widgets, CLI | `~/git/webcomp-digiway/wcs-manifest.json`, `.github/workflows/main.yml`; `~/git/opendatahub-webcomponent-store/{backend,webcompstore-cli}/README.md` |
| Platform element precedent | `~/git/opendatahub-platform/apps/search-element` (`vite.config.ts`, `*.ce.vue`) |

### 9.5 The banded pin: legibility, height and overlap measurements

Pages: `Prototypes/Map lab`, stories `grown-pin-two-to-five-layers`, `grown-pin-six-to-eight-layers`, `grown-pin-radius-sweep`, `grown-pin-versus-today(-towns)`, `grown-pin-five-layers`, `grown-pin-closeup`. Code: `MapLab/lab-grown-pin.ts` (geometry, radius, SVG). Measured with Playwright against the running stories (headless Chromium, software GL); the scripts are in the scratchpad, not in the repository.

**Geometry** (today's pin is 69 x 76; its coloured head spans 33.5 units from the disc's top to the count patch; every band is at least 13 units, text 10 px bold):

| Layers on | Bands drawn | Pin (width x height) | Band height | Band text | Radius (margin 1.3) |
|---|---|---|---|---|---|
| 1 | none (today's pin) | 69 x 76 | head | letter 18 px | 103 px |
| 2 | 2 | 69 x 76 | 16.75 | 11 px bold | 133 px |
| 3 | 3 | 69 x 81.5 | 13 | 10 px bold | 139 px |
| 4 | 4 | 69 x 94.5 | 13 | 10 px bold | 152 px |
| 5 or more (`maxBands` 4) | 4 layers and one grey "+N" | 69 x 107.5 | 13 | 10 px bold | 166 px |

Radius = round(sqrt(69^2 + height^2) x 1.3). With `maxBands` 6 the tallest pin is 134.5 px and the radius 195 px.

**Legibility.** 10 px bold in 13 unit bands (11 px in the 16.75 unit bands of two layers). Widest strings: "A 1.2k" about 30 px, "P 237" 26 px, "T 3" 14 px at 10 px. The coloured head is 47 to 49 units wide in the straight and lower bands, so every string fits with room to spare. The top band is the cap of the circle, about 14 units wide at its top edge and 31 at its middle: it holds the short "+N" or the smallest count (the bands run smallest at the top), so four-character strings sit inside it; a top band whose string has five or six characters would lose the tips of its corner glyphs to the clip, which happens only when every layer in the cluster has 1,000 or more. Whether 10 px reads on a phone is a device check for the user.

**Overlap.** The merged set of the lab's data (layers 1 to 8) was viewed at zoom 6 to 12 over five towns (Bolzano, Merano, Bressanone, Brunico, Vipiteno; 35 views, about 100 to 200 multi-layer pins per layer count). Every pair of visible pins was compared by bounding box (a conservative bound: the tip leaves the bottom corners empty) and, separately, by head box (the box without the bottom 23 units). Pin positions come from MapLibre's rendered cluster features, so the test does not depend on DOM timing.

| Layers on | Radius | Box pairs overlapping in 35 views | Largest, share of the smaller box | Head pairs |
|---|---|---|---|---|
| 2 | 133 px (margin 1.3) | 1 | 10 % | 0 |
| 3 | 139 px | 1 | 2 % | 0 |
| 4 | 152 px | 0 | 0 | 0 |
| 5 (four bands and "+N") | 166 px | 0 | 0 | 0 |
| 6, 7, 8 (the same pin as 5) | 166 px | 0 | 0 | 0 |
| (for comparison) 2, 3, 4, 5, 8 layers at the bare diagonal | 103, 107, 117, 128, 128 px | 3, 5, 3, 1, 1 | 20, 13, 15, 9, 37 % | 1 to 2 each |
| (for comparison) 2, 3, 4, 5 layers at margin 1.15 | 118, 123, 135, 147 px | 5, 1, 1, 0 | 12, 14, 0, 0 % | 5, 0, 0, 0 |
| (sweep, 8 layers) 128, 147, 166, 192 px | 1.0, 1.15, 1.3, 1.5 x the diagonal | 1, 0, 0, 0 | 37 % at 128 | 1, 0, 0, 0 |

Reading: **zero overlaps are measured from four layers on; at two and three layers one small box overlap remains in 35 views even at 1.3**. It is the same Merano view at zoom 10 each time: supercluster places a cluster at the weighted mean of its points, so in a dense, elongated town two clusters can end up closer than the radius, whatever the radius. A radius alone cannot rule that out; a collision pass over the finished clusters would, and is left out of this decision. The margin is a prop, as the radius is. The cost is spacing: 133 to 166 px against today's 103 px, so a merged multi-layer map shows fewer, larger clusters (page `grown-pin-two-to-five-layers`).

![The radius sweep for eight layers: 128, 147, 166 and 192 px](img/lab-3e-radius-sweep.png)
