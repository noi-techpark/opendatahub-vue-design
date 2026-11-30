// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// From what a page passes (layers, or the older `points`, `features` and `tiles`) to what the scene
// draws: client features, live features, tile sources and the list of layers that are on.
import { toRaw } from 'vue'
import type { MapFeature, MapKinds, MapTileSource } from '../../components/maps/MapView/MapView.vue'
import { allLayers, defaultCalloutMinZoom } from './contract'
import type { MapFeatureInput, MapLayerSpec, MapLiveSource, MapTilesSource } from './contract'
import { layerSceneFeatures, sceneFeatures } from './features'
import type { SceneFeature } from './features'
import type { TileSpec } from './scene'
import { symbolGlyph } from './symbols'

/** A layer that is on, as the pins and the legend need it. */
export interface LayerInfo {
  id: string
  kind: string
  title: string
  /** Letter in the disc: the layer's own, the kind's, or the first letter of the title. */
  initial: string
  source: 'features' | 'live' | 'tiles'
}

export interface LiveSet {
  layerId: string
  kind: string
  /** The layer's own glyph, a symbol, over the letter its kind gives. */
  initial?: string
  features: SceneFeature[]
  /** Set only when the source asks for callouts, with the zoom from which pills are drawn. */
  callout?: { minZoom: number }
}

export interface Compiled {
  features: SceneFeature[]
  /** The arrays `features` was made from, which are the same objects while a layer does not change: the scene uploads the static data again only when one of them is new. */
  parts: ReadonlyArray<readonly SceneFeature[]>
  live: LiveSet[]
  tiles: TileSpec[]
  kinds: MapKinds
  layers: LayerInfo[]
  specs: Map<string, MapLayerSpec>
}

// A page that replaces one layer's array (a live update) does not make the others convert again.
const converted = new WeakMap<readonly MapFeatureInput[], Map<string, SceneFeature[]>>()

function featuresOf(layerId: string, kind: string, inputs: readonly MapFeatureInput[], initial: string | undefined): SceneFeature[] {
  const raw = toRaw(inputs)
  const byKey = converted.get(raw) ?? new Map<string, SceneFeature[]>()
  converted.set(raw, byKey)
  const key = `${layerId}\u0000${kind}\u0000${initial ?? ''}`
  const found = byKey.get(key)
  if (found) return found
  const made = layerSceneFeatures(layerId, kind, inputs, initial)
  byKey.set(key, made)
  return made
}

const firstLetter = (title: string) => (title.trim()[0] ?? '').toUpperCase()

/** The glyph a layer's marker puts in place of the letter, when it names a symbol. */
const glyphOf = (spec: MapLayerSpec): string | undefined => (spec.marker?.symbol ? symbolGlyph(spec.marker.symbol) : undefined)

/** The kind's colour, letter and name as the layers state them, over what the page's `kinds` says. */
function kindsOf(specs: readonly MapLayerSpec[], kinds: MapKinds | undefined): MapKinds {
  const out: MapKinds = { ...kinds }
  for (const spec of specs) {
    const kind = spec.kind ?? spec.id
    out[kind] = {
      color: spec.color ?? kinds?.[kind]?.color,
      label: kinds?.[kind]?.label ?? spec.title,
      initial: spec.initial ?? kinds?.[kind]?.initial ?? firstLetter(spec.title),
    }
  }
  return out
}

function tileSpecOf(spec: MapLayerSpec, source: MapTilesSource, keys: MapLayerSpec[], hidden: Set<string>): TileSpec {
  const kind = spec.kind ?? spec.id
  return {
    id: `mapview-tiles-${spec.id}`,
    layerId: spec.id,
    url: source.url,
    layers: source.layers,
    minzoom: source.minzoom,
    maxzoom: source.maxzoom,
    bounds: source.bounds,
    kind,
    ...(glyphOf(spec) ? { initial: glyphOf(spec) } : {}),
    idProperty: source.idProperty ?? 'id',
    ...(source.recordIdProperty ? { recordIdProperty: source.recordIdProperty } : {}),
    labelProperty: source.titleProperty,
    titleLangProperty: source.titleLangProperty,
    clustering: source.serverClustering ? {} : false,
    sendClustering: !!source.serverClustering,
    tileProps: source.tileProperties,
    filter: source.filter,
    keys: keys.map((key) => ({ id: key.id, kind: key.kind ?? key.id, hidden: hidden.has(key.id), initial: glyphOf(key) })),
  }
}

/** Layers in: everything the scene draws from the layers that are on (`visible` undefined means all). */
export function compileLayers(specs: readonly MapLayerSpec[], visible: readonly string[] | undefined, kinds: MapKinds | undefined, overrides?: ReadonlyMap<string, readonly MapFeatureInput[]>): Compiled {
  const tree = allLayers(specs)
  const isOn = (spec: MapLayerSpec) => !visible || visible.includes(spec.id)
  const compiled: Compiled = { features: [], parts: [], live: [], tiles: [], kinds: kindsOf(tree, kinds), layers: [], specs: new Map(tree.map((spec) => [spec.id, spec])) }
  const info = (spec: MapLayerSpec, source: LayerInfo['source']): LayerInfo => {
    const kind = spec.kind ?? spec.id
    return { id: spec.id, kind, title: spec.title, initial: glyphOf(spec) ?? compiled.kinds[kind]?.initial ?? firstLetter(spec.title), source }
  }
  for (const spec of tree) {
    const source = spec.source
    if (!source || !isOn(spec)) continue
    const children = allLayers(spec.children ?? [])
    if (source.type === 'tiles') {
      const hiddenKeys = new Set(children.filter((child) => !isOn(child)).map((child) => child.id))
      if (children.length && children.every((child) => hiddenKeys.has(child.id))) continue
      compiled.tiles.push(tileSpecOf(spec, source, children, hiddenKeys))
      if (!children.length) compiled.layers.push(info(spec, 'tiles'))
      for (const child of children) if (!hiddenKeys.has(child.id)) compiled.layers.push(info(child, 'tiles'))
      continue
    }
    const kind = spec.kind ?? spec.id
    const features = featuresOf(spec.id, kind, overrides?.get(spec.id) ?? (source as { features: readonly MapFeatureInput[] }).features, glyphOf(spec))
    compiled.layers.push(info(spec, source.type))
    if (source.type === 'live') compiled.live.push({ layerId: spec.id, kind, features, initial: glyphOf(spec), ...(source.marker === 'callout' ? { callout: { minZoom: source.calloutMinZoom ?? defaultCalloutMinZoom } } : {}) })
    else {
      compiled.features.push(...features)
      ;(compiled.parts as Array<readonly SceneFeature[]>).push(features)
    }
  }
  return compiled
}

/** The older inputs as layers: one implicit layer per kind, and a tile layer per source. */
export function compileLegacy(points: readonly MapFeature[], features: readonly MapFeature[], tiles: readonly MapTileSource[], kinds: MapKinds | undefined): Compiled {
  const scene = sceneFeatures([...points, ...features])
  const layers: LayerInfo[] = []
  const seen = new Set<string>()
  for (const feature of scene) {
    if (feature.isShape && !feature.source.kind) continue
    if (seen.has(feature.layerId)) continue
    seen.add(feature.layerId)
    const kind = feature.layerId
    layers.push({ id: kind, kind, title: kinds?.[kind]?.label ?? kind, initial: kinds?.[kind]?.initial ?? ((feature.source as { initial?: string }).initial ?? ''), source: 'features' })
  }
  const tileSpecs: TileSpec[] = tiles.map((tile, index) => ({ ...tile, id: `mapview-tiles-${index}`, layerId: tile.kind ?? `tiles-${index}`, idProperty: tile.idProperty ?? 'id', sendClustering: true }))
  for (const tile of tileSpecs) {
    if (seen.has(tile.layerId)) continue
    seen.add(tile.layerId)
    layers.push({ id: tile.layerId, kind: tile.kind ?? '', title: kinds?.[tile.kind ?? '']?.label ?? tile.layerId, initial: tile.initial ?? kinds?.[tile.kind ?? '']?.initial ?? '', source: 'tiles' })
  }
  return { features: scene, parts: [scene], live: [], tiles: tileSpecs, kinds: kinds ?? {}, layers, specs: new Map() }
}

export type { MapLiveSource }
