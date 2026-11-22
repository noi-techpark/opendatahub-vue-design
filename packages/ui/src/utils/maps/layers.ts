// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// MapLibre layer specifications of MapView: pins and clusters as symbol layers, lines and areas as
// line and fill layers. Selection and focus of shapes go through `feature-state`, so changing them
// repaints without touching the data.
import type { LayerSpecification } from 'maplibre-gl'
import { countOffset, pinImageId, pinOffset } from './pinImage'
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
}

const pointTypes = ['Point', 'MultiPoint']
const lineTypes = ['LineString', 'MultiLineString']
const polygonTypes = ['Polygon', 'MultiPolygon']

const geometryIs = (types: string[]): Expression => ['in', ['geometry-type'], ['literal', types]]
const featureState = (name: 'selected' | 'focused'): Expression => ['boolean', ['feature-state', name], false]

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

/** Expression for a symbol layer's `icon-image`, naming the image `pinImageId` would. */
export function iconImage(context: LayerContext, state: 'normal' | 'active'): Expression {
  const { look } = context
  const stateOf: Expression = state === 'active' ? 'active' : ['case', isDimmed(context), 'dim', 'normal']
  const color: Expression = look ? look.color : ['coalesce', ['get', 'color'], '']
  const initial: Expression = look ? look.initial : ['coalesce', ['get', 'initial'], '']
  return ['concat', 'pin|', stateOf, '|', color, '|', initial, '|', ['case', isCluster, '', '1']]
}

// A single place has its 1 drawn into the pin image: a text layer draws after all icons, so the numbers of covered pins would show through the ones on top.
const isCluster: Expression = ['any', ['has', 'point_count'], ['==', ['get', 'cluster'], true], ['>', ['to-number', ['get', 'count'], 1], 1]]
const countText: Expression = ['case', isCluster, ['to-string', ['coalesce', ['get', 'point_count_abbreviated'], ['get', 'count'], 1]], '']

// The count is drawn from the basemap's glyphs; this is the font of the default Positron style.
const glyphFont = ['Noto Sans Regular']

function symbol(id: string, context: LayerContext, filter: Expression, image: Expression): LayerSpecification {
  return {
    id,
    type: 'symbol',
    source: context.source,
    ...(context.sourceLayer ? { 'source-layer': context.sourceLayer } : {}),
    filter,
    layout: {
      'icon-image': image,
      'icon-anchor': 'center',
      'icon-offset': pinOffset,
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
      'text-field': countText,
      'text-font': glyphFont,
      'text-size': 10,
      'text-offset': countOffset,
      'text-allow-overlap': true,
      'text-ignore-placement': true,
      'text-optional': true,
    },
    paint: { 'text-color': context.palette.ink },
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
  const own: Expression = look ? look.shape || palette.neutral : ['coalesce', ['get', 'color'], palette.neutral]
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
      filter: geometryIs(polygonTypes),
      paint: { 'fill-color': color, 'fill-opacity': ['case', featureState('selected'), 0.5, 0.1] },
    },
    {
      id: ids.outline,
      type: 'line',
      ...base,
      filter: geometryIs(polygonTypes),
      layout: { 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': lineWidth(2, 4, 5) },
    },
    {
      id: ids.line,
      type: 'line',
      ...base,
      filter: geometryIs(lineTypes),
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

/** The focus outline, laid over whichever pin or cluster has keyboard focus. */
export function ringLayer(): LayerSpecification {
  const ring: PinSpec = { state: 'ring', color: '', initial: '', count: '' }
  return {
    id: focusLayer,
    type: 'symbol',
    source: focusSource,
    layout: {
      'icon-image': pinImageId(ring),
      'icon-anchor': 'center',
      'icon-offset': pinOffset,
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
    },
  } as unknown as LayerSpecification
}
