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
import { ringLayout } from './groupLayout'
import { pinColorOf, shapeColorOf } from './kinds'
import type { LayerInfo, LiveSet } from './layerModel'
import {
  activeFilter,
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
  layerIds,
  lineFilter,
  liveLayerSpecs,
  markerScale,
  pinFilter,
  pinLayer,
  polygonFilter,
  ringImageName,
  ringLayer,
  shapeColor,
  shapeLayers,
} from './layers'
import type { LayerContext, LayerPalette } from './layers'
import { drawArrow, drawDot, drawDotRing, drawPin, parseArrowImageId, parseDotImageId, parseDotRingImageId, parsePinImageId, pinTheme } from './pinImage'
import type { PinTheme } from './pinImage'
import { countOf, countsOf, isClusterFeature, isOversized, keysOf, labelOf, membersOf, recordOf, withClustering } from './tiles'
import type { TileClustering, TileMember } from './tiles'
import type { Bbox, MapShapeGeometry, Position } from './types'

export { CLIENT_MAX_ZOOM as CLUSTER_MAX_ZOOM } from './clustering'

const POINTS = 'mapview-points'
const SHAPES = 'mapview-shapes'
const LIVE = 'mapview-live'

/** Live layers cluster above this many features (MAP-502). */
export const LIVE_CLUSTER_ABOVE = 300

/** Pixels from a pin's tip to the middle of its head. */
const HEAD_LIFT = 43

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
  labelProperty?: string
  titleLangProperty?: string
  clustering?: TileClustering | false
  /** Whether the radius and last zoom are added to the URL: a layer asks for it with `serverClustering`, the older `tiles` prop always does. */
  sendClustering: boolean
  tileProps?: Partial<MapTileProperties>
  /** The layers a multi-key tile source draws, by key. */
  keys?: Array<{ id: string; kind: string; hidden: boolean }>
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
  label: string
  lng: number
  lat: number
  count: number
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

const text = (value: unknown) => (typeof value === 'string' && value ? value : typeof value === 'number' ? String(value) : undefined)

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
  let uploaded: { parts: ReadonlyArray<readonly SceneFeature[]> | undefined; kinds: string; style: unknown; groups: string } | undefined
  const liveUploaded = new Map<string, { features: readonly SceneFeature[]; style: unknown; kinds: string }>()
  /** Where the head of each marker of an open group is, for the connector: the pin's head is above its tip. */
  let groupPositions = new Map<string, { head: Position; centreHead: Position }>()
  let groupSignature = ''
  let linkKey: string | undefined
  let lastRing = ''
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
    const dotRing = parseDotRingImageId(id)
    if (dotRing) return drawDotRing(dotRing.diameter, theme, ratio())
    if (id.startsWith('ring|')) return drawRing(Number(id.slice(5)) || 0, theme, ratio())
    const bands = parseBandsImageId(id, bandSets)
    if (!bands) return undefined
    const set = bandSets.get(id.split('|')[1]!)!
    return drawBands(bands.entries, theme, ratio(), set.maxBands, set.bandHeight, bands.total)
  }

  /** Adds a drawn image and removes the oldest ones past the cap, so the image store does not grow with every cluster count seen. */
  function keepImage(id: string, pixels: ImageData) {
    map.addImage(id, pixels, { pixelRatio: ratio() })
    addedImages.push(id)
    while (addedImages.length > IMAGE_CAP) {
      const old = addedImages.shift()!
      if (map.hasImage(old)) map.removeImage(old)
    }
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
    const base = { palette: palette(), activeKind: current.activeKind, idProperty: 'id', marker: settings.marker, hideOverlap: settings.strategy === 'per-layer-hide' }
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
          keys: keyed ? tile.keys!.map((key) => ({ key: key.id, color: looks.pin(key.kind), shape: looks.shape(key.kind), initial: looks.initial(key.kind) ?? '' })) : undefined,
        }
        let tileBandsKey: string | undefined
        if (keyed) {
          const set: BandSet = {
            layers: tile.keys!.filter((key) => !key.hidden).map((key) => ({ id: key.id, letter: looks.initial(key.kind) ?? '', color: looks.pin(key.kind) })),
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
    for (const id of part.sources) if (map.getSource(id)) map.removeSource(id)
    parts.delete(name)
  }

  const layerList = (context: LayerContext, kind: Entry['kind']): string[] =>
    kind === 'live' ? [`${context.source}|arrow`, `${context.source}|dot`, `${context.source}|cluster`] : Object.values(layerIds(context))

  const addBefore = (spec: Parameters<MapLibreMap['addLayer']>[0], anchor: string) => map.addLayer(spec, anchor)

  const staticPoints = (current: SceneOptions, grouped: Set<string>) => (grouped.size ? current.features.filter((feature) => !grouped.has(feature.id)) : current.features)

  function dataFor(current: SceneOptions, looks: KindLook) {
    const grouped = new Set(liveGroups(current).flatMap((group) => group.keys))
    return collectionsOf(staticPoints(current, grouped), looks, { withLayer: bandedLayers.length > 0 || pointSources.some((entry) => entry.layerIds), style: current.featureStyle })
  }

  const pointsOf = (data: GeoJSON.FeatureCollection, layerIds: string[] | undefined): GeoJSON.FeatureCollection =>
    layerIds ? { type: 'FeatureCollection', features: data.features.filter((feature) => layerIds.includes(String(feature.properties?.layer))) } : data

  const liveData = (current: SceneOptions, looks: KindLook, live: LiveSet) => collectionsOf(live.features, looks, { style: current.featureStyle }).points

  function setAreaData(current: SceneOptions) {
    const source = map.getSource(areaSource) as GeoJSONSource | undefined
    source?.setData(current.area ? { type: 'Feature', geometry: current.area, properties: {} } : { type: 'FeatureCollection', features: [] })
  }

  const allFeatures = (current: SceneOptions) => new Map([...current.features, ...current.live.flatMap((live) => live.features)].map((feature) => [feature.id, feature]))

  const activeIdOf = (context: LayerContext, current: SceneOptions) => (context.look ? (current.activeTileId ?? current.activeId) : current.activeId)

  /** The parts the scene should have, each with a key that changes when its sources or layers must be built again. */
  function wantedParts(current: SceneOptions, looks: KindLook) {
    const { clusterSettings: settings } = current
    const wanted: Array<{ name: string; key: string; add: () => Part }> = []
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
        for (const layer of shapeLayers(entry.context)) addBefore(layer, anchors.pins)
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
        const clusterProperties = bandedLayers.length
          ? Object.fromEntries(bandedLayers.map((layer, i) => [`n${i}`, ['+', ['case', ['==', ['get', 'layer'], layer.id], 1, 0]]]))
          : undefined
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
            ...(clusterProperties ? { clusterProperties } : {}),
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
          return { key: groupKey, sources: [groupSource, groupLinkSource], layers: [groupDiscLayer, groupLinkLayer, layerIds(entry.context).pins, layerIds(entry.context).active] }
        },
      })
    }

    current.live.forEach((live, index) => {
      const clustered = live.features.length > LIVE_CLUSTER_ABOVE
      const key = JSON.stringify([live.layerId, live.kind, current.kinds?.[live.kind], clustered, markerKey, settings.radius, settings.clientMaxZoom])
      const source = `${LIVE}-${index}`
      wanted.push({
        name: `live:${live.layerId}`,
        key,
        add: () => {
          map.addSource(source, { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, promoteId: 'id', cluster: clustered, clusterRadius: settings.radius, clusterMaxZoom: settings.clientMaxZoom })
          const specs = liveLayerSpecs({ id: source, source, color: looks.pin(live.kind), initial: looks.initial(live.kind) ?? '', palette: palette(), clustered })
          for (const spec of specs) addBefore(spec, anchors.focus)
          liveUploaded.delete(live.layerId)
          return { key, sources: [source], layers: specs.map((spec) => spec.id) }
        },
      })
    })

    for (const tile of current.tiles) {
      // Only a multi-key source draws bands, so only it follows their settings; none follows the strategy or which keys are on.
      const bandKey = tile.keys?.length ? [settings.maxBands, settings.bandHeight] : []
      const key = JSON.stringify([{ ...tile, keys: tile.keys?.map(({ id, kind }) => ({ id, kind })) }, current.tileRadius(tile), markerKey, bandKey, kindsKey])
      wanted.push({
        name: `tile:${tile.id}`,
        key,
        add: () => {
          map.addSource(tile.id, {
            type: 'vector',
            tiles: [tile.sendClustering ? withClustering(tile.url, tile.clustering ?? {}, current.tileRadius(tile)) : tile.url],
            minzoom: tile.minzoom,
            maxzoom: tile.maxzoom,
            promoteId: tile.idProperty,
          })
          const layers: string[] = []
          for (const entry of contexts.filter((candidate) => candidate.tile?.id === tile.id)) {
            for (const layer of shapeLayers(entry.context)) addBefore(layer, anchors.pins)
            addBefore(pinLayer(entry.context), anchors.actives)
            addBefore(activePinLayer(entry.context, activeIdOf(entry.context, current)), anchors.live)
            layers.push(...layerList(entry.context, 'tiles'))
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
      if (parts.get(part.name)?.key === part.key) continue
      removePart(part.name)
      parts.set(part.name, part.add())
      if (part.name === 'client' || part.name === 'shapes') uploaded = undefined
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
      !!current.parts &&
      uploaded.parts?.length === current.parts.length &&
      current.parts.every((part, index) => part === uploaded!.parts![index])
    if (!unchanged) {
      const data = dataFor(current, looks)
      for (const entry of pointSources) (map.getSource(entry.source) as GeoJSONSource | undefined)?.setData(pointsOf(data.points, entry.layerIds))
      ;(map.getSource(SHAPES) as GeoJSONSource | undefined)?.setData(data.shapes)
      uploaded = { parts: current.parts, kinds, style: current.featureStyle, groups: groupsKey }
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
    liveUploaded.clear()
    addedImages = []
    uploaded = undefined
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
      const ref = marked[which]
      marked[which] = undefined
      mark(which, ref)
    }
  }

  /** Brings the layers in line with the options: new data, a changed part, another selection. A live update is a `setData` on its own source, not a rebuild. */
  function sync() {
    if (!installed) return
    const current = options()
    byId = allFeatures(current)
    const looks = looksOf(current.kinds)
    reconcile(current, looks)
    upload(current, looks)
    look()
  }

  /** Repaints for the selected place: the pin on top, the greying of other kinds, the keys switched on. */
  function look() {
    if (!installed) return
    const current = options()
    for (const { context, kind } of contexts) {
      if (kind === 'live') continue
      context.activeKind = current.activeKind
      const ids = layerIds(context)
      if (kind !== 'shapes' && map.getLayer(ids.pins)) {
        map.setLayoutProperty(ids.pins, 'icon-image', iconImage(context, 'normal') as never)
        map.setFilter(ids.active, activeFilter(context, activeIdOf(context, current)) as never)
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

  /** Open groups: below the expand zoom one marker with the group's size; from it the centre and its satellites on a ring in screen space, over a disc. */
  function refreshGroups() {
    const source = map.getSource(groupSource) as GeoJSONSource | undefined
    if (!installed || !source) {
      groupPositions = new Map()
      return
    }
    const current = options()
    const expanded = map.getZoom() >= (current.expandZoom ?? 15)
    const signature = JSON.stringify([expanded, expanded ? map.getZoom() : 0, current.activeId, current.promoteOnSelect, (current.groups ?? []).map((group) => [group.id, group.keys])])
    if (signature === groupSignature) return
    groupSignature = signature
    const looks = looksOf(current.kinds)
    const features: GeoJSON.Feature[] = []
    groupPositions = new Map()
    for (const group of liveGroups(current)) {
      const members = group.keys.map((key) => byId.get(key)!).filter(Boolean)
      const promoted = current.promoteOnSelect !== false ? members.find((member) => member.id === current.activeId) : undefined
      const centre = promoted ?? members.find((member) => member.id === group.parent) ?? members[0]!
      const look = (member: SceneFeature) => ({ id: member.id, kind: member.source.kind, color: member.source.kind ? looks.pin(member.source.kind) : '', initial: (member.source as MapPoint).initial ?? (member.source.kind ? looks.initial(member.source.kind) : undefined) ?? '' })
      const centreLook = look(centre)
      if (!expanded) {
        features.push({ type: 'Feature', geometry: { type: 'Point', coordinates: centre.position }, properties: { ...centreLook, id: `group:${group.id}`, group: group.id, count: members.length } })
        continue
      }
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
      groupPositions.set(centre.id, { head: centreHead, centreHead })
      others.forEach((member, index) => {
        const spot = layout.satellites[index]!
        const tip = lngLat(origin.x + spot.dx, origin.y + spot.dy - HEAD_LIFT + HEAD_LIFT * spot.scale)
        groupPositions.set(member.id, { head: lngLat(origin.x + spot.dx, origin.y + spot.dy - HEAD_LIFT), centreHead })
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

  function drawLink() {
    const source = map.getSource(groupLinkSource) as GeoJSONSource | undefined
    if (!source) return
    const found = linkKey === undefined ? undefined : groupPositions.get(linkKey)
    const features: GeoJSON.Feature[] = found && (found.head[0] !== found.centreHead[0] || found.head[1] !== found.centreHead[1]) ? [{ type: 'Feature', geometry: { type: 'LineString', coordinates: [found.centreHead, found.head] }, properties: {} }] : []
    source.setData({ type: 'FeatureCollection', features })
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
    if (entry.kind === 'points' || entry.kind === 'live' || entry.kind === 'groups') {
      const [lng, lat] = (feature.geometry as unknown as { coordinates: Position }).coordinates
      if (entry.kind === 'groups' && properties.group !== undefined) {
        const count = Number(properties.count)
        return { key: `g:${properties.group}`, type: 'group', sourceId: feature.source, tiles: false, label: '', lng, lat, count, groupId: String(properties.group) }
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
          count: Number(properties.point_count),
          clusterId: Number(properties.cluster_id),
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

  map.on('click', onClick)
  map.on('mousemove', onMove)
  map.on('mouseout', () => callbacks.hover(undefined))
  map.on('zoomend', onZoomEnd)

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
  }

  return { install, sync, look, markSelected, markFocused, ring, groupLink, inView, itemsAt, clusterLeaves, clusterZoom, destroy, lookup: (id: string) => byId.get(id), markerScale, imageCount: () => addedImages.length }
}

export type Scene = ReturnType<typeof createScene>
