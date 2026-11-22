// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Stand-in for maplibre-gl in happy-dom, which has no WebGL: records what the components ask of
// the map and lets a test fire the map's events and choose what it "renders".
type Handler = (event?: unknown) => void

interface Layer {
  id: string
  source: string
}

export const fakes = {
  maps: [] as FakeMap[],
  markers: [] as FakeMarker[],
  fail: false,
  rendered: [] as Array<{ properties: Record<string, unknown>; geometry: { type: 'Point'; coordinates: [number, number] } }>,
  reset() {
    this.maps = []
    this.markers = []
    this.rendered = []
    this.fail = false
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
  getClusterExpansionZoom = async () => 12
}

export class FakeMap {
  handlers = new Map<string, Handler[]>()
  sources = new Map<string, FakeSource>()
  layers: Layer[] = []
  controls: unknown[] = []
  calls: Array<[string, ...unknown[]]> = []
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
  fire(name: string, event?: unknown) {
    for (const handler of this.handlers.get(name) ?? []) handler(event)
  }
  addControl(control: unknown) {
    this.controls.push(control)
  }
  addSource(id: string, spec: Record<string, unknown>) {
    this.sources.set(id, new FakeSource(spec))
  }
  getSource(id: string) {
    return this.sources.get(id)
  }
  removeSource(id: string) {
    this.sources.delete(id)
  }
  addLayer(layer: Layer) {
    this.layers.push(layer)
  }
  getLayer(id: string) {
    return this.layers.find((layer) => layer.id === id)
  }
  removeLayer(id: string) {
    this.layers = this.layers.filter((layer) => layer.id !== id)
  }
  queryRenderedFeatures() {
    return fakes.rendered
  }
  getZoom() {
    return this.zoom
  }
  getBounds() {
    return { getWest: () => 10, getSouth: () => 46, getEast: () => 12, getNorth: () => 47 }
  }
  getCanvas() {
    return document.createElement('canvas')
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
  removed = false
  constructor(public options: { element: HTMLElement; anchor?: string }) {
    fakes.markers.push(this)
  }
  setLngLat(lngLat: [number, number]) {
    this.lngLat = lngLat
    return this
  }
  addTo() {
    document.body.appendChild(this.options.element)
    return this
  }
  remove() {
    this.removed = true
    this.options.element.remove()
  }
}

export class FakeNavigationControl {}

export class FakeLngLatBounds {
  points: Array<[number, number]> = []
  extend(point: [number, number]) {
    this.points.push(point)
    return this
  }
}

let workerUrl = ''
export { FakeMap as Map, FakeMarker as Marker, FakeNavigationControl as NavigationControl, FakeLngLatBounds as LngLatBounds }
export const setWorkerUrl = (url: string) => {
  workerUrl = url
}
export const getWorkerUrl = () => workerUrl
