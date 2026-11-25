// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// MapLibre layer specifications of MapView: pins and clusters as symbol layers, lines and areas as
// line and fill layers. Selection and focus of shapes go through `feature-state`, so changing them
// repaints without touching the data.
import type { LayerSpecification } from 'maplibre-gl'
import { bandsImageId } from './bandImage'
import type { MapTileProperties } from './contract'
import { defaultTileProperties } from './contract'
import { pinImageId } from './pinImage'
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
  /** Hide the marker that collides with one drawn before it, instead of letting them overlap. */
  hideOverlap?: boolean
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
  return ['all', geometryIs(pointTypes), ['any', ['has', 'point_count'], ['==', ['get', cluster], true], ['==', ['get', cluster], 'true'], ['>', ['to-number', ['get', count], 1], 1]]]
}

const countOf = (context: LayerContext): Expression => ['coalesce', ['get', 'point_count'], ['to-number', ['get', propsOf(context).count], 1]]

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
  const single: Expression = ['concat', marker?.shape === 'dot' ? 'dot|' : 'pin|', stateOf, '|', color, '|', initial, '|', ['case', isCluster(context), countText(context), '1']]
  if (state === 'active' || marker?.shape === 'dot') return single
  if (context.bands) {
    const counts = Array.from({ length: context.bands.layers }, (_, i) => ['to-string', ['coalesce', ['get', `n${i}`], 0]])
    const joined = counts.flatMap((count, i) => (i ? [',', count] : [count]))
    return ['case', ['has', 'point_count'], ['concat', 'bands|', context.bands.setKey, '|', ...joined], single]
  }
  if (context.tileBandsKey) {
    return ['case', ['all', isCluster(context), ['has', propsOf(context).counts]], ['concat', 'bandsjson|', context.tileBandsKey, '|', ['to-string', ['get', propsOf(context).counts]]], single]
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

/** Layout of a pin symbol; the pin hangs from its tip (the image's bottom edge lies 8 px under the coordinate), a dot is centred. */
function markerLayout(context: LayerContext) {
  const dot = context.marker?.shape === 'dot'
  return {
    'icon-anchor': dot ? 'center' : 'bottom',
    'icon-offset': dot ? [0, 0] : [0, 8],
    'icon-size': markerScale(context.marker),
    'icon-allow-overlap': !context.hideOverlap,
    'icon-ignore-placement': !context.hideOverlap,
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

export function pinLayer(context: LayerContext): LayerSpecification {
  return symbol(layerIds(context).pins, context, geometryIs(pointTypes), iconImage(context, 'normal'))
}

export function activeFilter(context: LayerContext, id: string | undefined): Expression {
  if (id === undefined) return ['==', ['geometry-type'], 'None']
  return ['all', geometryIs(pointTypes), ['has', context.idProperty], ['==', ['to-string', ['get', context.idProperty]], id]]
}

export function activePinLayer(context: LayerContext, id: string | undefined): LayerSpecification {
  return symbol(layerIds(context).active, context, activeFilter(context, id), iconImage(context, 'active'))
}

export function shapeColor(context: LayerContext): Expression {
  const { look, palette } = context
  const own: Expression = look ? (look.keys?.length ? byKey(context, (entry) => entry.shape || palette.neutral, look.shape || palette.neutral) : look.shape || palette.neutral) : ['coalesce', ['get', 'color'], palette.neutral]
  return ['case', featureState('focused'), palette.focus, isDimmed(context), palette.dimmed, own]
}

function lineWidth(base: number, focused: number, selected: number): Expression {
  return ['case', featureState('selected'), selected, featureState('focused'), focused, base]
}

/**
 * Areas in their own colour at a light fill, outlined; lines with round caps that widen from zoom
 * 10 to 16. Selected and focused shapes are thicker, and the focused one takes the focus colour.
 */
export function shapeLayers(context: LayerContext): LayerSpecification[] {
  const ids = layerIds(context)
  const base = { source: context.source, ...(context.sourceLayer ? { 'source-layer': context.sourceLayer } : {}) }
  const color = shapeColor(context)
  return [
    {
      id: ids.fill,
      type: 'fill',
      ...base,
      filter: keyFilter(context, geometryIs(polygonTypes)),
      paint: { 'fill-color': color, 'fill-opacity': ['case', featureState('selected'), 0.5, 0.1] },
    },
    {
      id: ids.outline,
      type: 'line',
      ...base,
      filter: keyFilter(context, geometryIs(polygonTypes)),
      layout: { 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': lineWidth(2, 4, 5) },
    },
    {
      id: ids.line,
      type: 'line',
      ...base,
      filter: keyFilter(context, geometryIs(lineTypes)),
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': color,
        'line-width': ['interpolate', ['linear'], ['zoom'], 10, lineWidth(3, 5, 6), 16, lineWidth(5, 8, 10)],
      },
    },
  ] as unknown as LayerSpecification[]
}

export const focusSource = 'mapview-focus'
export const focusLayer = 'mapview-focus-ring'

/** Image name of the focus outline of a pin that is `extra` units taller than today's. */
export const ringImageName = (extra: number) => (extra > 0 ? `ring|${extra}` : pinImageId({ state: 'ring', color: '', initial: '', count: '' }))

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
export const liveImage = (state: string, color: string, initial: string) => `dot|${state}|${color}|${initial}|`
export const arrowImage = (color: string) => `arrow|${color}`

export interface LiveContext {
  id: string
  source: string
  color: string
  initial: string
  palette: LayerPalette
  /** Whether the source clusters (above 300 features, MAP-502). */
  clustered: boolean
}

// The label is drawn from the basemap's glyphs; this is the font of the default Positron style.
const glyphFont = ['Noto Sans Regular']

/** A live layer: bearing arrows under discs with the layer's letter, the client's label beside each, and cluster pins above 300 features. */
export function liveLayerSpecs(live: LiveContext): LayerSpecification[] {
  const hasBearing: Expression = ['has', 'bearing']
  const notCluster: Expression = ['!', ['has', 'point_count']]
  const state: Expression = ['case', ['==', ['get', 'state'], 'dimmed'], 'dim', ['==', ['get', 'state'], 'stale'], 'dim', 'normal']
  const color: Expression = ['coalesce', ['get', 'color'], live.color]
  const specs: unknown[] = [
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
        'icon-image': ['concat', 'dot|', state, '|', color, '|', live.initial, '|'],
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
    specs.push({
      id: `${live.id}|cluster`,
      type: 'symbol',
      source: live.source,
      filter: ['has', 'point_count'],
      layout: {
        'icon-image': ['concat', 'pin|normal|', live.color, '|', live.initial, '|', countText({ source: live.source, idProperty: 'id', palette: live.palette })],
        'icon-anchor': 'bottom',
        'icon-offset': [0, 8],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
      },
    })
  }
  return specs as LayerSpecification[]
}
