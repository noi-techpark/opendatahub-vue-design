// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Stand-in for terra-draw and its MapLibre adapter: keeps the features it is given, remembers the
// mode, and lets a test finish a drawing the way a pointer would.
type Feature = { id: string; type: 'Feature'; geometry: { type: string; coordinates: unknown }; properties: Record<string, unknown> }
type Listener = (id: string, context: { mode: string; action: string }) => void

export const drawn = {
  instances: [] as FakeTerraDraw[],
  reset() {
    this.instances = []
  },
}

export class FakeTerraDraw {
  features: Feature[] = []
  mode = ''
  selected: string | undefined
  enabled = false
  stopped = false
  listeners: Listener[] = []
  private counter = 0
  constructor(public options: { modes: Array<{ options: Record<string, unknown> }> }) {
    drawn.instances.push(this)
  }
  on(_event: string, listener: Listener) {
    this.listeners.push(listener)
  }
  start() {
    this.enabled = true
  }
  stop() {
    this.enabled = false
    this.stopped = true
  }
  setMode(mode: string) {
    this.mode = mode
  }
  clear() {
    this.features = []
  }
  getSnapshot() {
    return this.features
  }
  addFeatures(features: Array<{ geometry: Feature['geometry']; properties: Record<string, unknown> }>) {
    for (const feature of features) this.features.push({ id: `f${++this.counter}`, type: 'Feature', ...feature })
    return features.map(() => ({ valid: true }))
  }
  removeFeatures(ids: string[]) {
    this.features = this.features.filter((feature) => !ids.includes(feature.id))
  }
  selectFeature(id: string) {
    this.selected = id
  }
  /** What a pointer does: a finished drawing in the current mode, or an edit of the existing shape. */
  finishDrawing(geometry: Feature['geometry']) {
    this.addFeatures([{ geometry, properties: { mode: this.mode } }])
    const feature = this.features[this.features.length - 1]!
    for (const listener of this.listeners) listener(feature.id, { mode: this.mode, action: 'draw' })
  }
  finishEdit(geometry: Feature['geometry']) {
    this.features[0]!.geometry = geometry
    for (const listener of this.listeners) listener(this.features[0]!.id, { mode: 'select', action: 'dragCoordinate' })
  }
}

class FakeMode {
  options: Record<string, unknown>
  constructor(options: Record<string, unknown> = {}) {
    this.options = options
  }
}

export {
  FakeTerraDraw as TerraDraw,
  FakeMode as TerraDrawPointMode,
  FakeMode as TerraDrawLineStringMode,
  FakeMode as TerraDrawPolygonMode,
  FakeMode as TerraDrawRectangleMode,
  FakeMode as TerraDrawSelectMode,
}
export class TerraDrawMapLibreGLAdapter {
  constructor(public options: { map: unknown }) {}
}
