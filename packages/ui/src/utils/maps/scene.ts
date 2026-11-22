// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// What MapView puts on a MapLibre map: client data in two GeoJSON sources (points, which cluster,
// and shapes), tile sources as they come, and symbol, line and fill layers over them. Everything
// that has to be looked at or asked for goes through here, so the component never touches a layer.
import type { GeoJSONSource, Map as MapLibreMap, MapGeoJSONFeature } from 'maplibre-gl'
import type { MapFeature, MapKinds, MapPoint, MapShape } from '../../components/maps/MapView/MapView.vue'
import { collectionsOf } from './features'
import type { KindLook, SceneFeature } from './features'
import { flattenPositions, bboxOfPositions, centerOfBbox } from './geo'
import { activeFilter, activePinLayer, focusLayer, focusSource, iconImage, layerIds, pinLayer, ringLayer, shapeColor, shapeLayers } from './layers'
import type { LayerContext, LayerPalette } from './layers'
import { pinColorOf, shapeColorOf } from './kinds'
import { drawPin, parsePinImageId, pinTheme } from './pinImage'
import type { PinTheme } from './pinImage'
import { countOf, isClusterFeature, labelOf, membersOf, recordOf, withClustering } from './tiles'
import type { TileClustering, TileMember } from './tiles'
import type { MapShapeGeometry, Position } from './types'

export const CLUSTER_MAX_ZOOM = 14

const POINTS = 'mapview-points'
const SHAPES = 'mapview-shapes'

export interface TileSpec {
  id: string
  url: string
  layers: string[]
  minzoom?: number
  maxzoom?: number
  kind?: string
  initial?: string
  idProperty: string
  labelProperty?: string
  clustering?: TileClustering | false
}

export interface SceneOptions {
  features: readonly SceneFeature[]
  /** Whether the points of `features` merge into clusters. */
  clustering: boolean
  clusterRadius: number
  tiles: readonly TileSpec[]
  /** The page's colour and letter per kind. */
  kinds?: MapKinds
  /** Kind of the selected place, which greys out the others. */
  activeKind?: string
  activeId?: string
  /** Whether pins and shapes react to the pointer; off under a drawing tool, which owns the clicks. */
  interactive: boolean
}

export type ItemType = 'point' | 'cluster' | 'line' | 'polygon'

/** One thing the map shows, as the keyboard, the list and the detail panel see it. */
export interface SceneItem {
  key: string
  type: ItemType
  sourceId: string
  sourceLayer?: string
  /** Whether it comes from a tile source rather than from the caller's features. */
  tiles: boolean
  /** Absent for clusters, which have no identity of their own. */
  id?: string
  label: string
  lng: number
  lat: number
  count: number
  clusterId?: number
  /** Members a tile cluster listed; a client cluster's are fetched with `clusterLeaves`. */
  members?: TileMember[]
  /** The feature behind a point or shape; for tiles one made from the tile's attributes. */
  feature?: MapFeature
}

interface StateTarget {
  source: string
  sourceLayer?: string
  id: string
}

export interface SceneCallbacks {
  pick: (item: SceneItem) => void
  hover: (item: SceneItem | undefined) => void
}

type FeatureState = 'selected' | 'focused'

const text = (value: unknown) => (typeof value === 'string' && value ? value : typeof value === 'number' ? String(value) : undefined)

export function createScene(map: MapLibreMap, options: () => SceneOptions, callbacks: SceneCallbacks, root: Element) {
  let installed = false
  let clusteringInstalled: string | undefined
  let tilesInstalled = ''
  let byId = new Map<string, SceneFeature>()
  let contexts: Array<{ context: LayerContext; kind: 'points' | 'shapes' | 'tiles'; tile?: TileSpec }> = []
  const marked: Record<FeatureState, StateTarget | undefined> = { selected: undefined, focused: undefined }
  let theme: PinTheme = pinTheme(root)
  let hoverFrame = 0

  const palette = (): LayerPalette => ({
    ink: theme.ink,
    neutral: theme.neutral,
    dimmed: theme.dimmed,
    focus: theme.focus,
  })

  const ratio = () => Math.max(2, Math.ceil(typeof window === 'undefined' ? 2 : window.devicePixelRatio || 2))

  map.setMissingStyleImageResolver(async (id) => {
    const spec = parsePinImageId(id)
    if (!spec || map.hasImage(id)) return
    try {
      await document.fonts?.load(`700 18px ${theme.font}`)
    } catch {
      // The pin is drawn with the fallback font.
    }
    const pixels = drawPin(spec, theme, ratio())
    if (pixels && !map.hasImage(id)) map.addImage(id, pixels, { pixelRatio: ratio() })
  })

  const looksOf = (kinds: MapKinds | undefined): KindLook => {
    const pins = new Map<string, string>()
    const shapes = new Map<string, string>()
    const memo = (cache: Map<string, string>, kind: string, make: () => string) => cache.get(kind) ?? (cache.set(kind, make()), cache.get(kind)!)
    return {
      pin: (kind) => memo(pins, kind, () => pinColorOf(kind, kinds, root)),
      shape: (kind) => memo(shapes, kind, () => shapeColorOf(kind, kinds, root)),
      initial: (kind) => kinds?.[kind]?.initial,
    }
  }

  function contextsFor(current: SceneOptions) {
    const looks = looksOf(current.kinds)
    const base = { palette: palette(), activeKind: current.activeKind, idProperty: 'id' }
    const list: typeof contexts = [
      { kind: 'shapes', context: { ...base, source: SHAPES } },
      { kind: 'points', context: { ...base, source: POINTS } },
    ]
    for (const tile of current.tiles) {
      for (const sourceLayer of tile.layers) {
        const look = { color: tile.kind ? looks.pin(tile.kind) : '', shape: tile.kind ? looks.shape(tile.kind) : '', initial: tile.initial ?? (tile.kind ? looks.initial(tile.kind) : undefined) ?? '', kind: tile.kind }
        list.push({ kind: 'tiles', tile, context: { ...base, source: tile.id, sourceLayer, idProperty: tile.idProperty, look } })
      }
    }
    return list
  }

  const clusteringOf = (current: SceneOptions) => `${current.clustering}|${current.clusterRadius}`

  function tilesSignature(current: SceneOptions) {
    return JSON.stringify([current.tiles, current.kinds])
  }

  function clear() {
    const ids = [focusLayer]
    for (const { context } of contexts) ids.push(...Object.values(layerIds(context)))
    for (const id of ids) if (map.getLayer(id)) map.removeLayer(id)
    for (const id of new Set([focusSource, ...contexts.map(({ context }) => context.source)])) if (map.getSource(id)) map.removeSource(id)
  }

  /** Builds the sources and layers; called on every style load, and when the clustering or the tile sources change. */
  function install() {
    clear()
    theme = pinTheme(root)
    const current = options()
    contexts = contextsFor(current)
    clusteringInstalled = clusteringOf(current)
    tilesInstalled = tilesSignature(current)
    byId = new Map(current.features.map((feature) => [feature.id, feature]))
    const data = collectionsOf(current.features, looksOf(current.kinds))
    map.addSource(POINTS, {
      type: 'geojson',
      data: data.points,
      promoteId: 'id',
      cluster: current.clustering,
      clusterRadius: current.clusterRadius,
      clusterMaxZoom: CLUSTER_MAX_ZOOM,
    })
    map.addSource(SHAPES, { type: 'geojson', data: data.shapes, promoteId: 'id' })
    for (const tile of current.tiles) {
      map.addSource(tile.id, {
        type: 'vector',
        tiles: [withClustering(tile.url, tile.clustering ?? {})],
        minzoom: tile.minzoom,
        maxzoom: tile.maxzoom,
        promoteId: tile.idProperty,
      })
    }
    for (const { context, kind } of contexts) if (kind !== 'points') for (const layer of shapeLayers(context)) map.addLayer(layer)
    for (const { context, kind } of contexts) if (kind !== 'shapes') map.addLayer(pinLayer(context))
    for (const { context, kind } of contexts) if (kind !== 'shapes') map.addLayer(activePinLayer(context, current.activeId))
    map.addSource(focusSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    map.addLayer(ringLayer())
    installed = true
    for (const which of ['selected', 'focused'] as const) {
      const ref = marked[which]
      marked[which] = undefined
      mark(which, ref)
    }
  }

  /** Brings the layers in line with the options: new data, a changed clustering or tile list, another selection. */
  function sync() {
    if (!installed) return
    const current = options()
    if (clusteringInstalled !== clusteringOf(current) || tilesInstalled !== tilesSignature(current)) return install()
    byId = new Map(current.features.map((feature) => [feature.id, feature]))
    const data = collectionsOf(current.features, looksOf(current.kinds))
    ;(map.getSource(POINTS) as GeoJSONSource).setData(data.points)
    ;(map.getSource(SHAPES) as GeoJSONSource).setData(data.shapes)
    look()
  }

  /** Repaints for the selected place: the pin on top, the greying of other kinds. */
  function look() {
    if (!installed) return
    const current = options()
    for (const { context, kind } of contexts) {
      context.activeKind = current.activeKind
      const ids = layerIds(context)
      if (kind !== 'shapes') {
        map.setLayoutProperty(ids.pins, 'icon-image', iconImage(context, 'normal') as never)
        map.setFilter(ids.active, activeFilter(context, current.activeId) as never)
      }
      if (kind !== 'points') {
        const color = shapeColor(context) as never
        for (const id of [ids.fill, ids.outline, ids.line]) map.setPaintProperty(id, id === ids.fill ? 'fill-color' : 'line-color', color)
      }
    }
  }

  function mark(which: FeatureState, ref: StateTarget | undefined) {
    const previous = marked[which]
    if (previous && installed) {
      try {
        map.setFeatureState(previous, { [which]: false })
      } catch {
        // The source is gone with a style reload.
      }
    }
    marked[which] = ref
    if (ref && installed) {
      try {
        map.setFeatureState(ref, { [which]: true })
      } catch {
        // The source is not loaded yet; `install` marks it again.
      }
    }
  }

  const isShapeType = (type: ItemType) => type === 'line' || type === 'polygon'

  /** Draws the shape with this id (or a tile shape, given its item) as selected; anything else clears it. */
  function markSelected(id: string | undefined, item?: SceneItem) {
    const own = id === undefined ? undefined : byId.get(id)
    if (own?.isShape) return mark('selected', { source: SHAPES, id: own.id })
    mark('selected', id !== undefined && item?.id === id && isShapeType(item.type) ? { source: item.sourceId, sourceLayer: item.sourceLayer, id } : undefined)
  }

  /** Draws a shape as focused; pins are focused through `ring`. */
  function markFocused(item: SceneItem | undefined) {
    mark('focused', item?.id !== undefined && isShapeType(item.type) ? { source: item.sourceId, sourceLayer: item.sourceLayer, id: item.id } : undefined)
  }

  function ring(position: Position | undefined) {
    const source = map.getSource(focusSource) as GeoJSONSource | undefined
    source?.setData({
      type: 'FeatureCollection',
      features: position ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: position } }] : [],
    })
  }

  function entryOf(sourceId: string) {
    return contexts.find(({ context }) => context.source === sourceId)
  }

  function tileItem(feature: MapGeoJSONFeature, tile: TileSpec): SceneItem | undefined {
    const properties = (feature.properties ?? {}) as Record<string, unknown>
    const record = recordOf(properties)
    const id = text(properties[tile.idProperty]) ?? ''
    const geometry = feature.geometry
    const positions = flattenPositions((geometry as { coordinates: unknown }).coordinates)
    const bbox = bboxOfPositions(positions)
    if (!bbox) return undefined
    const [lng, lat] = geometry.type === 'Point' ? positions[0]! : centerOfBbox(bbox)
    const base = { sourceId: tile.id, sourceLayer: feature.sourceLayer, lng, lat, tiles: true }
    if (geometry.type === 'Point' || geometry.type === 'MultiPoint') {
      if (isClusterFeature(properties)) {
        return { ...base, key: `c:${tile.id}:${lng.toFixed(5)},${lat.toFixed(5)}`, type: 'cluster', label: '', count: countOf(properties), members: membersOf(properties, tile.labelProperty, tile.idProperty) }
      }
      const label = labelOf(record, tile.labelProperty, tile.idProperty) || id
      const point: MapPoint = { id, lng, lat, label, kind: tile.kind, initial: tile.initial, properties: record }
      return { ...base, key: `p:${tile.id}:${id}:${lng.toFixed(5)},${lat.toFixed(5)}`, type: 'point', id, label, count: 1, feature: point }
    }
    const label = labelOf(record, tile.labelProperty, tile.idProperty) || id
    const shape: MapShape = { id, label, kind: tile.kind, geometry: geometry as unknown as MapShapeGeometry, properties: record }
    return { ...base, key: `s:${tile.id}:${id}`, type: geometry.type.includes('Line') ? 'line' : 'polygon', id, label, count: 1, feature: shape }
  }

  function itemOf(feature: MapGeoJSONFeature): SceneItem | undefined {
    const entry = entryOf(feature.source)
    if (!entry) return undefined
    if (entry.kind === 'tiles') return tileItem(feature, entry.tile!)
    const properties = (feature.properties ?? {}) as Record<string, unknown>
    if (entry.kind === 'points') {
      const [lng, lat] = (feature.geometry as unknown as { coordinates: Position }).coordinates
      if (properties.cluster === true) {
        return { key: `c:${properties.cluster_id}`, type: 'cluster', sourceId: POINTS, tiles: false, label: '', lng, lat, count: Number(properties.point_count), clusterId: Number(properties.cluster_id) }
      }
      const found = byId.get(String(properties.id))
      return found && { key: `p:${found.id}`, type: 'point', sourceId: POINTS, tiles: false, id: found.id, label: found.label, lng, lat, count: 1, feature: found.source }
    }
    const found = byId.get(String(properties.id))
    if (!found) return undefined
    const [lng, lat] = found.position
    return { key: `s:${found.id}`, type: feature.geometry.type.includes('Line') ? 'line' : 'polygon', sourceId: SHAPES, tiles: false, id: found.id, label: found.label, lng, lat, count: 1, feature: found.source }
  }

  const pinLayerIds = () => contexts.filter(({ kind }) => kind !== 'shapes').map(({ context }) => layerIds(context).pins)
  const shapeLayerIds = () =>
    contexts
      .filter(({ kind }) => kind !== 'points')
      .flatMap(({ context }) => {
        const ids = layerIds(context)
        return [ids.fill, ids.outline, ids.line]
      })

  function query(layers: string[], box?: [[number, number], [number, number]]) {
    const existing = layers.filter((id) => map.getLayer(id))
    if (!existing.length) return []
    return box ? map.queryRenderedFeatures(box, { layers: existing }) : map.queryRenderedFeatures({ layers: existing })
  }

  function collect(features: MapGeoJSONFeature[], into: Map<string, SceneItem>) {
    for (const feature of features) {
      const item = itemOf(feature)
      if (item && !into.has(item.key)) into.set(item.key, item)
    }
  }

  /** Every pin, cluster and shape drawn in the viewport, once each. */
  function inView(): SceneItem[] {
    if (!installed) return []
    const items = new Map<string, SceneItem>()
    collect(query(pinLayerIds()), items)
    collect(query(shapeLayerIds()), items)
    const canvas = map.getCanvas()
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    return [...items.values()].filter((item) => {
      const { x, y } = map.project([item.lng, item.lat])
      return x >= 0 && y >= 0 && x <= width && y <= height
    })
  }

  function itemsAt(x: number, y: number, slack = 5): SceneItem[] {
    if (!installed) return []
    const items = new Map<string, SceneItem>()
    collect(query(pinLayerIds(), [[x, y], [x, y]]), items)
    const pins = [...items.values()]
    if (pins.length) return pins
    collect(query(shapeLayerIds(), [[x - slack, y - slack], [x + slack, y + slack]]), items)
    return [...items.values()]
  }

  const onClick = (event: { point: { x: number; y: number }; originalEvent: { target: EventTarget | null } }) => {
    if (!options().interactive || event.originalEvent.target !== map.getCanvas()) return
    const item = itemsAt(event.point.x, event.point.y)[0]
    if (item) callbacks.pick(item)
  }

  const onMove = (event: { point: { x: number; y: number } }) => {
    if (hoverFrame || !options().interactive) return
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0
      const item = itemsAt(event.point.x, event.point.y)[0]
      map.getCanvas().style.cursor = item ? 'pointer' : ''
      callbacks.hover(item?.type === 'point' ? item : undefined)
    })
  }

  map.on('click', onClick)
  map.on('mousemove', onMove)
  map.on('mouseout', () => callbacks.hover(undefined))

  async function clusterLeaves(clusterId: number, limit: number, offset: number): Promise<string[]> {
    const source = map.getSource(POINTS) as GeoJSONSource | undefined
    const leaves = (await source?.getClusterLeaves(clusterId, limit, offset)) ?? []
    return leaves.map((leaf) => String(leaf.properties?.id))
  }

  async function clusterZoom(item: SceneItem): Promise<number> {
    const source = map.getSource(POINTS) as GeoJSONSource | undefined
    if (item.clusterId !== undefined && item.sourceId === POINTS && source) return source.getClusterExpansionZoom(item.clusterId)
    return map.getZoom() + 2
  }

  function destroy() {
    if (hoverFrame) cancelAnimationFrame(hoverFrame)
    hoverFrame = 0
    map.off('click', onClick)
    map.off('mousemove', onMove)
  }

  return { install, sync, look, markSelected, markFocused, ring, inView, itemsAt, clusterLeaves, clusterZoom, destroy, lookup: (id: string) => byId.get(id) }
}

export type Scene = ReturnType<typeof createScene>
