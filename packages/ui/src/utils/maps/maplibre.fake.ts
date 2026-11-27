// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Stand-in for maplibre-gl in happy-dom, which has no WebGL: records what the components ask of
// the map and lets a test fire the map's events and choose what it "renders".
type Handler = (event?: unknown) => void

interface Layer {
  id: string
  source: string
  [key: string]: unknown
}

export interface RenderedFeature {
  source: string
  layer?: string
  sourceLayer?: string
  properties: Record<string, unknown>
  geometry: { type: string; coordinates: unknown }
}

export const fakes = {
  maps: [] as FakeMap[],
  markers: [] as FakeMarker[],
  fail: false,
  /** Sources whose tiles are still loading; `isSourceLoaded` is false for them. */
  loading: new Set<string>(),
  rendered: [] as RenderedFeature[],
  /** What `querySourceFeatures` finds in the loaded tiles, drawn in view or not; `rendered` when unset. */
  loaded: undefined as RenderedFeature[] | undefined,
  /** Leaves `getClusterLeaves` hands out, by cluster id. */
  leaves: {} as Record<number, string[]>,
  /** Where a leaf is, by its id; leaves without a position come without geometry. */
  positions: {} as Record<string, [number, number]>,
  reset() {
    this.maps = []
    this.markers = []
    this.rendered = []
    this.loaded = undefined
    this.leaves = {}
    this.positions = {}
    this.fail = false
    this.loading = new Set()
  },
}

export class FakeSource {
  data: unknown
  constructor(public spec: Record<string, unknown>) {
    this.data = spec.data
  }
  setData(data: unknown) {
    this.data = data
  }
  setTiles(tiles: string[]) {
    this.spec = { ...this.spec, tiles }
  }
  getClusterExpansionZoom = async () => 12
  getClusterLeaves = async (id: number, limit: number, offset: number) =>
    (fakes.leaves[id] ?? [])
      .slice(offset, offset + limit)
      .map((leaf) => ({ properties: { id: leaf }, ...(fakes.positions[leaf] ? { geometry: { type: 'Point', coordinates: fakes.positions[leaf] } } : {}) }))
}

export class FakeMap {
  handlers = new Map<string, Handler[]>()
  sources = new Map<string, FakeSource>()
  layers: Layer[] = []
  controls: unknown[] = []
  images = new Map<string, unknown>()
  imageOptions = new Map<string, Record<string, unknown> | undefined>()
  states: Array<{ target: unknown; state: unknown }> = []
  layout: Array<[string, string, unknown]> = []
  filters = new Map<string, unknown>()
  resolver: ((id: string) => unknown) | undefined
  calls: Array<[string, ...unknown[]]> = []
  canvas = { clientWidth: 1000, clientHeight: 600, style: {} as Record<string, string>, getBoundingClientRect: () => ({ left: 0, top: 0 }) }
  removed = false
  zoom = 8
  constructor(public options: Record<string, unknown>) {
    if (fakes.fail) throw new Error('WebGL is not available')
    fakes.maps.push(this)
    this.zoom = Number(options.zoom ?? 8)
  }
  on(name: string, handler: Handler) {
    this.handlers.set(name, [...(this.handlers.get(name) ?? []), handler])
    return this
  }
  off(name: string, handler: Handler) {
    this.handlers.set(name, (this.handlers.get(name) ?? []).filter((item) => item !== handler))
    return this
  }
  fire(name: string, event?: unknown) {
    for (const handler of this.handlers.get(name) ?? []) handler(event)
  }
  once(name: string, handler: Handler) {
    const wrapper: Handler = (event) => {
      this.off(name, wrapper)
      handler(event)
    }
    return this.on(name, wrapper)
  }
  addControl(control: unknown, position?: string) {
    this.controls.push(control)
    this.calls.push(['addControl', control, position])
  }
  removeControl(control: unknown) {
    this.controls = this.controls.filter((item) => item !== control)
    this.calls.push(['removeControl', control])
  }
  setZoom(zoom: number) {
    this.zoom = zoom
    this.calls.push(['setZoom', zoom])
  }
  setMissingStyleImageResolver(resolver: (id: string) => unknown) {
    this.resolver = resolver
  }
  hasImage(id: string) {
    return this.images.has(id)
  }
  addImage(id: string, image: unknown, options?: Record<string, unknown>) {
    this.images.set(id, image)
    this.imageOptions.set(id, options)
  }
  addSource(id: string, spec: Record<string, unknown>) {
    this.sources.set(id, new FakeSource(spec))
  }
  getSource(id: string) {
    return this.sources.get(id)
  }
  isSourceLoaded(id: string) {
    return !fakes.loading.has(id)
  }
  removeSource(id: string) {
    this.sources.delete(id)
  }
  addLayer(layer: Layer, before?: string) {
    const at = before === undefined ? -1 : this.layers.findIndex((item) => item.id === before)
    if (at < 0) this.layers.push(layer)
    else this.layers.splice(at, 0, layer)
  }
  getLayer(id: string) {
    return this.layers.find((layer) => layer.id === id)
  }
  removeLayer(id: string) {
    this.layers = this.layers.filter((layer) => layer.id !== id)
  }
  setLayoutProperty(id: string, name: string, value: unknown) {
    this.layout.push([id, name, value])
  }
  removeImage(id: string) {
    this.images.delete(id)
  }
  unproject([x, y]: [number, number]) {
    return { lng: 11 + (x - 100) / 10000, lat: 46.5 - (y - 100) / 10000 }
  }
  paints: Array<[string, string, unknown]> = []
  setPaintProperty(id: string, name: string, value: unknown) {
    this.paints.push([id, name, value])
  }
  setFilter(id: string, filter: unknown) {
    this.filters.set(id, filter)
  }
  setFeatureState(target: unknown, state: unknown) {
    this.states.push({ target, state })
  }
  queryRenderedFeatures(first?: unknown, second?: { layers?: string[] }) {
    const layers = (Array.isArray(first) ? second : (first as { layers?: string[] } | undefined))?.layers
    return fakes.rendered.filter((feature) => !layers || !feature.layer || layers.includes(feature.layer))
  }
  querySourceFeatures(source: string, options?: { sourceLayer?: string }) {
    return (fakes.loaded ?? fakes.rendered).filter((feature) => feature.source === source && (!options?.sourceLayer || feature.sourceLayer === options.sourceLayer))
  }
  project() {
    return { x: 100, y: 100 }
  }
  getZoom() {
    return this.zoom
  }
  getCenter() {
    return { lng: 11, lat: 46.5 }
  }
  getBounds() {
    return { getWest: () => 10, getSouth: () => 46, getEast: () => 12, getNorth: () => 47 }
  }
  getCanvas() {
    return this.canvas
  }
  setStyle(style: string) {
    this.calls.push(['setStyle', style])
    this.sources.clear()
    this.layers = []
    this.fire('style.load')
  }
  easeTo(options: unknown) {
    this.calls.push(['easeTo', options])
  }
  fitBounds(bounds: unknown, options: unknown) {
    this.calls.push(['fitBounds', bounds, options])
  }
  resize() {
    this.calls.push(['resize'])
  }
  remove() {
    this.removed = true
  }
}

export class FakeMarker {
  lngLat: [number, number] | undefined
  removed = true
  constructor(public options: { element: HTMLElement; anchor?: string }) {
    fakes.markers.push(this)
  }
  offset: [number, number] | undefined
  setOffset(offset: [number, number]) {
    this.offset = offset
    return this
  }
  setLngLat(lngLat: [number, number]) {
    this.lngLat = lngLat
    return this
  }
  addTo() {
    this.removed = false
    document.body.appendChild(this.options.element)
    return this
  }
  remove() {
    this.removed = true
    this.options.element.remove()
  }
}

export class FakeNavigationControl {}

export class FakeAttributionControl {
  constructor(public options: { compact?: boolean; customAttribution?: string | string[] } = {}) {}
}

export class FakeLngLatBounds {
  points: Array<[number, number]> = []
  extend(point: [number, number]) {
    this.points.push(point)
    return this
  }
}

let workerUrl = ''
export { FakeMap as Map, FakeMarker as Marker, FakeNavigationControl as NavigationControl, FakeAttributionControl as AttributionControl, FakeLngLatBounds as LngLatBounds }
export const setWorkerUrl = (url: string) => {
  workerUrl = url
}
export const getWorkerUrl = () => workerUrl
