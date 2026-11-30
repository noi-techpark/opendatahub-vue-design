// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// What MapView puts on a MapLibre map: client data in GeoJSON sources (points, which cluster, and
// shapes, which never do), open groups, live layers, tile sources as they come, and symbol, line
// and fill layers over them. Everything that has to be looked at or asked for goes through here,
// so the component never touches a layer.
//
// The scene is built in parts (the client points, the shapes, each tile source, each live layer,
// the groups, the area). A change rebuilds only the parts whose inputs changed, so switching one
// layer on or off never refetches the tiles of another and a live update never touches a source
// but its own.
import type { GeoJSONSource, Map as MapLibreMap, MapGeoJSONFeature, VectorTileSource } from 'maplibre-gl'
import type { MapFeature, MapKinds, MapPoint, MapShape } from '../../components/maps/MapView/MapView.vue'
import { drawBands, drawRing, extraOf, parseBandsImageId } from './bandImage'
import { abbreviate } from './bands'
import type { BandSet } from './bandImage'
import type { ResolvedClustering } from './clustering'
import type { MapFeatureStyle, MapTileProperties } from './contract'
import { defaultTileProperties } from './contract'
import { collectionsOf } from './features'
import type { KindLook, SceneFeature } from './features'
import { bboxOfPositions, centerOfBbox, flattenPositions } from './geo'
import { ringLayout } from './groupLayout'
import { pinColorOf, shapeColorOf } from './kinds'
import { withLayerFilter } from './layerFilters'
import type { LayerFilter } from './layerFilters'
import type { LayerInfo, LiveSet } from './layerModel'
import {
  activeFilter,
  activeWhere,
  activePinLayer,
  anchorSpecs,
  anchors,
  areaLayerSpecs,
  areaLayers,
  areaSource,
  focusLayer,
  focusSource,
  groupDiscLayer,
  groupDiscSpec,
  groupLinkLayer,
  groupLinkSource,
  groupLinkSpec,
  groupPinLayer,
  groupSource,
  iconImage,
  ignoresPlacement,
  layerIds,
  lineFilter,
  liveAnchorOf,
  liveLayerSpecs,
  markerScale,
  pinFilter,
  pinLayer,
  polygonFilter,
  ringImageName,
  ringLayer,
  shapeColor,
  shapeLayers,
  shapeSelection,
  weightProperty,
} from './layers'
import type { LayerContext, LayerPalette } from './layers'
import { calloutStretch, drawArrow, drawCallout, drawCalloutDot, drawDot, drawDotRing, drawPin, parseArrowImageId, parseCalloutImageId, parseDotImageId, parseDotRingImageId, parsePinImageId, pinTheme } from './pinImage'
import type { PinTheme } from './pinImage'
import { countOf, countsOf, isClusterFeature, isOversized, keysOf, labelOf, membersOf, recordIdOf, recordOf, trimmedText, withClustering } from './tiles'
import type { TileClustering, TileMember } from './tiles'
import type { Bbox, MapShapeGeometry, Position } from './types'

export { CLIENT_MAX_ZOOM as CLUSTER_MAX_ZOOM } from './clustering'

const POINTS = 'mapview-points'
const SHAPES = 'mapview-shapes'
const LIVE = 'mapview-live'
/** Pixels round a click within which a callout's dot is hit. */
const dotSlack = 10

const tileUrlOf = (tile: TileSpec, current: SceneOptions) => withLayerFilter(tile.sendClustering ? withClustering(tile.url, tile.clustering ?? {}, current.tileRadius(tile)) : tile.url, tile.filter)

/** Live layers cluster above this many features (MAP-502). */
export const LIVE_CLUSTER_ABOVE = 300

/** Pixels from a pin's tip to the middle of its head. */
const HEAD_LIFT = 43

/** Width of a pin's head. */
const HEAD = 49

/** Images drawn for cluster counts are kept up to this many; the oldest are removed past it. */
const IMAGE_CAP = 400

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
  /** Property of the record holding its own id, by which items are known instead of by `idProperty`. */
  recordIdProperty?: string
  labelProperty?: string
  titleLangProperty?: string
  clustering?: TileClustering | false
  /** Whether the radius and last zoom are added to the URL: a layer asks for it with `serverClustering`, the older `tiles` prop always does. */
  sendClustering: boolean
  tileProps?: Partial<MapTileProperties>
  /** Set on the source's URL with `setTiles`, so a change keeps the source and its layers. */
  filter?: LayerFilter
  /** The layers a multi-key tile source draws, by key. */
  keys?: Array<{ id: string; kind: string; hidden: boolean; initial?: string }>
}

/** A group to draw: the keys (selection ids) of its member points, and its parent's key when it has one. */
export interface GroupSpec {
  id: string
  keys: string[]
  parent?: string
}

export interface SceneOptions {
  features: readonly SceneFeature[]
  /** The arrays `features` was made from; the static sources are set again only when one is new. */
  parts?: ReadonlyArray<readonly SceneFeature[]>
  live: readonly LiveSet[]
  /** Whether the points of `features` merge into clusters. */
  clustering: boolean
  clusterSettings: ResolvedClustering
  /** The radius sent to a tile server for one source. */
  tileRadius: (tile: TileSpec) => number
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
  groups?: readonly GroupSpec[]
  /** Zoom from which a group opens into a centre with satellites. */
  expandZoom?: number
  /** Whether choosing a satellite makes it the centre. */
  promoteOnSelect?: boolean
}

export type ItemType = 'point' | 'cluster' | 'line' | 'polygon' | 'group'

/** One thing the map shows, as the keyboard, the list and the detail panel see it. */
export interface SceneItem {
  key: string
  type: ItemType
  sourceId: string
  sourceLayer?: string
  /** Whether it comes from a tile source rather than from the caller's features. */
  tiles: boolean
  /** Whether it is drawn by a live layer. */
  live?: boolean
  /** Id of the layer the item is on; a cluster that spans layers has none. */
  layerId?: string
  /** Absent for clusters, which have no identity of their own. */
  id?: string
  /** The tile feature's own id, set when its source knows items by a record id property; feature state is keyed by it. */
  tileId?: string
  /** Whether the record id is a tile attribute, which an expression can match without looking through the tiles. */
  byAttribute?: boolean
  label: string
  lng: number
  lat: number
  count: number
  /** How many points the cluster is made of, which is fewer than `count` when closed groups, which weigh their size, are in it. */
  leaves?: number
  /** The zoom the cluster was drawn at: its cell, for an area action, is that of this zoom whatever the map does next. */
  zoom?: number
  clusterId?: number
  /** The group a `group` item is the closed marker of. */
  groupId?: string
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
  pick: (item: SceneItem, event: { shift: boolean }) => void
  hover: (item: SceneItem | undefined) => void
  /** Something in a layer's data was ignored, such as a tile `data` past the size cap. */
  warn?: (layerId: string, message: string) => void
}

/** What the focus ring is laid over: the shape of the marker. */
export interface RingShape {
  /** Height beyond today's pin of a banded pin. */
  extra?: number
  /** Diameter of a dot or live marker; none for a pin. */
  dot?: number
  scale?: number
}

type FeatureState = 'selected' | 'focused'

interface Entry {
  context: LayerContext
  kind: 'points' | 'shapes' | 'tiles' | 'live' | 'groups'
  tile?: TileSpec
}

interface Part {
  key: string
  layers: string[]
  sources: string[]
}

type RecordItem = SceneItem & { id: string; tileId: string }
const isRecordItem = (item: SceneItem | undefined): item is RecordItem => item?.id !== undefined && item.tileId !== undefined

/** Tile ids a source keyed by record ids remembers before its index starts again. */
export const RECORD_INDEX_CAP = 50_000

const text = (value: unknown) => (typeof value === 'string' && value ? value : typeof value === 'number' ? String(value) : undefined)

const NOT_SET = Symbol('not set')

function hashOf(value: string): string {
  let hash = 5381
  for (let i = 0; i < value.length; i++) hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0
  return (hash >>> 0).toString(36)
}

export function createScene(map: MapLibreMap, options: () => SceneOptions, callbacks: SceneCallbacks, root: Element) {
  let installed = false
  let byId = new Map<string, SceneFeature>()
  let contexts: Entry[] = []
  let pointSources: Array<{ source: string; layerIds: string[] | undefined }> = []
  let bandedLayers: LayerInfo[] = []
  const bandSets = new Map<string, BandSet>()
  const parts = new Map<string, Part>()
  const warned = new Set<string>()
  let addedImages: string[] = []
  /** The URL each tile source was given, so a filter change can be told from a change that rebuilds the source. */
  const tileUrls = new Map<string, string>()
  let uploaded: { parts: ReadonlyArray<readonly SceneFeature[]> | undefined; kinds: string; style: unknown; groups: string; expanded: boolean } | undefined
  const liveUploaded = new Map<string, { features: readonly SceneFeature[]; style: unknown; kinds: string }>()
  /** Where the head of each marker of an open group is, for the connector: the pin's head is above its tip. */
  let groupPositions = new Map<string, { head: Position; centreHead: Position; radius: number }>()
  let groupSignature = ''
  let lastView: SceneItem[] = []
  let lastArea: unknown = NOT_SET
  let expanded = false
  let linkKey: string | undefined
  let lastRing = ''
  /** Whether a live layer draws callouts, so that the pins claim their place. */
  let claimed = false
  const marked: Record<FeatureState, StateTarget[]> = { selected: [], focused: [] }
  /**
   * The record selected on a source keyed by record ids. Its parts only grow, so a pin is selected again as soon as its
   * tile loads again; `dirty` asks the next idle to look through the loaded tiles for more. With `where` the record is
   * matched by an attribute and never looked for.
   */
  let recordSelection: { source: string; key: string; parts: StateTarget[]; where?: unknown; dirty: boolean } | undefined
  /** Per source keyed by record ids: the record of each tile feature seen, and the parts of each record, so a feature's `data` is parsed once. */
  const recordIndex = new Map<string, { byTile: Map<string, string>; parts: Map<string, StateTarget[]> }>()
  /** The filter or paint last set per layer and property of a source keyed by record ids, so an unchanged one is not set again. */
  const applied = new Map<string, string>()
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
    const dotRing = parseDotRingImageId(id)
    if (dotRing) return drawDotRing(dotRing.diameter, theme, ratio())
    const callout = parseCalloutImageId(id)
    if (callout) return (callout.dot ? drawCalloutDot : drawCallout)(callout.state, callout.color, theme, ratio())
    if (id.startsWith('ring|')) return drawRing(Number(id.slice(5)) || 0, theme, ratio())
    const bands = parseBandsImageId(id, bandSets)
    if (!bands) return undefined
    const set = bandSets.get(id.split('|')[1]!)!
    return drawBands(bands.entries, theme, ratio(), set.maxBands, set.bandHeight, bands.total)
  }

  /** Images that stand for a count (clusters, banded pins): the only ones that pile up with the views seen. Single-place pins, dots, arrows and rings are few and never removed. */
  const isCountImage = (id: string) => {
    const [head, , , , count] = id.split('|')
    if (head === 'bands' || head === 'bandsjson') return true
    return (head === 'pin' || head === 'cpin' || head === 'dot') && count !== undefined && count !== '' && count !== '1'
  }

  /** The counts of the clusters drawn now, as they are written in image names: such an image is in use and stays. */
  function imagesInUse(): { counts: Set<string>; bands: Set<string>; totals: Set<string> } {
    const counts = new Set<string>()
    const bands = new Set<string>()
    const totals = new Set<string>()
    for (const item of lastView) {
      if (item.type !== 'cluster' && item.type !== 'group') continue
      counts.add(abbreviate(item.count))
      totals.add(String(item.count))
      if (item.layerCounts) bands.add(JSON.stringify(item.layerCounts))
    }
    return { counts, bands, totals }
  }

  function inUse(id: string, use: ReturnType<typeof imagesInUse>): boolean {
    const parts = id.split('|')
    if (parts[0] === 'bands') {
      const set = bandSets.get(parts[1]!)
      const numbers = (parts[2] ?? '').split(',').map(Number)
      if (!set) return false
      const shown: Record<string, number> = {}
      set.layers.forEach((layer, index) => numbers[index]! > 0 && (shown[layer.id] = numbers[index]!))
      return [...use.bands].some((text) => JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(text) as Record<string, number>).sort())) === JSON.stringify(Object.fromEntries(Object.entries(shown).sort())))
    }
    if (parts[0] === 'bandsjson') return use.totals.has(parts[2] ?? '')
    return use.counts.has(parts[4] ?? '')
  }

  /** Adds a drawn image; past the cap the oldest count images that are not on screen are removed, so the store does not grow with every cluster seen and nothing drawn flickers. */
  function keepImage(id: string, pixels: ImageData) {
    const pill = parseCalloutImageId(id)
    map.addImage(id, pixels, { pixelRatio: ratio(), ...(pill && !pill.dot ? calloutStretch(ratio()) : {}) })
    addedImages.push(id)
    const counted = addedImages.filter(isCountImage)
    if (counted.length <= IMAGE_CAP) return
    const use = imagesInUse()
    let excess = counted.length - IMAGE_CAP
    addedImages = addedImages.filter((old) => {
      if (excess <= 0 || old === id || !isCountImage(old) || inUse(old, use)) return true
      if (map.hasImage(old)) map.removeImage(old)
      excess--
      return false
    })
  }

  function dropImages(match: (id: string) => boolean) {
    addedImages = addedImages.filter((id) => {
      if (!match(id)) return true
      if (map.hasImage(id)) map.removeImage(id)
      return false
    })
  }

  map.setMissingStyleImageResolver(async (id) => {
    if (map.hasImage(id)) return
    try {
      await document.fonts?.load(`700 18px ${theme.font}`)
    } catch {
      // The pin is drawn with the fallback font.
    }
    const pixels = imageFor(id)
    if (pixels && !map.hasImage(id)) keepImage(id, pixels)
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

  /** The groups that are drawn: two or more member points present. */
  function liveGroups(current: SceneOptions): GroupSpec[] {
    const points = new Set(current.features.filter((feature) => !feature.isShape).map((feature) => feature.id))
    return (current.groups ?? []).flatMap((group) => {
      const keys = group.keys.filter((key) => points.has(key))
      return keys.length >= 2 ? [{ ...group, keys }] : []
    })
  }

  function contextsFor(current: SceneOptions, looks: KindLook): Entry[] {
    const { clusterSettings: settings } = current
    const base = { palette: palette(), activeKind: current.activeKind, idProperty: 'id', marker: settings.marker, hideOverlap: settings.strategy === 'per-layer-hide', claimsPlace: current.live.some((live) => !!live.callout) }
    const list: Entry[] = [{ kind: 'shapes', context: { ...base, source: SHAPES } }]
    const layers = clientLayers(current)
    pointSources = []
    bandedLayers = []
    if (isMerged(current, layers)) {
      const set: BandSet = {
        layers: layers.map((layer) => ({ id: layer.id, letter: layer.initial, color: looks.pin(layer.kind) })),
        maxBands: settings.maxBands,
        bandHeight: settings.bandHeight,
      }
      const setKey = `s${hashOf(JSON.stringify(set))}`
      bandedLayers = layers
      bandSets.set(setKey, set)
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
    if (liveGroups(current).length) list.push({ kind: 'groups', context: { ...base, source: groupSource, scaled: true } })
    current.live.forEach((_, index) => list.push({ kind: 'live', context: { ...base, source: `${LIVE}-${index}` } }))
    current.tiles.forEach((tile) => {
      for (const sourceLayer of tile.layers) {
        const keyed = !!tile.keys?.length
        const look = {
          color: tile.kind && !keyed ? looks.pin(tile.kind) : '',
          shape: tile.kind && !keyed ? looks.shape(tile.kind) : '',
          initial: tile.initial ?? (tile.kind && !keyed ? looks.initial(tile.kind) : undefined) ?? '',
          kind: keyed ? undefined : tile.kind,
          keys: keyed ? tile.keys!.map((key) => ({ key: key.id, color: looks.pin(key.kind), shape: looks.shape(key.kind), initial: key.initial ?? looks.initial(key.kind) ?? '' })) : undefined,
        }
        let tileBandsKey: string | undefined
        if (keyed) {
          const set: BandSet = {
            layers: tile.keys!.filter((key) => !key.hidden).map((key) => ({ id: key.id, letter: key.initial ?? looks.initial(key.kind) ?? '', color: looks.pin(key.kind) })),
            maxBands: settings.maxBands,
            bandHeight: settings.bandHeight,
          }
          tileBandsKey = `t${hashOf(tile.id + JSON.stringify(set))}`
          bandSets.set(tileBandsKey, set)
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

  function removePart(name: string) {
    const part = parts.get(name)
    if (!part) return
    for (const id of part.layers) if (map.getLayer(id)) map.removeLayer(id)
    for (const id of part.sources) {
      if (map.getSource(id)) map.removeSource(id)
      tileUrls.delete(id)
    }
    parts.delete(name)
  }

  const layerList = (context: LayerContext, kind: Entry['kind']): string[] =>
    kind === 'live' ? [`${context.source}|arrow`, `${context.source}|dot`, `${context.source}|cluster`] : Object.values(layerIds(context))

  const addBefore = (spec: Parameters<MapLibreMap['addLayer']>[0], anchor: string) => map.addLayer(spec, anchor)

  const staticPoints = (current: SceneOptions, grouped: Set<string>) => (grouped.size ? current.features.filter((feature) => !grouped.has(feature.id)) : current.features)

  const isExpanded = (current: SceneOptions) => map.getZoom() >= (current.expandZoom ?? 15)
  /** Whether the zoom decides what the points source holds: only when there are groups. */
  const expandedFor = (current: SceneOptions) => liveGroups(current).length > 0 && isExpanded(current)

  /**
   * The static data. The members of a group are never plain points: below the expand zoom the group
   * is one point carrying its size as a weight (`w`), so it clusters with its neighbours and the
   * clusters count its places; from it the group is open and drawn by its own source.
   */
  function dataFor(current: SceneOptions, looks: KindLook) {
    const groups = liveGroups(current)
    const grouped = new Set(groups.flatMap((group) => group.keys))
    const data = collectionsOf(staticPoints(current, grouped), looks, { withLayer: bandedLayers.length > 0 || pointSources.some((entry) => entry.layerIds), style: current.featureStyle })
    if (groups.length && !isExpanded(current)) {
      for (const group of groups) {
        const centre = byId.get(group.parent ?? group.keys[0]!) ?? byId.get(group.keys[0]!)
        if (!centre) continue
        const kind = centre.source.kind
        data.points.features.push({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: centre.position },
          properties: { id: `group:${group.id}`, group: group.id, [weightProperty]: group.keys.length, layer: centre.layerId, ...(kind ? { color: looks.pin(kind), kind } : {}), initial: (centre.source as MapPoint).initial ?? (kind ? looks.initial(kind) : undefined) ?? '' },
        })
      }
    }
    return data
  }

  const pointsOf = (data: GeoJSON.FeatureCollection, layerIds: string[] | undefined): GeoJSON.FeatureCollection =>
    layerIds ? { type: 'FeatureCollection', features: data.features.filter((feature) => layerIds.includes(String(feature.properties?.layer))) } : data

  const liveData = (current: SceneOptions, looks: KindLook, live: LiveSet) => collectionsOf(live.features, looks, { style: current.featureStyle }).points

  function setAreaData(current: SceneOptions) {
    const source = map.getSource(areaSource) as GeoJSONSource | undefined
    if (lastArea === current.area) return
    lastArea = current.area
    source?.setData(current.area ? { type: 'Feature', geometry: current.area, properties: {} } : { type: 'FeatureCollection', features: [] })
  }

  const allFeatures = (current: SceneOptions) => new Map([...current.features, ...current.live.flatMap((live) => live.features)].map((feature) => [feature.id, feature]))

  const activeIdOf = (context: LayerContext, current: SceneOptions) => (context.look ? (current.activeTileId ?? current.activeId) : current.activeId)

  const recordKeyOf = (layerId: string | undefined, id: string) => `${layerId ?? ''}\u0000${id}`
  const targetKey = (target: StateTarget) => `${target.sourceLayer ?? ''}\u0000${target.id}`

  function indexOf(source: string) {
    let index = recordIndex.get(source)
    if (!index) recordIndex.set(source, (index = { byTile: new Map(), parts: new Map() }))
    return index
  }

  /** Past `RECORD_INDEX_CAP` tile ids a source's index starts again; the selection keeps its parts in `recordSelection`. */
  function remember(source: string, sourceLayer: string | undefined, tileId: string, recordKey: string) {
    const tileKey = `${sourceLayer ?? ''}\u0000${tileId}`
    if (recordIndex.get(source)?.byTile.has(tileKey)) return
    if ((recordIndex.get(source)?.byTile.size ?? 0) >= RECORD_INDEX_CAP) recordIndex.delete(source)
    const index = indexOf(source)
    index.byTile.set(tileKey, recordKey)
    const parts = index.parts.get(recordKey)
    if (parts) parts.push({ source, sourceLayer, id: tileId })
    else index.parts.set(recordKey, [{ source, sourceLayer, id: tileId }])
  }

  /** Reads the record of every loaded feature of a source not seen before, and returns the new parts of one record: the index may start again on the way. */
  function scan(tile: TileSpec, recordKey: string): StateTarget[] {
    const found: StateTarget[] = []
    const names = { ...defaultTileProperties, ...tile.tileProps }
    for (const sourceLayer of tile.layers) {
      for (const feature of map.querySourceFeatures(tile.id, { sourceLayer })) {
        const properties = (feature.properties ?? {}) as Record<string, unknown>
        const tileId = text(properties[tile.idProperty])
        if (tileId === undefined || recordIndex.get(tile.id)?.byTile.has(`${sourceLayer}\u0000${tileId}`)) continue
        if (feature.geometry?.type.includes('Point') && isClusterFeature(properties, names)) continue
        const keys = keysOf(properties, names)
        const layerId = keys.length === 1 ? keys[0] : keys.length ? undefined : tile.layerId
        const key = recordKeyOf(layerId, recordIdOf(recordOf(properties), tile.recordIdProperty!) ?? trimmedText(tileId) ?? '')
        remember(tile.id, sourceLayer, tileId, key)
        if (key === recordKey) found.push({ source: tile.id, sourceLayer, id: tileId })
      }
    }
    return found
  }

  /** The parts of the record behind an item known so far, the item's own feature first. */
  function knownParts(item: RecordItem): StateTarget[] {
    const own: StateTarget = { source: item.sourceId, sourceLayer: item.sourceLayer, id: item.tileId }
    const others = (recordIndex.get(item.sourceId)?.parts.get(recordKeyOf(item.layerId, item.id)) ?? []).filter((part) => targetKey(part) !== targetKey(own))
    return [own, ...others]
  }

  /**
   * The attribute match of a record: its id, and on a multi-key source the layer a feature's keys give it, as `tileItem`
   * reads them (one key: that key; several: none; none: the source's layer), so a record of another key stays unselected.
   */
  function attributeWhere(tile: TileSpec, item: RecordItem): unknown {
    const where: unknown[] = ['all', ['==', ['to-string', ['get', tile.recordIdProperty!]], item.id]]
    if (!tile.keys?.length) return where
    const key = ['to-string', ['coalesce', ['get', tile.tileProps?.key ?? defaultTileProperties.key], '']]
    if (item.layerId === undefined) where.push(['in', ',', key])
    else if (item.layerId === tile.layerId) where.push(['==', key, ''])
    else where.push(['==', key, item.layerId])
    return where
  }

  function setOnce(layer: string, property: string, value: unknown, set: () => void) {
    const json = JSON.stringify(value)
    if (applied.get(`${layer}|${property}`) === json) return
    applied.set(`${layer}|${property}`, json)
    set()
  }

  /** Draws the selected record on one context of a source keyed by record ids, from what is known of it: no tile is read here. */
  function recordLook(entry: Entry) {
    const { context } = entry
    const selection = recordSelection?.source === entry.tile!.id ? recordSelection : undefined
    const ids = layerIds(context)
    if (map.getLayer(ids.active)) {
      const filter = selection?.where !== undefined ? activeWhere(selection.where as never) : activeFilter(context, (selection?.parts ?? []).filter((part) => part.sourceLayer === context.sourceLayer).map((part) => part.id))
      setOnce(ids.active, 'filter', filter, () => map.setFilter(ids.active, filter as never))
    }
    context.selectedWhere = selection?.where as never
    if (!map.getLayer(ids.fill)) return
    const paint = shapeSelection(context)
    setOnce(ids.fill, 'fill-opacity', paint.fillOpacity, () => map.setPaintProperty(ids.fill, 'fill-opacity', paint.fillOpacity as never))
    setOnce(ids.outline, 'line-width', paint.outlineWidth, () => map.setPaintProperty(ids.outline, 'line-width', paint.outlineWidth as never))
    setOnce(ids.line, 'line-width', paint.lineWidth, () => map.setPaintProperty(ids.line, 'line-width', paint.lineWidth as never))
  }

  const recordLooks = () => contexts.filter((entry) => entry.kind === 'tiles' && entry.tile?.recordIdProperty).forEach(recordLook)

  /** The parts the scene should have, each with a key that changes when its sources or layers must be built again. */
  function wantedParts(current: SceneOptions, looks: KindLook) {
    const { clusterSettings: settings } = current
    const wanted: Array<{ name: string; key: string; add: () => Part; tile?: { source: string; url: string } }> = []
    const byPart = (kind: Entry['kind']) => contexts.filter((entry) => entry.kind === kind)
    const kindsKey = JSON.stringify(current.kinds)
    const markerKey = JSON.stringify(settings.marker)

    wanted.push({
      name: 'area',
      key: '1',
      add: () => {
        map.addSource(areaSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
        for (const spec of areaLayerSpecs(palette())) addBefore(spec, anchors.shapes)
        return { key: '1', sources: [areaSource], layers: [...areaLayers] }
      },
    })

    wanted.push({
      name: 'shapes',
      key: '1',
      add: () => {
        const entry = byPart('shapes')[0]!
        map.addSource(SHAPES, { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, promoteId: 'id' })
        for (const layer of shapeLayers(entry.context)) addBefore(layer, anchors.callouts)
        return { key: '1', sources: [SHAPES], layers: layerList(entry.context, 'shapes').filter((id) => !id.endsWith('pins') && !id.endsWith('pins-active')) }
      },
    })

    const clientKey = JSON.stringify([
      current.clustering,
      settings.strategy,
      settings.radius,
      settings.maxBands,
      settings.bandHeight,
      markerKey,
      settings.clientMaxZoom,
      clientLayers(current).map((layer) => [layer.id, layer.kind, layer.initial]),
      kindsKey,
      byPart('points').map((entry) => entry.context.bands?.setKey ?? ''),
    ])
    wanted.push({
      name: 'client',
      key: clientKey,
      add: () => {
        // A point weighs 1, or the size of a closed group; clusters sum it, so they count the places of the groups in them.
        const clusterProperties = {
          ...Object.fromEntries(bandedLayers.map((layer, i) => [`n${i}`, ['+', ['case', ['==', ['get', 'layer'], layer.id], ['coalesce', ['get', weightProperty], 1], 0]]])),
          [weightProperty]: ['+', ['coalesce', ['get', weightProperty], 1]],
        }
        const sources: string[] = []
        const layers: string[] = []
        for (const entry of pointSources) {
          map.addSource(entry.source, {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
            promoteId: 'id',
            cluster: current.clustering,
            clusterRadius: settings.radius,
            clusterMaxZoom: settings.clientMaxZoom,
            clusterProperties,
          } as never)
          sources.push(entry.source)
        }
        for (const entry of byPart('points')) {
          addBefore(pinLayer(entry.context), anchors.actives)
          addBefore(activePinLayer(entry.context, activeIdOf(entry.context, current)), anchors.live)
          layers.push(layerIds(entry.context).pins, layerIds(entry.context).active)
        }
        return { key: clientKey, sources, layers }
      },
    })

    const groupKey = JSON.stringify([liveGroups(current).length > 0, markerKey])
    if (liveGroups(current).length) {
      wanted.push({
        name: 'groups',
        key: groupKey,
        add: () => {
          const entry = byPart('groups')[0]!
          map.addSource(groupSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, promoteId: 'id' })
          map.addSource(groupLinkSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
          map.addLayer(groupDiscSpec(), anchors.pins)
          map.addLayer(groupLinkSpec(palette()), anchors.pins)
          addBefore(groupPinLayer(entry.context), anchors.actives)
          addBefore(activePinLayer(entry.context, current.activeId), anchors.live)
          // The connector is over the pins, whose tails would hide it, and stops at the edge of each head so it covers none.
          map.removeLayer(groupLinkLayer)
          map.addLayer(groupLinkSpec(palette()), anchors.actives)
          return { key: groupKey, sources: [groupSource, groupLinkSource], layers: [groupDiscLayer, groupLinkLayer, layerIds(entry.context).pins, layerIds(entry.context).active] }
        },
      })
    }

    current.live.forEach((live, index) => {
      const clustered = live.features.length > LIVE_CLUSTER_ABOVE
      const key = JSON.stringify([live.layerId, live.kind, live.initial, current.kinds?.[live.kind], clustered, markerKey, settings.radius, settings.clientMaxZoom, ...(live.callout ? [live.callout] : [])])
      const source = `${LIVE}-${index}`
      wanted.push({
        name: `live:${live.layerId}`,
        key,
        add: () => {
          map.addSource(source, { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, promoteId: 'id', cluster: clustered, clusterRadius: settings.radius, clusterMaxZoom: settings.clientMaxZoom })
          const specs = liveLayerSpecs({ id: source, source, color: looks.pin(live.kind), initial: live.initial ?? looks.initial(live.kind) ?? '', palette: palette(), clustered, callout: live.callout })
          for (const spec of specs) addBefore(spec, liveAnchorOf(spec.id))
          liveUploaded.delete(live.layerId)
          return { key, sources: [source], layers: specs.map((spec) => spec.id) }
        },
      })
    })

    for (const tile of current.tiles) {
      // Only a multi-key source draws bands, so only it follows their settings; none follows the strategy or which keys are on.
      const bandKey = tile.keys?.length ? [settings.maxBands, settings.bandHeight] : []
      const key = JSON.stringify([{ ...tile, filter: undefined, keys: tile.keys?.map(({ id, kind, initial }) => ({ id, kind, initial })) }, current.tileRadius(tile), markerKey, bandKey, kindsKey])
      const url = tileUrlOf(tile, current)
      wanted.push({
        name: `tile:${tile.id}`,
        key,
        tile: { source: tile.id, url },
        add: () => {
          tileUrls.set(tile.id, url)
          map.addSource(tile.id, {
            type: 'vector',
            tiles: [url],
            // An explicit `undefined` replaces MapLibre's defaults (0 and 22), and the map then never finishes working out which tiles it needs.
            ...(tile.minzoom === undefined ? {} : { minzoom: tile.minzoom }),
            ...(tile.maxzoom === undefined ? {} : { maxzoom: tile.maxzoom }),
            promoteId: tile.idProperty,
          })
          const layers: string[] = []
          for (const entry of contexts.filter((candidate) => candidate.tile?.id === tile.id)) {
            for (const layer of shapeLayers(entry.context)) addBefore(layer, anchors.callouts)
            addBefore(pinLayer(entry.context), anchors.actives)
            addBefore(activePinLayer(entry.context, tile.recordIdProperty ? undefined : activeIdOf(entry.context, current)), anchors.live)
            layers.push(...layerList(entry.context, 'tiles'))
            if (!tile.recordIdProperty) continue
            const ids = layerIds(entry.context)
            for (const key of [`${ids.active}|filter`, `${ids.fill}|fill-opacity`, `${ids.outline}|line-width`, `${ids.line}|line-width`]) applied.delete(key)
            recordLook(entry)
          }
          recordIndex.delete(tile.id)
          if (recordSelection?.source === tile.id) {
            recordSelection.dirty = recordSelection.where === undefined
            if (installed) mark('selected', marked.selected)
          }
          return { key, sources: [tile.id], layers }
        },
      })
    }
    return wanted
  }

  /** Builds the parts that are new or changed and removes the ones that are gone. */
  function reconcile(current: SceneOptions, looks: KindLook) {
    contexts = contextsFor(current, looks)
    const wanted = wantedParts(current, looks)
    const names = new Set(wanted.map((part) => part.name))
    for (const name of [...parts.keys()]) if (!names.has(name)) removePart(name)
    for (const part of wanted) {
      if (parts.get(part.name)?.key === part.key) {
        if (!part.tile || tileUrls.get(part.tile.source) === part.tile.url) continue
        // A tile still loading is not asked for again by `setTiles` and would keep the old filter's features, so a source that is not done loading is built again.
        if (map.isSourceLoaded(part.tile.source)) {
          ;(map.getSource(part.tile.source) as VectorTileSource | undefined)?.setTiles([part.tile.url])
          tileUrls.set(part.tile.source, part.tile.url)
          recordIndex.delete(part.tile.source)
          continue
        }
      }
      removePart(part.name)
      parts.set(part.name, part.add())
      if (part.name === 'client' || part.name === 'shapes') uploaded = undefined
      if (part.name === 'area') lastArea = NOT_SET
      if (part.name === 'groups') groupSignature = ''
    }
    const used = new Set([...bandSets.keys()].filter((setKey) => contexts.some(({ context }) => context.bands?.setKey === setKey || context.tileBandsKey === setKey)))
    for (const setKey of [...bandSets.keys()]) {
      if (used.has(setKey)) continue
      bandSets.delete(setKey)
      dropImages((id) => id.split('|')[1] === setKey)
    }
  }

  /** Sets the data of the sources whose data changed. */
  function upload(current: SceneOptions, looks: KindLook) {
    const kinds = JSON.stringify(current.kinds)
    const groupsKey = JSON.stringify((current.groups ?? []).map((group) => [group.id, group.keys]))
    const unchanged =
      uploaded !== undefined &&
      uploaded.kinds === kinds &&
      uploaded.style === current.featureStyle &&
      uploaded.groups === groupsKey &&
      uploaded.expanded === expandedFor(current) &&
      !!current.parts &&
      uploaded.parts?.length === current.parts.length &&
      current.parts.every((part, index) => part === uploaded!.parts![index])
    if (!unchanged) {
      const data = dataFor(current, looks)
      for (const entry of pointSources) (map.getSource(entry.source) as GeoJSONSource | undefined)?.setData(pointsOf(data.points, entry.layerIds))
      ;(map.getSource(SHAPES) as GeoJSONSource | undefined)?.setData(data.shapes)
      uploaded = { parts: current.parts, kinds, style: current.featureStyle, groups: groupsKey, expanded: expandedFor(current) }
    }
    current.live.forEach((live, index) => {
      const before = liveUploaded.get(live.layerId)
      if (before && before.features === live.features && before.style === current.featureStyle && before.kinds === kinds) return
      ;(map.getSource(`${LIVE}-${index}`) as GeoJSONSource | undefined)?.setData(liveData(current, looks, live))
      liveUploaded.set(live.layerId, { features: live.features, style: current.featureStyle, kinds })
    })
    setAreaData(current)
    refreshGroups()
  }

  /** Builds the sources and layers; called on every style load. */
  function install() {
    parts.clear()
    tileUrls.clear()
    applied.clear()
    recordIndex.clear()
    liveUploaded.clear()
    addedImages = []
    uploaded = undefined
    lastArea = NOT_SET
    groupSignature = ''
    theme = pinTheme(root)
    const current = options()
    const looks = looksOf(current.kinds)
    byId = allFeatures(current)
    map.addSource(focusSource, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    for (const spec of anchorSpecs()) map.addLayer(spec)
    map.addLayer(ringLayer())
    lastRing = ''
    installed = true
    reconcile(current, looks)
    upload(current, looks)
    for (const which of ['selected', 'focused'] as const) {
      const refs = marked[which]
      marked[which] = []
      mark(which, refs)
    }
  }

  /** Brings the layers in line with the options: new data, a changed part, another selection. A live update is a `setData` on its own source, not a rebuild. */
  function sync() {
    if (!installed) return
    const current = options()
    byId = allFeatures(current)
    const looks = looksOf(current.kinds)
    reconcile(current, looks)
    claimPlaces(current)
    upload(current, looks)
    look()
  }

  /** When callouts come or go, the pin layers that were built before enter or leave the collision index. */
  function claimPlaces(current: SceneOptions) {
    const claims = current.live.some((live) => !!live.callout)
    if (claims === claimed) return
    claimed = claims
    for (const { context, kind } of contexts) {
      if (kind === 'live' || kind === 'shapes') continue
      const ids = layerIds(context)
      for (const id of [ids.pins, ids.active]) if (map.getLayer(id)) map.setLayoutProperty(id, 'icon-ignore-placement', ignoresPlacement(context))
    }
  }

  /** Repaints for the selected place: the pin on top, the greying of other kinds, the keys switched on. */
  function look() {
    if (!installed) return
    const current = options()
    for (const entry of contexts) {
      const { context, kind } = entry
      if (kind === 'live') continue
      context.activeKind = current.activeKind
      const ids = layerIds(context)
      if (kind !== 'shapes' && map.getLayer(ids.pins)) {
        map.setLayoutProperty(ids.pins, 'icon-image', iconImage(context, 'normal') as never)
        if (entry.tile?.recordIdProperty) recordLook(entry)
        else map.setFilter(ids.active, activeFilter(context, activeIdOf(context, current)) as never)
        if (kind === 'tiles') map.setFilter(ids.pins, pinFilter(context) as never)
      }
      if (kind === 'tiles' && map.getLayer(ids.fill)) {
        map.setFilter(ids.fill, polygonFilter(context) as never)
        map.setFilter(ids.outline, polygonFilter(context) as never)
        map.setFilter(ids.line, lineFilter(context) as never)
      }
      if (kind !== 'points' && kind !== 'groups' && map.getLayer(ids.fill)) {
        const color = shapeColor(context) as never
        for (const id of [ids.fill, ids.outline, ids.line]) map.setPaintProperty(id, id === ids.fill ? 'fill-color' : 'line-color', color)
      }
    }
    refreshGroups()
  }

  /** Open groups: from the expand zoom the centre and its satellites on rings in screen space, over a disc. Below it a group is a weighted point of the points source. */
  function refreshGroups() {
    if (!installed) return
    const current = options()
    // Crossing the expand zoom changes which points the static source holds.
    if (uploaded && uploaded.expanded !== expandedFor(current)) {
      uploaded = undefined
      upload(current, looksOf(current.kinds))
      return
    }
    const source = map.getSource(groupSource) as GeoJSONSource | undefined
    if (!source) {
      groupPositions = new Map()
      return
    }
    const open = isExpanded(current)
    const signature = JSON.stringify([open, open ? map.getZoom() : 0, current.activeId, current.promoteOnSelect, (current.groups ?? []).map((group) => [group.id, group.keys])])
    if (signature === groupSignature) return
    groupSignature = signature
    const looks = looksOf(current.kinds)
    const features: GeoJSON.Feature[] = []
    groupPositions = new Map()
    for (const group of open ? liveGroups(current) : []) {
      const members = group.keys.map((key) => byId.get(key)!).filter(Boolean)
      const promoted = current.promoteOnSelect !== false ? members.find((member) => member.id === current.activeId) : undefined
      const centre = promoted ?? members.find((member) => member.id === group.parent) ?? members[0]!
      const look = (member: SceneFeature) => ({ id: member.id, kind: member.source.kind, color: member.source.kind ? looks.pin(member.source.kind) : '', initial: (member.source as MapPoint).initial ?? (member.source.kind ? looks.initial(member.source.kind) : undefined) ?? '' })
      const centreLook = look(centre)
      // The ring is round the pin's head, which sits above its tip, so satellites do not stack on the centre.
      const origin = map.project(centre.position)
      const others = members.filter((member) => member !== centre)
      const layout = ringLayout(others.length)
      const lngLat = (x: number, y: number): Position => {
        const at = map.unproject([x, y])
        return [Number(at.lng.toFixed(7)), Number(at.lat.toFixed(7))]
      }
      const centreHead = lngLat(origin.x, origin.y - HEAD_LIFT)
      features.push({ type: 'Feature', geometry: { type: 'Point', coordinates: centreHead }, properties: { id: `disc:${group.id}`, radius: layout.extent + 40, color: centreLook.color || theme.neutral } })
      features.push({ type: 'Feature', geometry: { type: 'Point', coordinates: centre.position }, properties: { ...centreLook, scale: 1 } })
      groupPositions.set(centre.id, { head: centreHead, centreHead, radius: HEAD / 2 })
      others.forEach((member, index) => {
        const spot = layout.satellites[index]!
        const tip = lngLat(origin.x + spot.dx, origin.y + spot.dy - HEAD_LIFT + HEAD_LIFT * spot.scale)
        groupPositions.set(member.id, { head: lngLat(origin.x + spot.dx, origin.y + spot.dy - HEAD_LIFT), centreHead, radius: (HEAD * spot.scale) / 2 })
        features.push({ type: 'Feature', geometry: { type: 'Point', coordinates: tip }, properties: { ...look(member), scale: spot.scale } })
      })
    }
    source.setData({ type: 'FeatureCollection', features })
    drawLink()
  }

  /** A dashed connector from the centre of an open group to this member, or none. */
  function groupLink(key: string | undefined) {
    linkKey = key
    drawLink()
  }

  /** The connector runs from the edge of one head to the edge of the other, so the pins, which are drawn over it, do not hide it. */
  function drawLink() {
    const source = map.getSource(groupLinkSource) as GeoJSONSource | undefined
    if (!source) return
    const found = linkKey === undefined ? undefined : groupPositions.get(linkKey)
    const features: GeoJSON.Feature[] = []
    if (found) {
      const from = map.project(found.centreHead)
      const to = map.project(found.head)
      const length = Math.hypot(to.x - from.x, to.y - from.y)
      const gap = 3
      if (length > HEAD / 2 + found.radius + 2 * gap) {
        const [ux, uy] = [(to.x - from.x) / length, (to.y - from.y) / length]
        const a = map.unproject([from.x + ux * (HEAD / 2 + gap), from.y + uy * (HEAD / 2 + gap)])
        const b = map.unproject([to.x - ux * (found.radius + gap), to.y - uy * (found.radius + gap)])
        features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[a.lng, a.lat], [b.lng, b.lat]] }, properties: {} })
      }
    }
    source.setData({ type: 'FeatureCollection', features })
  }

  function mark(which: FeatureState, refs: StateTarget[]) {
    for (const previous of installed ? marked[which] : []) {
      try {
        map.setFeatureState(previous, { [which]: false })
      } catch {
        // The source is gone with a style reload.
      }
    }
    marked[which] = refs
    for (const ref of installed ? refs : []) {
      try {
        map.setFeatureState(ref, { [which]: true })
      } catch {
        // The source is not loaded yet; `install` marks it again.
      }
    }
  }

  const isShapeType = (type: ItemType) => type === 'line' || type === 'polygon'

  /** Draws the shape with this id (or a tile shape, given its item, or every part of a tile record) as selected; anything else clears it. */
  function markSelected(id: string | undefined, item?: SceneItem) {
    const own = id === undefined ? undefined : byId.get(id)
    if (!own?.isShape && id !== undefined && item?.id === id && isRecordItem(item)) return selectRecord(item)
    if (recordSelection) {
      recordSelection = undefined
      recordLooks()
    }
    if (own?.isShape) return mark('selected', [{ source: SHAPES, id: own.id }])
    mark('selected', id !== undefined && item?.id === id && isShapeType(item.type) ? [{ source: item.sourceId, sourceLayer: item.sourceLayer, id }] : [])
  }

  function selectRecord(item: RecordItem) {
    const tile = entryOf(item.sourceId)?.tile
    const key = recordKeyOf(item.layerId, item.id)
    const where = item.byAttribute && tile ? attributeWhere(tile, item) : undefined
    const same = recordSelection?.source === item.sourceId && recordSelection.key === key ? recordSelection : undefined
    const known = new Set<string>()
    const parts = where !== undefined ? [] : [...knownParts(item), ...(same?.parts ?? [])].filter((part) => !known.has(targetKey(part)) && !!known.add(targetKey(part)))
    recordSelection = { source: item.sourceId, key, parts, where, dirty: where === undefined }
    mark('selected', parts)
    recordLooks()
  }

  /** Draws a shape, or every known part of the tile record a pin or shape belongs to, as focused; pins are focused through `ring`. */
  function markFocused(item: SceneItem | undefined) {
    if (isRecordItem(item)) return mark('focused', knownParts(item))
    mark('focused', item?.id !== undefined && isShapeType(item.type) ? [{ source: item.sourceId, sourceLayer: item.sourceLayer, id: item.id }] : [])
  }

  const onSourceData = (event: { sourceId?: string }) => {
    if (recordSelection && recordSelection.where === undefined && event.sourceId === recordSelection.source) recordSelection.dirty = true
  }

  /** Looks through the tiles loaded since for more parts of the selected record. */
  function onIdle() {
    const selection = recordSelection
    if (!selection?.dirty || !installed) return
    selection.dirty = false
    const tile = entryOf(selection.source)?.tile
    if (!tile) return
    const found = scan(tile, selection.key)
    const known = new Set(selection.parts.map(targetKey))
    const added = [...(recordIndex.get(tile.id)?.parts.get(selection.key) ?? []), ...found].filter((part) => !known.has(targetKey(part)) && !!known.add(targetKey(part)))
    if (!added.length) return
    selection.parts = [...selection.parts, ...added]
    mark('selected', selection.parts)
    recordLooks()
  }

  /** Lays the focus ring over these positions, in the shape of the marker; nothing is set when nothing changed, so a map at rest stays at rest. */
  function ring(positions: Position | Position[] | undefined, shape: RingShape = {}) {
    const list = !positions ? [] : typeof positions[0] === 'number' ? [positions as Position] : (positions as Position[])
    const key = JSON.stringify([list, shape])
    if (key === lastRing) return
    lastRing = key
    const source = map.getSource(focusSource) as GeoJSONSource | undefined
    if (map.getLayer(focusLayer)) {
      map.setLayoutProperty(focusLayer, 'icon-image', ringImageName(shape.extra ?? 0, shape.dot))
      map.setLayoutProperty(focusLayer, 'icon-anchor', shape.dot ? 'center' : 'bottom')
      map.setLayoutProperty(focusLayer, 'icon-offset', shape.dot ? [0, 0] : [0, 8])
      map.setLayoutProperty(focusLayer, 'icon-size', shape.scale ?? 1)
    }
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
    if (isOversized(properties.data) && !warned.has(tile.layerId)) {
      warned.add(tile.layerId)
      callbacks.warn?.(tile.layerId, 'A feature carries a data attribute past the size limit; it was ignored.')
    }
    const record = recordOf(properties)
    const tileId = text(properties[tile.idProperty]) ?? ''
    const recordId = tile.recordIdProperty ? recordIdOf(record, tile.recordIdProperty) : undefined
    const id = tile.recordIdProperty ? (recordId ?? trimmedText(tileId) ?? '') : tileId
    const geometry = feature.geometry
    const positions = flattenPositions((geometry as { coordinates: unknown }).coordinates)
    const bbox = bboxOfPositions(positions)
    if (!bbox) return undefined
    const [lng, lat] = geometry.type === 'Point' ? positions[0]! : centerOfBbox(bbox)
    const keys = keysOf(properties, names)
    const layerId = keys.length === 1 ? keys[0] : keys.length ? undefined : tile.layerId
    const base = { sourceId: tile.id, sourceLayer: feature.sourceLayer, lng, lat, tiles: true, layerId }
    const byRecord = !!tile.recordIdProperty
    // The expression compares the attribute untrimmed, so a padded value is found by tile id instead.
    const attribute = byRecord ? properties[tile.recordIdProperty!] : undefined
    const byAttribute = recordId !== undefined && (typeof attribute === 'number' ? String(attribute) : attribute) === recordId
    const known = byRecord ? { id, tileId, ...(byAttribute ? { byAttribute: true } : {}) } : { id }
    const recordKey = byRecord && id ? `r:${tile.id}:${recordKeyOf(layerId, id)}` : undefined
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
          zoom: map.getZoom(),
          members: membersOf(properties, tile.labelProperty, tile.idProperty, names, tile.recordIdProperty),
          layerCounts: counts,
          extra: extraFor(counts, context.tileBandsKey),
        }
      }
      const label = labelOf(record, tile.labelProperty, tile.idProperty) || id
      const point: MapPoint = { id, lng, lat, label, kind: tile.kind, initial: tile.initial, properties: record }
      if (byRecord && tileId) remember(tile.id, feature.sourceLayer, tileId, recordKeyOf(layerId, id))
      return { ...base, key: recordKey ?? `p:${tile.id}:${id}:${lng.toFixed(5)},${lat.toFixed(5)}`, type: 'point', ...known, label, count: 1, feature: point }
    }
    const label = labelOf(record, tile.labelProperty, tile.idProperty) || id
    const shape: MapShape = { id, label, kind: tile.kind, geometry: geometry as unknown as MapShapeGeometry, properties: record }
    if (byRecord && tileId) remember(tile.id, feature.sourceLayer, tileId, recordKeyOf(layerId, id))
    return { ...base, key: recordKey ?? `s:${tile.id}:${id}`, type: geometry.type.includes('Line') ? 'line' : 'polygon', ...known, label, count: 1, feature: shape }
  }

  function itemOf(feature: MapGeoJSONFeature): SceneItem | undefined {
    const entry = entryOf(feature.source)
    if (!entry) return undefined
    if (entry.kind === 'tiles') return tileItem(feature, entry.tile!, entry.context)
    const properties = (feature.properties ?? {}) as Record<string, unknown>
    if (entry.kind === 'points' || entry.kind === 'live' || entry.kind === 'groups') {
      const [lng, lat] = (feature.geometry as unknown as { coordinates: Position }).coordinates
      // The closed marker of a group is a weighted point of the points source.
      if (properties.group !== undefined && properties.cluster !== true) {
        return { key: `g:${properties.group}`, type: 'group', sourceId: feature.source, tiles: false, label: '', lng, lat, count: Number(properties[weightProperty]), groupId: String(properties.group) }
      }
      if (properties.cluster === true) {
        const counts = layerCountsOf(properties, entry.context.bands?.setKey)
        const layers = counts ? Object.keys(counts) : []
        return {
          key: `c:${feature.source}:${properties.cluster_id}`,
          type: 'cluster',
          sourceId: feature.source,
          tiles: false,
          live: entry.kind === 'live',
          label: '',
          lng,
          lat,
          count: Number(properties[weightProperty] ?? properties.point_count),
          leaves: Number(properties.point_count),
          clusterId: Number(properties.cluster_id),
          zoom: map.getZoom(),
          layerCounts: counts,
          layerId: layers.length === 1 ? layers[0] : undefined,
          extra: extraFor(counts, entry.context.bands?.setKey),
        }
      }
      const found = byId.get(String(properties.id))
      return found && { key: `p:${found.id}`, type: 'point', sourceId: feature.source, tiles: false, live: entry.kind === 'live', layerId: found.layerId, id: found.id, label: found.label, lng, lat, count: 1, feature: found.source }
    }
    const found = byId.get(String(properties.id))
    if (!found) return undefined
    const [lng, lat] = found.position
    return { key: `s:${found.id}`, type: feature.geometry.type.includes('Line') ? 'line' : 'polygon', sourceId: SHAPES, tiles: false, layerId: found.layerId, id: found.id, label: found.label, lng, lat, count: 1, feature: found.source }
  }

  const pinLayerIds = () =>
    contexts.flatMap(({ context, kind }) => {
      if (kind === 'live') return [`${context.source}|dot`, `${context.source}|callout`, `${context.source}|cluster`]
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
    lastView = [...items.values()].filter((item) => {
      const { x, y } = map.project([item.lng, item.lat])
      return x >= 0 && y >= 0 && x <= width && y <= height
    })
    return lastView
  }

  function itemsAt(x: number, y: number, slack = 5): SceneItem[] {
    if (!installed) return []
    const items = new Map<string, SceneItem>()
    collect(query(pinLayerIds(), [[x, y], [x, y]]), items)
    if (items.size) return [...items.values()]
    collect(query(calloutDotIds(), [[x - dotSlack, y - dotSlack], [x + dotSlack, y + dotSlack]]), items)
    if (items.size) return nearest([...items.values()], x, y)
    collect(query(shapeLayerIds(), [[x - slack, y - slack], [x + slack, y + slack]]), items)
    return [...items.values()]
  }

  /** The dots of callout layers, a few pixels across, which a finger cannot hit without slack. */
  const calloutDotIds = () => options().live.flatMap((live, index) => (live.callout ? [`${LIVE}-${index}|dot`] : []))

  const nearest = (items: SceneItem[], x: number, y: number) => {
    const distance = (item: SceneItem) => {
      const at = map.project([item.lng, item.lat])
      return (at.x - x) ** 2 + (at.y - y) ** 2
    }
    return items.map((item) => [distance(item), item] as const).sort((a, b) => a[0] - b[0]).map(([, item]) => item)
  }

  const onClick = (event: { point: { x: number; y: number }; originalEvent: { target: EventTarget | null; shiftKey?: boolean } }) => {
    if (!options().interactive || event.originalEvent.target !== map.getCanvas()) return
    const item = itemsAt(event.point.x, event.point.y)[0]
    if (item) callbacks.pick(item, { shift: !!event.originalEvent.shiftKey })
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

  const onZoomEnd = () => refreshGroups()

  // A click with Shift held is taken by MapLibre's box zoom, which ends it as a cancelled box: that is the click.
  const onBoxCancel = (event: { originalEvent?: MouseEvent }) => {
    const original = event.originalEvent
    if (!original || !options().interactive) return
    const canvas = map.getCanvas() as HTMLCanvasElement
    if (original.target !== canvas) return
    const box = canvas.getBoundingClientRect()
    const item = itemsAt(original.clientX - box.left - (canvas.clientLeft ?? 0), original.clientY - box.top - (canvas.clientTop ?? 0))[0]
    if (item) callbacks.pick(item, { shift: true })
  }

  map.on('click', onClick)
  map.on('mousemove', onMove)
  map.on('mouseout', () => callbacks.hover(undefined))
  map.on('zoomend', onZoomEnd)
  map.on('idle', onIdle)
  map.on('sourcedata', onSourceData as never)
  map.on('boxzoomcancel', onBoxCancel as never)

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
    map.off('zoomend', onZoomEnd)
    map.off('idle', onIdle)
    map.off('sourcedata', onSourceData as never)
    map.off('boxzoomcancel', onBoxCancel as never)
  }

  return { install, sync, look, markSelected, markFocused, ring, groupLink, inView, itemsAt, clusterLeaves, clusterZoom, destroy, lookup: (id: string) => byId.get(id), markerScale, imageCount: () => addedImages.length }
}

export type Scene = ReturnType<typeof createScene>
