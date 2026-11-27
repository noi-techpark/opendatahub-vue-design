// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// MapLibre layer specifications of MapView: pins and clusters as symbol layers, lines and areas as
// line and fill layers. Selection and focus of shapes go through `feature-state`, so changing them
// repaints without touching the data.
import type { LayerSpecification } from 'maplibre-gl'
import { MAX_COUNTS } from './bandImage'
import type { MapTileProperties } from './contract'
import { defaultTileProperties } from './contract'
import { callout, dotRingImageId, pinImageId } from './pinImage'
import type { PinSpec } from './pinImage'

type Expression = unknown[] | string | number | boolean

export interface LayerPalette {
  ink: string
  neutral: string
  dimmed: string
  focus: string
}

/** What a tile source looks like as a whole: its features carry no colour or kind of their own. */
export interface SourceLook {
  /** Colour of the pins' discs; empty for the neutral token. */
  color: string
  /** Colour of lines and areas; empty for the neutral token. */
  shape: string
  initial: string
  kind?: string
  /** For a multi-key tile source: the colour and letter of each key (layer id), so a feature takes its own layer's look. */
  keys?: Array<{ key: string; color: string; shape: string; initial: string }>
}

/** The marker the pins are drawn as; only the `pin` and `compact` shapes are the image of the pin, scaled. */
export interface MarkerLook {
  shape: 'pin' | 'compact' | 'dot'
  size: number
}

/** A merged client source: its clusters carry one count per layer, `n0`, `n1`, … in the order of `layers`. */
export interface BandSource {
  setKey: string
  layers: number
}

export interface LayerContext {
  source: string
  sourceLayer?: string
  /** Property that holds a feature's id. */
  idProperty: string
  /** Set for tile sources, whose features share one look; unset for client data, where each feature carries `color`, `initial`, `kind` and `dimmed`. */
  look?: SourceLook
  /** Kind of the selected place; features of other kinds are drawn grey. */
  activeKind?: string
  palette: LayerPalette
  /** Names of the tile attributes; geo-api's by default. */
  tileProps?: MapTileProperties
  marker?: MarkerLook
  /** Set on the merged client source. */
  bands?: BandSource
  /** Set on a tile source whose clusters may carry `counts`, with the key of the set its layers are drawn from. */
  tileBandsKey?: string
  /** The look clusters of a client source take, which carry no colour of their own: the layer's, when the source holds one. */
  fallback?: { color: string; initial: string }
  /** Keys (layer ids) of a multi-key tile source that are switched on; features of other keys are not drawn. */
  visibleKeys?: string[]
  /** Features carry their own `scale`, which multiplies the marker's: the satellites of an open group. */
  scaled?: boolean
  /** Hide the marker that collides with one drawn before it, instead of letting them overlap. */
  hideOverlap?: boolean
  /** A live layer draws callouts: the pins, always drawn, still enter the collision index, so no pill is placed over them. */
  claimsPlace?: boolean
  /** Features drawn as selected besides those with the `selected` feature state: a record matched by an attribute. */
  selectedWhere?: Expression
}

const pointTypes = ['Point', 'MultiPoint']
const lineTypes = ['LineString', 'MultiLineString']
const polygonTypes = ['Polygon', 'MultiPolygon']

const geometryIs = (types: string[]): Expression => ['in', ['geometry-type'], ['literal', types]]
const featureState = (name: 'selected' | 'focused'): Expression => ['boolean', ['feature-state', name], false]

/** Features of a multi-key tile source whose key is switched off are not drawn; a cluster carries several keys and stays. */
function keyFilter(context: LayerContext, filter: Expression): Expression {
  const keys = context.look?.keys
  if (!keys?.length || !context.visibleKeys || context.visibleKeys.length === keys.length) return filter
  const key = ['to-string', ['coalesce', ['get', context.tileProps?.key ?? defaultTileProperties.key], '']]
  return ['all', filter, ['any', ['in', ',', key], ['in', key, ['literal', context.visibleKeys]]]]
}

const prefixOf = ({ source, sourceLayer }: LayerContext) => (sourceLayer ? `${source}|${sourceLayer}` : source)

/** Layer ids of a source (and source layer), in drawing order. */
export function layerIds(context: LayerContext) {
  const prefix = prefixOf(context)
  return {
    fill: `${prefix}|fill`,
    outline: `${prefix}|outline`,
    line: `${prefix}|line`,
    pins: `${prefix}|pins`,
    active: `${prefix}|pins-active`,
  }
}

function isDimmed(context: LayerContext): Expression | boolean {
  const { look, activeKind } = context
  if (look) return activeKind !== undefined && look.kind !== activeKind
  const other: Expression = activeKind === undefined ? false : ['all', ['has', 'kind'], ['!=', ['get', 'kind'], activeKind]]
  return ['any', ['==', ['get', 'dimmed'], true], other]
}

const propsOf = (context: LayerContext) => context.tileProps ?? defaultTileProperties

/** A cluster, as the source marks it: supercluster's `point_count`, or the tile's own flag or count. Only points are ever clusters (MAP-200): a flag on a line is ignored. */
function isCluster(context: LayerContext): Expression {
  const { cluster, count } = propsOf(context)
  return ['all', geometryIs(pointTypes), ['any', ['has', 'point_count'], ['==', ['get', cluster], true], ['==', ['get', cluster], 'true'], ['>', ['to-number', ['get', count], 1], 1], ['>', ['to-number', ['get', weightProperty], 1], 1]]]
}

/** The weight of a point in the client points source: 1, or the size of a closed group. A name no tile attribute is likely to have, since tile sources share the expressions. */
export const weightProperty = 'mapviewWeight'

// A cluster of weighted points sums the weight; a tile source has none and reads its own count.
const countOf = (context: LayerContext): Expression => ['coalesce', ['get', weightProperty], ['get', 'point_count'], ['to-number', ['get', propsOf(context).count], 1]]

/** The number a cluster shows: in full up to 9,999, then `12k` and `1.4M`. */
function countText(context: LayerContext): Expression {
  const n = countOf(context)
  return [
    'case',
    ['>=', n, 1000000], ['concat', ['to-string', ['/', ['round', ['/', n, 100000]], 10]], 'M'],
    ['>=', n, 10000], ['concat', ['to-string', ['round', ['/', n, 1000]]], 'k'],
    ['to-string', n],
  ]
}

const keyOf = (context: LayerContext): Expression => ['to-string', ['coalesce', ['get', propsOf(context).key], '']]
const spansKeys = (context: LayerContext): Expression => ['all', isCluster(context), ['in', ',', keyOf(context)]]

function byKey(context: LayerContext, pick: (entry: NonNullable<SourceLook['keys']>[number]) => string, fallback: string): Expression {
  const keys = context.look?.keys ?? []
  if (!keys.length) return fallback
  return ['match', keyOf(context), ...keys.flatMap((entry) => [entry.key, pick(entry)]), fallback]
}

/** Expression for a symbol layer's `icon-image`, naming the image `pinImageId` would (or the banded pin's, for a merged cluster). */
export function iconImage(context: LayerContext, state: 'normal' | 'active'): Expression {
  const { look, marker } = context
  const stateOf: Expression = state === 'active' ? 'active' : ['case', isDimmed(context), 'dim', 'normal']
  const multi = !!look?.keys?.length
  // A cluster that spans layers and says no more is the neutral pin with the total: no band, no letter.
  const color: Expression = look ? (multi ? ['case', spansKeys(context), '', byKey(context, (e) => e.color, look.color)] : look.color) : ['coalesce', ['get', 'color'], context.fallback?.color ?? '']
  const initial: Expression = look ? (multi ? ['case', spansKeys(context), '', byKey(context, (e) => e.initial, look.initial)] : look.initial) : ['coalesce', ['get', 'initial'], context.fallback?.initial ?? '']
  const single: Expression = ['concat', marker?.shape === 'dot' ? 'dot|' : marker?.shape === 'compact' ? 'cpin|' : 'pin|', stateOf, '|', color, '|', initial, '|', ['case', isCluster(context), countText(context), '1']]
  if (state === 'active' || marker?.shape === 'dot') return single
  if (context.bands) {
    const counts = Array.from({ length: context.bands.layers }, (_, i) => ['to-string', ['coalesce', ['get', `n${i}`], 0]])
    const joined = counts.flatMap((count, i) => (i ? [',', count] : [count]))
    return ['case', ['has', 'point_count'], ['concat', 'bands|', context.bands.setKey, '|', ...joined], single]
  }
  if (context.tileBandsKey) {
    const counts = propsOf(context).counts
    // A `counts` text past the cap is not put into an image name; the cluster stays the plain pin with its total.
    const usable: Expression = ['all', isCluster(context), ['has', counts], ['<', ['length', ['to-string', ['get', counts]]], MAX_COUNTS]]
    return ['case', usable, ['concat', 'bandsjson|', context.tileBandsKey, '|', ['to-string', countOf(context)], '|', ['to-string', ['get', counts]]], single]
  }
  return single
}

// Clusters and larger counts draw on top of single places, so the biggest cluster is never the one hidden.
function sortKey(context: LayerContext): Expression {
  return ['case', isCluster(context), countOf(context), 0]
}

/** Scale of the pin image: `compact` is the pin at 58 %, `size` multiplies. */
export function markerScale(marker: MarkerLook | undefined): number {
  return (marker?.shape === 'compact' ? 0.58 : 1) * (marker?.size ?? 1)
}

/** Whether a pin layer stays out of the collision index; set again on the pin layers when callouts come or go. */
export const ignoresPlacement = (context: LayerContext) => !context.hideOverlap && !context.claimsPlace

/** Layout of a pin symbol; the pin hangs from its tip (the image's bottom edge lies 8 px under the coordinate), a dot is centred. */
function markerLayout(context: LayerContext) {
  const dot = context.marker?.shape === 'dot'
  return {
    'icon-anchor': dot ? 'center' : 'bottom',
    'icon-offset': dot ? [0, 0] : [0, 8],
    'icon-size': context.scaled ? ['*', markerScale(context.marker), ['coalesce', ['get', 'scale'], 1]] : markerScale(context.marker),
    'icon-allow-overlap': !context.hideOverlap,
    'icon-ignore-placement': ignoresPlacement(context),
    'symbol-sort-key': sortKey(context),
  }
}

function symbol(id: string, context: LayerContext, filter: Expression, image: Expression): LayerSpecification {
  return {
    id,
    type: 'symbol',
    source: context.source,
    ...(context.sourceLayer ? { 'source-layer': context.sourceLayer } : {}),
    filter: keyFilter(context, filter),
    layout: { 'icon-image': image, ...markerLayout(context) },
  } as unknown as LayerSpecification
}

/** The filter of a source's pin layer; applied again when the keys switched on change. */
export const pinFilter = (context: LayerContext): Expression => keyFilter(context, geometryIs(pointTypes))
export const polygonFilter = (context: LayerContext): Expression => keyFilter(context, geometryIs(polygonTypes))
export const lineFilter = (context: LayerContext): Expression => keyFilter(context, geometryIs(lineTypes))

export function pinLayer(context: LayerContext): LayerSpecification {
  return symbol(layerIds(context).pins, context, geometryIs(pointTypes), iconImage(context, 'normal'))
}

/** The pins that match an expression, drawn as selected. */
export const activeWhere = (where: Expression): Expression => ['all', geometryIs(pointTypes), where]

/** The pins drawn as selected: the one with this id, or every one of these ids (the parts of one record). */
export function activeFilter(context: LayerContext, id: string | readonly string[] | undefined): Expression {
  if (id === undefined || (Array.isArray(id) && !id.length)) return ['==', ['geometry-type'], 'None']
  const own: Expression = ['to-string', ['get', context.idProperty]]
  return ['all', geometryIs(pointTypes), ['has', context.idProperty], typeof id === 'string' ? ['==', own, id] : ['in', own, ['literal', [...id]]]]
}

export function activePinLayer(context: LayerContext, id: string | readonly string[] | undefined): LayerSpecification {
  return symbol(layerIds(context).active, context, activeFilter(context, id), iconImage(context, 'active'))
}

export function shapeColor(context: LayerContext): Expression {
  const { look, palette } = context
  const own: Expression = look ? (look.keys?.length ? byKey(context, (entry) => entry.shape || palette.neutral, look.shape || palette.neutral) : look.shape || palette.neutral) : ['coalesce', ['get', 'color'], palette.neutral]
  return ['case', featureState('focused'), palette.focus, isDimmed(context), palette.dimmed, own]
}

const isSelected = (context: LayerContext): Expression => (context.selectedWhere === undefined ? featureState('selected') : ['any', featureState('selected'), context.selectedWhere])

function lineWidth(context: LayerContext, base: number, focused: number, selected: number): Expression {
  return ['case', isSelected(context), selected, featureState('focused'), focused, base]
}

/** The paint that marks shapes as selected, set again when `selectedWhere` changes. */
export function shapeSelection(context: LayerContext) {
  return {
    fillOpacity: ['case', isSelected(context), 0.5, 0.1] as Expression,
    outlineWidth: lineWidth(context, 2, 4, 5),
    lineWidth: ['interpolate', ['linear'], ['zoom'], 10, lineWidth(context, 3, 5, 6), 16, lineWidth(context, 5, 8, 10)] as Expression,
  }
}

/**
 * Areas in their own colour at a light fill, outlined; lines with round caps that widen from zoom
 * 10 to 16. Selected and focused shapes are thicker, and the focused one takes the focus colour.
 */
export function shapeLayers(context: LayerContext): LayerSpecification[] {
  const ids = layerIds(context)
  const base = { source: context.source, ...(context.sourceLayer ? { 'source-layer': context.sourceLayer } : {}) }
  const color = shapeColor(context)
  const selection = shapeSelection(context)
  return [
    {
      id: ids.fill,
      type: 'fill',
      ...base,
      filter: keyFilter(context, geometryIs(polygonTypes)),
      paint: { 'fill-color': color, 'fill-opacity': selection.fillOpacity },
    },
    {
      id: ids.outline,
      type: 'line',
      ...base,
      filter: keyFilter(context, geometryIs(polygonTypes)),
      layout: { 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': selection.outlineWidth },
    },
    {
      id: ids.line,
      type: 'line',
      ...base,
      filter: keyFilter(context, geometryIs(lineTypes)),
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': selection.lineWidth },
    },
  ] as unknown as LayerSpecification[]
}

export const focusSource = 'mapview-focus'
export const focusLayer = 'mapview-focus-ring'

/**
 * Empty layers that fix the drawing order, so a part of the scene (the client points, one tile
 * source, one live layer) can be rebuilt without touching the others: each part inserts its layers
 * below its anchor. From the bottom: the area, shapes, callout pills, callout obstacles, pins, the
 * selected pin, live markers, the ring. MapLibre places symbols from the top layer down, so pins
 * claim their place before the obstacles, and both before any pill.
 */
export const anchors = {
  shapes: 'mapview-anchor-shapes',
  callouts: 'mapview-anchor-callouts',
  obstacles: 'mapview-anchor-obstacles',
  pins: 'mapview-anchor-pins',
  actives: 'mapview-anchor-actives',
  live: 'mapview-anchor-live',
  focus: 'mapview-anchor-focus',
} as const

export function anchorSpecs(): LayerSpecification[] {
  return Object.values(anchors).map((id) => ({ id, type: 'symbol', source: focusSource, filter: ['==', ['geometry-type'], 'None'] })) as unknown as LayerSpecification[]
}

export const groupSource = 'mapview-groups'
export const groupLinkSource = 'mapview-group-links'
export const groupDiscLayer = 'mapview-groups|disc'
export const groupLinkLayer = 'mapview-group-links|line'

const notDisc: Expression = ['!', ['has', 'radius']]

/** The open group: a translucent disc in the centre's colour (opacity 0.2), a dashed connector to the chosen satellite, the pins of the group. */
export function groupDiscSpec(): LayerSpecification {
  return { id: groupDiscLayer, type: 'circle', source: groupSource, filter: ['has', 'radius'], paint: { 'circle-radius': ['get', 'radius'], 'circle-color': ['get', 'color'], 'circle-opacity': 0.2 } } as unknown as LayerSpecification
}

export function groupLinkSpec(palette: LayerPalette): LayerSpecification {
  return { id: groupLinkLayer, type: 'line', source: groupLinkSource, paint: { 'line-color': palette.ink, 'line-width': 2, 'line-opacity': 0.85, 'line-dasharray': [2, 2] } } as unknown as LayerSpecification
}

export function groupPinLayer(context: LayerContext): LayerSpecification {
  return symbol(layerIds(context).pins, context, ['all', geometryIs(pointTypes), notDisc], iconImage(context, 'normal'))
}

/** Image name of the focus outline of a pin that is `extra` units taller than today's. */
export const ringImageName = (extra: number, dotDiameter?: number) => (dotDiameter ? dotRingImageId(dotDiameter) : extra > 0 ? `ring|${extra}` : pinImageId({ state: 'ring', color: '', initial: '', count: '' }))

/** The focus outline, laid over whichever pin or cluster has keyboard focus. */
export function ringLayer(): LayerSpecification {
  return {
    id: focusLayer,
    type: 'symbol',
    source: focusSource,
    layout: {
      'icon-image': ringImageName(0),
      'icon-anchor': 'bottom',
      'icon-offset': [0, 8],
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
    },
  } as unknown as LayerSpecification
}

export const areaSource = 'mapview-area'
export const areaLayers = ['mapview-area-fill', 'mapview-area-outline']

/** The area a page shows (`shape`): a light fill and an outline in the focus colour. */
export function areaLayerSpecs(palette: LayerPalette): LayerSpecification[] {
  return [
    { id: areaLayers[0], type: 'fill', source: areaSource, paint: { 'fill-color': palette.focus, 'fill-opacity': 0.12 } },
    { id: areaLayers[1], type: 'line', source: areaSource, layout: { 'line-join': 'round' }, paint: { 'line-color': palette.focus, 'line-width': 2, 'line-dasharray': [2, 1] } },
  ] as unknown as LayerSpecification[]
}

/** Image names of a live layer's marker and its bearing arrow. */
export const liveImage = (state: string, color: string, initial: string) => `live|${state}|${color}|${initial}|`
export const arrowImage = (color: string) => `arrow|${color}`

export interface LiveContext {
  id: string
  source: string
  color: string
  initial: string
  palette: LayerPalette
  /** Whether the source clusters (above 300 features, MAP-502). */
  clustered: boolean
  /** Draw callouts instead of discs, with pills from this zoom on. */
  callout?: { minZoom: number }
}

// The label is drawn from the basemap's glyphs; this is the font of the default Positron style.
const glyphFont = ['Noto Sans Regular']
const glyphFontBold = ['Noto Sans Bold']

/** Ems of the 12 px pill text by which it is raised, so the tail's tip lands on the dot's centre. */
const calloutTextOffset = -0.92

const notCluster: Expression = ['!', ['has', 'point_count']]
const liveState: Expression = ['case', ['==', ['get', 'state'], 'dimmed'], 'dim', ['==', ['get', 'state'], 'stale'], 'dim', 'normal']

/**
 * The callout layers. The pills sit below every pin and the obstacles between them: MapLibre places symbols from the
 * top layer down into one collision index, so the pins of every layer, then the dots of every callout layer (invisible
 * copies that only claim their box), are placed before any pill, and a pill finds room or is left out. The visible
 * dots and clusters are drawn on top and ignore placement, so they never drop a pin of a layer that hides overlaps.
 * The pill's box leaves out its tail and the dot's is shrunk, so a pill never collides with its own dot but never
 * covers another's.
 */
function calloutSpecs(live: LiveContext, minZoom: number, color: Expression): unknown[] {
  const label: Expression = ['coalesce', ['get', 'label'], '']
  const dot: Expression = ['concat', 'cdot|', liveState, '|', color]
  return [
    {
      id: `${live.id}|callout`,
      type: 'symbol',
      source: live.source,
      minzoom: minZoom,
      filter: ['all', notCluster, ['!=', label, '']],
      layout: {
        'icon-image': ['concat', 'callout|', liveState, '|', color],
        'icon-text-fit': 'both',
        'icon-text-fit-padding': [1, 5, 1, 5],
        'icon-padding': [0, 0, -(callout.height - callout.bodyHeight + 2), 0],
        'icon-allow-overlap': false,
        'icon-ignore-placement': false,
        'text-field': label,
        'text-font': glyphFontBold,
        'text-size': 12,
        'text-anchor': 'bottom',
        'text-offset': [0, calloutTextOffset],
        'text-allow-overlap': false,
        'text-ignore-placement': false,
        'symbol-sort-key': ['length', label],
      },
      paint: { 'text-color': live.palette.ink },
    },
    {
      id: `${live.id}|obstacle`,
      type: 'symbol',
      source: live.source,
      filter: notCluster,
      layout: { 'icon-image': dot, 'icon-padding': [-2, -2, -2, -2], 'icon-allow-overlap': true, 'icon-ignore-placement': false },
      paint: { 'icon-opacity': 0 },
    },
    {
      id: `${live.id}|dot`,
      type: 'symbol',
      source: live.source,
      filter: notCluster,
      layout: { 'icon-image': dot, 'icon-allow-overlap': true, 'icon-ignore-placement': true },
    },
  ]
}

const calloutAnchors: Record<string, string> = { callout: anchors.obstacles, obstacle: anchors.pins, 'cluster-obstacle': anchors.pins }

/** The anchor a live layer is inserted below: pills and obstacles under the pins, markers above them. */
export const liveAnchorOf = (id: string) => calloutAnchors[id.slice(id.lastIndexOf('|') + 1)] ?? anchors.focus

/**
 * A live layer: bearing arrows under ringed discs with the layer's letter, the client's label beside each, and cluster
 * pins above 300 features. Every symbol ignores placement, so markers never hide one another; live layers sit above
 * every static one (MAP-008). With `callout` each feature is a dot with its label in a pill (`calloutSpecs`).
 */
export function liveLayerSpecs(live: LiveContext): LayerSpecification[] {
  const hasBearing: Expression = ['has', 'bearing']
  const color: Expression = ['coalesce', ['get', 'color'], live.color]
  const specs: unknown[] = live.callout ? calloutSpecs(live, live.callout.minZoom, color) : [
    {
      id: `${live.id}|arrow`,
      type: 'symbol',
      source: live.source,
      filter: ['all', notCluster, hasBearing],
      layout: { 'icon-image': ['concat', 'arrow|', color], 'icon-rotate': ['to-number', ['get', 'bearing'], 0], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true },
    },
    {
      id: `${live.id}|dot`,
      type: 'symbol',
      source: live.source,
      filter: notCluster,
      layout: {
        'icon-image': ['concat', 'live|', liveState, '|', color, '|', live.initial, '|'],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'text-field': ['coalesce', ['get', 'label'], ''],
        'text-font': glyphFont,
        'text-size': 11,
        'text-anchor': 'left',
        'text-offset': [1.2, 0],
        'text-optional': true,
      },
      paint: { 'text-color': live.palette.ink },
    },
  ]
  if (live.clustered) {
    const layout = {
      'icon-image': ['concat', 'pin|normal|', live.color, '|', live.initial, '|', countText({ source: live.source, idProperty: 'id', palette: live.palette })],
      'icon-anchor': 'bottom',
      'icon-offset': [0, 8],
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
    }
    specs.push({ id: `${live.id}|cluster`, type: 'symbol', source: live.source, filter: ['has', 'point_count'], layout })
    if (live.callout) specs.push({ id: `${live.id}|cluster-obstacle`, type: 'symbol', source: live.source, filter: ['has', 'point_count'], layout: { ...layout, 'icon-ignore-placement': false }, paint: { 'icon-opacity': 0 } })
  }
  return specs as LayerSpecification[]
}
