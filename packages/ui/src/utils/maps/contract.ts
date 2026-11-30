// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// The contract of the map component: what a page passes in (layers, grouping, clustering, marker)
// and what comes back out (events). The component knows nothing of the catalog or of any product
// rule, so these types name no dataset, distribution or format.
import type { LayerFilter } from './layerFilters'
import type { MapSymbol } from './symbols'
import type { Bbox, MapGeometry, MapShapeGeometry, PolygonGeometry, Position } from './types'

/** Geometry of a feature of any layer. */
export type MapFeatureGeometry = MapGeometry | MapShapeGeometry

/** Look a page may give one feature through `featureStyle`; the component draws it and knows no rule behind it. */
export type MapFeatureState = 'dimmed' | 'inactive' | 'stale'

/** One record on a layer as the page holds it. */
export interface MapFeatureInput {
  /** The source's record id; unique within the layer. */
  id: string
  /** Name in the content language: the list row, the chip beside a pin, the keyboard's announcement. */
  title: string
  /** Language of `title` when it differs from the interface's, such as `de`. */
  titleLang?: string
  geometry: MapFeatureGeometry
  /** The source's scalar attributes, untouched. */
  properties?: Record<string, unknown>
  /** `id` of the feature this one belongs to, on the same layer or another (grouping, MAP-210). */
  parentId?: string
  state?: MapFeatureState
}

/** A feature as events and slots hand it back: one internal model for every source (MAP-002). */
export interface MapLayerFeature {
  layerId: string
  id: string
  title: string
  titleLang?: string
  kind?: string
  properties: Record<string, unknown>
  geometry: MapFeatureGeometry
  parentId?: string
  state?: MapFeatureState
}

/** The names of geo-api's cluster attributes, so another server's tiles can be read by mapping them (MAP-003). */
export interface MapTileProperties {
  /** Boolean marking a cluster feature. Default `cluster`. */
  cluster: string
  /** Number of records a feature stands for. Default `count`. */
  count: string
  /** JSON list of the first members of a small cluster. Default `members`. */
  members: string
  /** JSON object of members per layer key, on clusters that span layers. Default `counts`. */
  counts: string
  /** The key (layer id) of a feature or the comma-joined keys of a cluster. Default `key`. */
  key: string
}

export interface MapTilesSource {
  type: 'tiles'
  /** URL template with `{z}`, `{x}` and `{y}`. The caller builds it, parameters included. Needs CORS for the page. */
  url: string
  /** Source layers to draw; each holds points, lines or areas. */
  layers: string[]
  minzoom?: number
  maxzoom?: number
  /** West, south, east, north the tiles cover, for fitting the view. */
  bounds?: Bbox
  /** Property holding a tile feature's id, which is the record's id unless `recordIdProperty` names another. Default `id`. */
  idProperty?: string
  /**
   * Property of the record (its `data` merged over the tile's attributes) that holds the record's own id, when the tile
   * feature's id differs from it. Set, a feature is known by `<layerId>:<that value>`: in `selected`, `select`,
   * `featuresInView()` and cluster members, so a page selects it by the id it holds. A feature without the property, or
   * with an empty value, keeps its tile id, so it shares the key of a record whose id equals that tile id. Features
   * sharing one record id, such as a record's geometry parts, are one item and select and highlight together.
   */
  recordIdProperty?: string
  /** Property holding a record's title, tried before `title`, `name` and `Shortname`. */
  titleProperty?: string
  /** Property holding the title's language. */
  titleLangProperty?: string
  /** The server clusters points. The component then adds `clusterradius` and `clustermaxzoom` from its `clustering` option when the URL has neither. */
  serverClustering?: boolean
  tileProperties?: Partial<MapTileProperties>
  /** Values per attribute the server keeps before it clusters, added to `url` as `filter`. Name only what the layer declares (`restrictLayerFilter`): the server refuses any other name. A change asks for the tiles again under the new URL; an equal filter in another order is the same URL. */
  filter?: LayerFilter
}

export interface MapFeaturesSource {
  type: 'features'
  /** The records the page holds; replace the array to change them. Points cluster in the browser, lines and polygons never do. */
  features: readonly MapFeatureInput[]
}

/** How a live layer draws a feature: `dot` is the ringed disc with the label beside it; `callout` is a small dot at the position with the label in a pill whose tail points at it. */
export type LiveMarker = 'dot' | 'callout'

export interface MapLiveSource {
  type: 'live'
  /** The last positions the page read; replace the array on every update. The component never fetches or polls. */
  features: readonly MapFeatureInput[]
  /**
   * Default `dot`. With `callout` every feature always draws its dot, on top of every static layer. A pill is placed
   * only where it covers no pin of any layer and no dot of any callout layer; one without room is left out, a feature
   * without a `label` gets none, and no bearing arrow is drawn. The pins keep their placement and visibility in every
   * clustering strategy; beside a callout layer they hide the basemap's labels beneath them.
   */
  marker?: LiveMarker
  /** With `callout`: the zoom from which pills are drawn; below it only dots. Default 12. */
  calloutMinZoom?: number
}

export type MapLayerSource = MapTilesSource | MapFeaturesSource | MapLiveSource

/** How a layer draws its places, over the map's `marker`: what a pin holds in place of the layer's letter. */
export interface MapLayerMarker {
  /**
   * A symbol drawn in the disc in place of the letter, and in a cluster of this layer's places above the count: `stop` is a round
   * sign on a post, `station` a gabled building. The disc keeps the layer's colour, so a layer that draws the same data as another
   * (the stops of a route layer) gives itself its own `color`. A symbol replaces `initial`, and in a merged cluster it stands in
   * the layer's band beside the count. Lines and areas draw no pin and ignore it.
   */
  symbol?: MapSymbol
}

/** One thing the user can switch on and off: a distribution, a dataset's merged preview, a GeoJSON set, a live feed. */
export interface MapLayerSpec {
  /** Stable identifier. */
  id: string
  /** Name in the content language: rail, legend, letter. */
  title: string
  /** What sets the layer's colour and letter; defaults to `id`. Layers may share a kind. */
  kind?: string
  /** Colour token name or CSS colour, over the one `kinds` gives the kind. */
  color?: string
  /** Letter in the disc; defaults to the first letter of `title`. */
  initial?: string
  /** What the pins hold in place of the letter; see `MapLayerMarker`. */
  marker?: MapLayerMarker
  description?: string
  recordCount?: number
  /** Sub-layers a rail groups under this one. A layer with children and no source draws nothing itself; its children do. */
  children?: MapLayerSpec[]
  /** Opaque object the page wants back in every event and slot; the component never reads it. */
  meta?: unknown
  /** Text the page shows beside the layer, such as "updated 12 s ago". */
  status?: string
  source?: MapLayerSource
}

export type ClusterStrategy = 'per-layer' | 'per-layer-hide' | 'merged'

export interface MapClustering {
  /** How layers cluster. Default `merged` with two or more layers on, `per-layer` with one. */
  strategy?: ClusterStrategy
  /** Pixels within which points merge. Default: 103 for one layer, derived from the tallest pin as soon as two are on. */
  radius?: number
  /** Factor on the diagonal of the tallest pin that sets the derived radius. Default 1.3. */
  radiusMargin?: number
  /** Last zoom that clusters: 16 for tiles, 14 for client data by default. */
  maxZoom?: number
  /** Layers that get a band in a banded pin; the others share one grey "+N" band. Default 4. */
  maxBands?: number
  /** Height of a band in pin units. Default 13, with 10 px text. */
  bandHeight?: number
}

export type MarkerShape = 'pin' | 'compact' | 'dot'

export interface MapMarker {
  /** `pin` is today's 69 x 76 pin and the default. */
  shape?: MarkerShape
  /** Scale on the shape's own size. */
  size?: number
}

/** A set of features that belong together (MAP-210). */
export interface MapGroup {
  id: string
  /** Feature id of the centre; absent: the first child. */
  parent?: string
  children: string[]
}

export type MapGrouping = (features: readonly MapLayerFeature[]) => MapGroup[]

export interface MapFeatureStyle {
  color?: string
  state?: MapFeatureState
  /** Text beside the marker; live layers draw it. */
  label?: string
  /** Degrees clockwise from north; live layers draw an arrow. */
  bearing?: number
}

export type MapSelectSource = 'pointer' | 'keyboard' | 'list' | 'api'

export interface MapSelectEvent {
  feature: MapLayerFeature
  /** The layer object the page passed in, `meta` included; undefined for places a legacy `points` or `features` prop added. */
  layer: MapLayerSpec | undefined
  source: MapSelectSource
}

export interface MapHoverEvent {
  /** The feature under the pointer, undefined when it leaves. */
  feature: MapLayerFeature | undefined
  layer: MapLayerSpec | undefined
}

/** One thing in view, as `featuresInView()` reports it: a record, or a cluster of records with a count. */
export interface MapInView {
  /** The selection key, `<layerId>:<id>` with layers. Absent for a cluster. */
  key?: string
  layerId?: string
  /** The source's record id; on a tile layer the tile feature's id unless `recordIdProperty` names another. Absent for a cluster. */
  id?: string
  title: string
  type: 'point' | 'cluster' | 'line' | 'polygon' | 'group'
  /** Records a cluster stands for; 1 otherwise. */
  count: number
  position: Position
  /** Pixels from the map's top left. */
  screen: { x: number; y: number }
  /** The pixels the marker covers, for a test of overlap. */
  box: { x: number; y: number; width: number; height: number }
}

export interface MapClearEvent {
  previous: MapLayerFeature | undefined
}

/** What an area action needs about a cluster, a group, a drawn area or the view (MAP-311). */
export interface MapAreaContext {
  count: number
  bbox: Bbox
  /** Convex hull of the members when known, else the grid cell of the cluster. */
  shape: PolygonGeometry
  center: Position
}

export interface MapClusterEvent extends MapAreaContext {
  layer: MapLayerSpec | undefined
  /** How many of the cluster's places each layer holds, when known. */
  layerCounts?: Record<string, number>
  /** The cluster's places that are known: the source's record ids and the layer each is on. */
  members?: Array<{ id: string; title: string; layerId?: string }>
  zoom: number
}

export interface MapGroupEvent extends MapAreaContext {
  group: MapGroup
  members: MapLayerFeature[]
  parent?: MapLayerFeature
}

export interface MapStateEvent {
  center: Position
  zoom: number
  bounds: Bbox
  selected: string | undefined
  /** Ids of the layers switched on. */
  layers: string[]
}

export interface MapErrorEvent {
  code: 'selection-not-found' | 'layer-failed' | 'shape-invalid' | 'live-invalid' | 'data-ignored'
  layerId?: string
  message: string
}

export const defaultCalloutMinZoom = 12

export const defaultTileProperties: MapTileProperties = { cluster: 'cluster', count: 'count', members: 'members', counts: 'counts', key: 'key' }

/** The layers that draw something: children flattened in, a parent without a source dropped. */
export function leafLayers(layers: readonly MapLayerSpec[]): MapLayerSpec[] {
  return layers.flatMap((layer) => [...(layer.source ? [layer] : []), ...leafLayers(layer.children ?? [])])
}

/** Every layer of the tree, parents included, in order. */
export function allLayers(layers: readonly MapLayerSpec[]): MapLayerSpec[] {
  return layers.flatMap((layer) => [layer, ...allLayers(layer.children ?? [])])
}
