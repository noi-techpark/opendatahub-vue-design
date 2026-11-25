// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// What MapView puts on a MapLibre map: client data in GeoJSON sources (points, which cluster, and
// shapes, which never do), live layers, tile sources as they come, and symbol, line and fill layers
// over them. Everything that has to be looked at or asked for goes through here, so the component
// never touches a layer.
import type { GeoJSONSource, Map as MapLibreMap, MapGeoJSONFeature } from 'maplibre-gl'
import type { MapFeature, MapKinds, MapPoint, MapShape } from '../../components/maps/MapView/MapView.vue'
import { drawBands, drawRing, extraOf, parseBandsImageId } from './bandImage'
import type { BandSet } from './bandImage'
import type { ResolvedClustering } from './clustering'
import type { MapFeatureStyle, MapTileProperties } from './contract'
import { defaultTileProperties } from './contract'
import { collectionsOf } from './features'
import type { KindLook, SceneFeature } from './features'
import { bboxOfPositions, centerOfBbox, flattenPositions } from './geo'
import { pinColorOf, shapeColorOf } from './kinds'
import type { LayerInfo, LiveSet } from './layerModel'
import {
  activeFilter,
  activePinLayer,
  areaLayerSpecs,
  areaLayers,
  areaSource,
  focusLayer,
  focusSource,
  iconImage,
  layerIds,
  liveLayerSpecs,
  pinLayer,
  ringImageName,
  ringLayer,
  shapeColor,
  shapeLayers,
} from './layers'
import type { LayerContext, LayerPalette } from './layers'
import { drawArrow, drawDot, drawPin, parseArrowImageId, parseDotImageId, parsePinImageId, pinTheme } from './pinImage'
import type { PinTheme } from './pinImage'
import { countOf, countsOf, isClusterFeature, keysOf, labelOf, membersOf, recordOf, withClustering } from './tiles'
import type { TileClustering, TileMember } from './tiles'
import type { Bbox, MapShapeGeometry, Position } from './types'

export { CLIENT_MAX_ZOOM as CLUSTER_MAX_ZOOM } from './clustering'

const POINTS = 'mapview-points'
const SHAPES = 'mapview-shapes'
const LIVE = 'mapview-live'

/** Live layers cluster above this many features (MAP-502). */
export const LIVE_CLUSTER_ABOVE = 300

export interface TileSpec {
  /** Id of the MapLibre source. */
  id: string
  /** Id of the layer the source belongs to. */
  layerId: string
  url: string
  layers: string[]
  minzoom?: number
  maxzoom?: number
  bounds?: Bbox
  kind?: string
  initial?: string
  idProperty: string
  labelProperty?: string
  titleLangProperty?: string
  clustering?: TileClustering | false
  /** Whether the radius and last zoom are added to the URL: a layer asks for it with `serverClustering`, the older `tiles` prop always does. */
  sendClustering: boolean
  tileProps?: Partial<MapTileProperties>
  /** The layers a multi-key tile source draws, by key. */
  keys?: Array<{ id: string; kind: string; hidden: boolean }>
}

export interface SceneOptions {
  features: readonly SceneFeature[]
  /** The arrays `features` was made from; the static sources are set again only when one is new. */
  parts?: ReadonlyArray<readonly SceneFeature[]>
  live: readonly LiveSet[]
  /** Whether the points of `features` merge into clusters. */
  clustering: boolean
  clusterSettings: ResolvedClustering
  tiles: readonly TileSpec[]
  /** The layers that are on, in order. */
  layers: readonly LayerInfo[]
  /** The page's colour and letter per kind. */
  kinds?: MapKinds
  /** Kind of the selected place, which greys out the others. */
  activeKind?: string
  activeId?: string
  /** The record id the tile sources know the selected place by, which differs from `activeId` when ids are prefixed by their layer. */
  activeTileId?: string
  /** Whether pins and shapes react to the pointer; off under a drawing tool, which owns the clicks. */
  interactive: boolean
  /** The area to draw. */
  area?: GeoJSON.Geometry
  featureStyle?: (feature: SceneFeature) => MapFeatureStyle | undefined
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
  /** Id of the layer the item is on; a cluster that spans layers has none. */
  layerId?: string
  /** Absent for clusters, which have no identity of their own. */
  id?: string
  label: string
  lng: number
  lat: number
  count: number
  clusterId?: number
  /** Members a tile cluster listed; a client cluster's are fetched with `clusterLeaves`. */
  members?: TileMember[]
  /** How many places each layer holds in a cluster, when the source says. */
  layerCounts?: Record<string, number>
  /** Height beyond today's pin of the cluster's banded pin; the focus ring follows it. */
  extra?: number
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

interface Entry {
  context: LayerContext
  kind: 'points' | 'shapes' | 'tiles' | 'live'
  tile?: TileSpec
}

const text = (value: unknown) => (typeof value === 'string' && value ? value : typeof value === 'number' ? String(value) : undefined)

export function createScene(map: MapLibreMap, options: () => SceneOptions, callbacks: SceneCallbacks, root: Element) {
  let installed = false
  let installedKey: string | undefined
  let byId = new Map<string, SceneFeature>()
  let contexts: Entry[] = []
  let pointSources: Array<{ source: string; layerIds: string[] | undefined }> = []
  let bandedLayers: LayerInfo[] = []
  const bandSets = new Map<string, BandSet>()
  let version = 0
  let uploaded: { parts: ReadonlyArray<readonly SceneFeature[]> | undefined; kinds: string; style: unknown } | undefined
  const marked: Record<FeatureState, StateTarget | undefined> = { selected: undefined, focused: undefined }
  let theme: PinTheme = pinTheme(root)
  let hoverFrame = 0

  const palette = (): LayerPalette => ({ ink: theme.ink, neutral: theme.neutral, dimmed: theme.dimmed, focus: theme.focus })
  const ratio = () => Math.max(2, Math.ceil(typeof window === 'undefined' ? 2 : window.devicePixelRatio || 2))

  function imageFor(id: string): ImageData | undefined {
    const pin = parsePinImageId(id)
    if (pin) return drawPin(pin, theme, ratio())
    const dot = parseDotImageId(id)
    if (dot) return drawDot(dot, theme, ratio())
    const arrow = parseArrowImageId(id)
    if (arrow) return drawArrow(arrow.color, theme, ratio())
    if (id.startsWith('ring|')) return drawRing(Number(id.slice(5)) || 0, theme, ratio())
    const bands = parseBandsImageId(id, bandSets)
    if (!bands) return undefined
    const set = bandSets.get(id.split('|')[1]!)!
    return drawBands(bands.entries, theme, ratio(), set.maxBands, set.bandHeight)
  }

  map.setMissingStyleImageResolver(async (id) => {
    if (map.hasImage(id)) return
    try {
      await document.fonts?.load(`700 18px ${theme.font}`)
    } catch {
      // The pin is drawn with the fallback font.
    }
    const pixels = imageFor(id)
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

  /** Client layers present in the features, in the order the layers list them. */
  function clientLayers(current: SceneOptions): LayerInfo[] {
    const present = new Set(current.features.map((feature) => feature.layerId))
    const ordered = current.layers.filter((layer) => layer.source === 'features' && present.has(layer.id))
    const known = new Set(ordered.map((layer) => layer.id))
    for (const id of present) if (!known.has(id)) ordered.push({ id, kind: id, title: id, initial: '', source: 'features' })
    return ordered
  }

  const isMerged = (current: SceneOptions, layers: readonly LayerInfo[]) =>
    current.clusterSettings.strategy === 'merged' && layers.length >= 2 && current.clusterSettings.marker.shape === 'pin'

  function structureKey(current: SceneOptions) {
    const { clusterSettings: c } = current
    return JSON.stringify([
      current.clustering,
      c.strategy,
      c.radius,
      c.maxBands,
      c.bandHeight,
      c.marker,
      c.clientMaxZoom,
      clientLayers(current).map((layer) => [layer.id, layer.kind, layer.initial]),
      current.tiles,
      current.kinds,
      current.live.map(({ layerId, features }) => [layerId, features.length > LIVE_CLUSTER_ABOVE]),
    ])
  }

  function contextsFor(current: SceneOptions, looks: KindLook): Entry[] {
    const { clusterSettings: settings } = current
    const base = { palette: palette(), activeKind: current.activeKind, idProperty: 'id', marker: settings.marker, hideOverlap: settings.strategy === 'per-layer-hide' }
    const list: Entry[] = [{ kind: 'shapes', context: { ...base, source: SHAPES } }]
    const layers = clientLayers(current)
    pointSources = []
    bandedLayers = []
    bandSets.clear()
    version++
    if (isMerged(current, layers)) {
      const setKey = `s${version}`
      bandedLayers = layers
      bandSets.set(setKey, {
        layers: layers.map((layer) => ({ id: layer.id, letter: layer.initial, color: looks.pin(layer.kind) })),
        maxBands: settings.maxBands,
        bandHeight: settings.bandHeight,
      })
      pointSources.push({ source: POINTS, layerIds: undefined })
      list.push({ kind: 'points', context: { ...base, source: POINTS, bands: { setKey, layers: layers.length } } })
    } else if (settings.strategy !== 'merged' && layers.length >= 2) {
      layers.forEach((layer, index) => {
        const source = `${POINTS}-${index}`
        pointSources.push({ source, layerIds: [layer.id] })
        list.push({ kind: 'points', context: { ...base, source, fallback: { color: looks.pin(layer.kind), initial: layer.initial } } })
      })
    } else {
      const only = layers.length === 1 && layers[0]!.kind ? layers[0] : undefined
      pointSources.push({ source: POINTS, layerIds: undefined })
      list.push({ kind: 'points', context: { ...base, source: POINTS, fallback: only ? { color: looks.pin(only.kind), initial: only.initial } : undefined } })
    }
    current.live.forEach((_, index) => list.push({ kind: 'live', context: { ...base, source: `${LIVE}-${index}` } }))
    current.tiles.forEach((tile, index) => {
      for (const sourceLayer of tile.layers) {
        const keyed = !!tile.keys?.length
        const look = {
          color: tile.kind && !keyed ? looks.pin(tile.kind) : '',
          shape: tile.kind && !keyed ? looks.shape(tile.kind) : '',
          initial: tile.initial ?? (tile.kind && !keyed ? looks.initial(tile.kind) : undefined) ?? '',
          kind: keyed ? undefined : tile.kind,
          keys: keyed ? tile.keys!.map((key) => ({ key: key.id, color: looks.pin(key.kind), shape: looks.shape(key.kind), initial: looks.initial(key.kind) ?? '' })) : undefined,
        }
        let tileBandsKey: string | undefined
        if (keyed) {
          tileBandsKey = `t${version}-${index}`
          bandSets.set(tileBandsKey, {
            layers: tile.keys!.filter((key) => !key.hidden).map((key) => ({ id: key.id, letter: looks.initial(key.kind) ?? '', color: looks.pin(key.kind) })),
            maxBands: settings.maxBands,
            bandHeight: settings.bandHeight,
          })
        }
        list.push({
          kind: 'tiles',
          tile,
          context: {
            ...base,
            source: tile.id,
            sourceLayer,
            idProperty: tile.idProperty,
            look,
            tileProps: { ...defaultTileProperties, ...tile.tileProps },
            tileBandsKey,
            visibleKeys: keyed ? tile.keys!.filter((key) => !key.hidden).map((key) => key.id) : undefined,
          },
        })
      }
    })
    return list
  }

  function clear() {
    const ids = [focusLayer, ...areaLayers]
    for (const { context, kind } of contexts) {
      if (kind === 'live') ids.push(`${context.source}|arrow`, `${context.source}|dot`, `${context.source}|cluster`)
      else ids.push(...Object.values(layerIds(context)))
    }
    for (const id of ids) if (map.getLayer(id)) map.removeLayer(id)
    for (const id of new Set([focusSource, areaSource, ...contexts.map(({ context }) => context.source)])) if (map.getSource(id)) map.removeSource(id)
  }

  const withLayerProperty = () => bandedLayers.length > 0 || pointSources.some((entry) => entry.layerIds)

  const pointsOf = (data: GeoJSON.FeatureCollection, layerIds: string[] | undefined): GeoJSON.FeatureCollection =>
    layerIds ? { type: 'FeatureCollection', features: data.features.filter((feature) => layerIds.includes(String(feature.properties?.layer))) } : data

  const liveData = (current: SceneOptions, looks: KindLook, live: LiveSet) => collectionsOf(live.features, looks, { style: current.featureStyle }).points

  function setAreaData(current: SceneOptions) {
    const source = map.getSource(areaSource) as GeoJSONSource | undefined
    source?.setData(current.area ? { type: 'Feature', geometry: current.area, properties: {} } : { type: 'FeatureCollection', features: [] })
  }

  const activeIdOf = (context: LayerContext, current: SceneOptions) => (context.look ? (current.activeTileId ?? current.activeId) : current.activeId)

  const allFeatures = (current: SceneOptions) => new Map([...current.features, ...current.live.flatMap((live) => live.features)].map((feature) => [feature.id, feature]))

  /** Builds the sources and layers; called on every style load, and when the clustering, the layers or the tile sources change. */
  function install() {
    clear()
    theme = pinTheme(root)
    const current = options()
    const looks = looksOf(current.kinds)
    contexts = contextsFor(current, looks)
    installedKey = structureKey(current)
    byId = allFeatures(current)
    const { clusterSettings: settings } = current
    const data = collectionsOf(current.features, looks, { withLayer: withLayerProperty(), style: current.featureStyle })
    uploaded = { parts: current.parts, kinds: JSON.stringify(current.kinds), style: current.featureStyle }
    const clusterProperties = bandedLayers.length
      ? Object.fromEntries(bandedLayers.map((layer, i) => [`n${i}`, ['+', ['case', ['==', ['get', 'layer'], layer.id], 1, 0]]]))
      : undefined
    for (const entry of pointSources) {
      map.addSource(entry.source, {
        type: 'geojson',
        data: pointsOf(data.points, entry.layerIds),
        promoteId: 'id',
        cluster: current.clustering,
        clusterRadius: settings.radius,
        clusterMaxZoom: settings.clientMaxZoom,
        ...(clusterProperties ? { clusterProperties } : {}),
      } as never)
    }
    map.addSource(SHAPES, { type: 'geojson', data: data.shapes, promoteId: 'id' })
    current.live.forEach((live, index) => {
      map.addSource(`${LIVE}-${index}`, {
        type: 'geojson',
        data: liveData(current, looks, live),
        promoteId: 'id',
        cluster: live.features.length > LIVE_CLUSTER_ABOVE,
        clusterRadius: settings.radius,
        clusterMaxZoom: settings.clientMaxZoom,
      })
    })
    for (const tile of current.tiles) {
      map.addSource(tile.id, {
        type: 'vector',
        tiles: [tile.sendClustering ? withClustering(tile.url, tile.clustering ?? {}, settings.radius) : tile.url],
        minzoom: tile.minzoom,
        maxzoom: tile.maxzoom,
        promoteId: tile.idProperty,
      })
    }
    map.addSource(areaSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    for (const spec of areaLayerSpecs(palette())) map.addLayer(spec)
    setAreaData(current)
    for (const { context, kind } of contexts) if (kind === 'shapes' || kind === 'tiles') for (const layer of shapeLayers(context)) map.addLayer(layer)
    for (const { context, kind } of contexts) if (kind === 'points' || kind === 'tiles') map.addLayer(pinLayer(context))
    for (const { context, kind } of contexts) if (kind === 'points' || kind === 'tiles') map.addLayer(activePinLayer(context, activeIdOf(context, current)))
    current.live.forEach((live, index) => {
      for (const spec of liveLayerSpecs({
        id: `${LIVE}-${index}`,
        source: `${LIVE}-${index}`,
        color: looks.pin(live.kind),
        initial: looks.initial(live.kind) ?? '',
        palette: palette(),
        clustered: live.features.length > LIVE_CLUSTER_ABOVE,
      })) {
        map.addLayer(spec)
      }
    })
    map.addSource(focusSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    map.addLayer(ringLayer())
    installed = true
    for (const which of ['selected', 'focused'] as const) {
      const ref = marked[which]
      marked[which] = undefined
      mark(which, ref)
    }
  }

  /** Brings the layers in line with the options: new data, a changed structure, another selection. A live update is a `setData`, not a rebuild. */
  function sync() {
    if (!installed) return
    const current = options()
    if (installedKey !== structureKey(current)) return install()
    byId = allFeatures(current)
    const looks = looksOf(current.kinds)
    const kinds = JSON.stringify(current.kinds)
    const unchanged =
      uploaded !== undefined &&
      uploaded.kinds === kinds &&
      uploaded.style === current.featureStyle &&
      !!current.parts &&
      uploaded.parts?.length === current.parts.length &&
      current.parts.every((part, index) => part === uploaded!.parts![index])
    if (!unchanged) {
      const data = collectionsOf(current.features, looks, { withLayer: withLayerProperty(), style: current.featureStyle })
      for (const entry of pointSources) (map.getSource(entry.source) as GeoJSONSource).setData(pointsOf(data.points, entry.layerIds))
      ;(map.getSource(SHAPES) as GeoJSONSource).setData(data.shapes)
      uploaded = { parts: current.parts, kinds, style: current.featureStyle }
    }
    current.live.forEach((live, index) => (map.getSource(`${LIVE}-${index}`) as GeoJSONSource | undefined)?.setData(liveData(current, looks, live)))
    setAreaData(current)
    look()
  }

  /** Repaints for the selected place: the pin on top, the greying of other kinds. */
  function look() {
    if (!installed) return
    const current = options()
    for (const { context, kind } of contexts) {
      if (kind === 'live') continue
      context.activeKind = current.activeKind
      const ids = layerIds(context)
      if (kind !== 'shapes') {
        map.setLayoutProperty(ids.pins, 'icon-image', iconImage(context, 'normal') as never)
        map.setFilter(ids.active, activeFilter(context, activeIdOf(context, current)) as never)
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

  /** Lays the focus ring over these positions; `extra` is the height beyond today's pin of the one banded pin it follows. */
  function ring(positions: Position | Position[] | undefined, extra = 0) {
    const source = map.getSource(focusSource) as GeoJSONSource | undefined
    if (map.getLayer(focusLayer)) map.setLayoutProperty(focusLayer, 'icon-image', ringImageName(extra))
    const list = !positions ? [] : typeof positions[0] === 'number' ? [positions as Position] : (positions as Position[])
    source?.setData({
      type: 'FeatureCollection',
      features: list.map((coordinates) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates } })),
    })
  }

  const entryOf = (sourceId: string) => contexts.find(({ context }) => context.source === sourceId)

  function layerCountsOf(properties: Record<string, unknown>, setKey: string | undefined): Record<string, number> | undefined {
    const set = setKey ? bandSets.get(setKey) : undefined
    if (!set) return undefined
    const counts: Record<string, number> = {}
    set.layers.forEach((layer, index) => {
      const n = Number(properties[`n${index}`])
      if (n > 0) counts[layer.id] = n
    })
    return counts
  }

  /** Height beyond today's pin of the banded pin for these counts. */
  function extraFor(counts: Record<string, number> | undefined, setKey: string | undefined) {
    const set = setKey ? bandSets.get(setKey) : undefined
    if (!counts || !set) return 0
    return extraOf(set.layers.map((layer) => ({ letter: layer.letter, color: layer.color, count: counts[layer.id] ?? 0 })), set.maxBands, set.bandHeight)
  }

  function tileItem(feature: MapGeoJSONFeature, tile: TileSpec, context: LayerContext): SceneItem | undefined {
    const properties = (feature.properties ?? {}) as Record<string, unknown>
    const names = context.tileProps ?? defaultTileProperties
    const record = recordOf(properties)
    const id = text(properties[tile.idProperty]) ?? ''
    const geometry = feature.geometry
    const positions = flattenPositions((geometry as { coordinates: unknown }).coordinates)
    const bbox = bboxOfPositions(positions)
    if (!bbox) return undefined
    const [lng, lat] = geometry.type === 'Point' ? positions[0]! : centerOfBbox(bbox)
    const keys = keysOf(properties, names)
    const layerId = keys.length === 1 ? keys[0] : keys.length ? undefined : tile.layerId
    const base = { sourceId: tile.id, sourceLayer: feature.sourceLayer, lng, lat, tiles: true, layerId }
    if (geometry.type === 'Point' || geometry.type === 'MultiPoint') {
      // Only points can be clusters: a `count` or `cluster` flag on a line or an area is not read at all.
      if (isClusterFeature(properties, names)) {
        const counts = countsOf(properties, names)
        return {
          ...base,
          key: `c:${tile.id}:${lng.toFixed(5)},${lat.toFixed(5)}`,
          type: 'cluster',
          label: '',
          count: countOf(properties, names),
          members: membersOf(properties, tile.labelProperty, tile.idProperty, names),
          layerCounts: counts,
          extra: extraFor(counts, context.tileBandsKey),
        }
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
    if (entry.kind === 'tiles') return tileItem(feature, entry.tile!, entry.context)
    const properties = (feature.properties ?? {}) as Record<string, unknown>
    if (entry.kind === 'points' || entry.kind === 'live') {
      const [lng, lat] = (feature.geometry as unknown as { coordinates: Position }).coordinates
      if (properties.cluster === true) {
        const counts = layerCountsOf(properties, entry.context.bands?.setKey)
        const layers = counts ? Object.keys(counts) : []
        return {
          key: `c:${feature.source}:${properties.cluster_id}`,
          type: 'cluster',
          sourceId: feature.source,
          tiles: false,
          label: '',
          lng,
          lat,
          count: Number(properties.point_count),
          clusterId: Number(properties.cluster_id),
          layerCounts: counts,
          layerId: layers.length === 1 ? layers[0] : undefined,
          extra: extraFor(counts, entry.context.bands?.setKey),
        }
      }
      const found = byId.get(String(properties.id))
      return found && { key: `p:${found.id}`, type: 'point', sourceId: feature.source, tiles: false, layerId: found.layerId, id: found.id, label: found.label, lng, lat, count: 1, feature: found.source }
    }
    const found = byId.get(String(properties.id))
    if (!found) return undefined
    const [lng, lat] = found.position
    return { key: `s:${found.id}`, type: feature.geometry.type.includes('Line') ? 'line' : 'polygon', sourceId: SHAPES, tiles: false, layerId: found.layerId, id: found.id, label: found.label, lng, lat, count: 1, feature: found.source }
  }

  const pinLayerIds = () =>
    contexts.flatMap(({ context, kind }) => {
      if (kind === 'live') return [`${context.source}|dot`, `${context.source}|cluster`]
      return kind === 'shapes' ? [] : [layerIds(context).pins]
    })
  const shapeLayerIds = () =>
    contexts
      .filter(({ kind }) => kind === 'shapes' || kind === 'tiles')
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

  async function clusterLeaves(sourceId: string, clusterId: number, limit: number, offset: number): Promise<Array<{ id: string; position?: Position }>> {
    const source = map.getSource(sourceId) as GeoJSONSource | undefined
    const leaves = (await source?.getClusterLeaves(clusterId, limit, offset)) ?? []
    return leaves.map((leaf) => ({
      id: String(leaf.properties?.id),
      position: leaf.geometry?.type === 'Point' ? (leaf.geometry.coordinates as Position) : undefined,
    }))
  }

  async function clusterZoom(item: SceneItem): Promise<number> {
    const source = map.getSource(item.sourceId) as GeoJSONSource | undefined
    if (item.clusterId !== undefined && !item.tiles && source) return source.getClusterExpansionZoom(item.clusterId)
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
