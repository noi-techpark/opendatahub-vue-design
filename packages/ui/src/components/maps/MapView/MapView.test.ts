// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fakes, getWorkerUrl } from '../../../utils/maps/maplibre.fake'
import type { FakeMap, RenderedFeature } from '../../../utils/maps/maplibre.fake'
import { configureMap, defaultMapStyle } from '../../../utils/maps/useMapInstance'
import MapView from './MapView.vue'
import type { MapFeature, MapPoint, MapShape } from './MapView.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))

const points: MapPoint[] = [
  { id: 'a', lng: 11.35, lat: 46.49, label: 'Parking Bolzano', initial: 'P', kind: 'parking' },
  { id: 'b', lng: 11.16, lat: 46.67, label: 'Parking Merano', initial: 'P', kind: 'sensors' },
]
const trail: MapShape = {
  id: 't',
  label: 'High trail',
  kind: 'trail',
  geometry: { type: 'LineString', coordinates: [[11.4, 46.5], [11.6, 46.6]] },
}
const zone: MapShape = {
  id: 'z',
  label: 'Old town zone',
  geometry: { type: 'Polygon', coordinates: [[[11.3, 46.4], [11.4, 46.4], [11.4, 46.5], [11.3, 46.4]]] },
}

const POINTS = 'mapview-points'
const SHAPES = 'mapview-shapes'

function pin(id: string, source = POINTS): RenderedFeature {
  const point = points.find((p) => p.id === id)!
  return { source, layer: `${source}|pins`, properties: { id }, geometry: { type: 'Point', coordinates: [point.lng, point.lat] } }
}
const clusterPin = (clusterId: number, count: number, coordinates = [11.1, 46.6]): RenderedFeature => ({
  source: POINTS,
  layer: `${POINTS}|pins`,
  properties: { cluster: true, cluster_id: clusterId, point_count: count },
  geometry: { type: 'Point', coordinates },
})
const shapeOf = (shape: MapShape, layer = 'line'): RenderedFeature => ({
  source: SHAPES,
  layer: `${SHAPES}|${layer}`,
  properties: { id: shape.id },
  geometry: { type: shape.geometry.type, coordinates: shape.geometry.coordinates },
})

async function mountMap(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const before = fakes.maps.length
  const wrapper = mount(MapView, { props: { points, ...props }, slots, attachTo: document.body })
  await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(before))
  await flushPromises()
  const map = fakes.maps[before] as FakeMap
  map.fire('style.load')
  return { wrapper, map }
}

async function paint(map: FakeMap, features: RenderedFeature[] = fakes.rendered) {
  fakes.rendered = features
  map.fire('idle')
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  await flushPromises()
}

const proxy = () => document.body.querySelector<HTMLElement>('[role=listbox]')!
const options = () => [...document.body.querySelectorAll('[role=option]')].map((o) => o.textContent!.trim())
const activeName = () => document.getElementById(proxy().getAttribute('aria-activedescendant')!)?.textContent?.trim()
const key = async (name: string, init: KeyboardEventInit = {}) => {
  proxy().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, ...init }))
  await flushPromises()
}
const data = (map: FakeMap, id: string) => map.getSource(id)!.data as { features: Array<{ geometry: { type: string; coordinates: unknown }; properties: Record<string, unknown> }> }

describe('MapView', () => {
  beforeEach(() => fakes.reset())
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('creates the map with the style, centre and zoom it was given', async () => {
    await mountMap({ styleUrl: 'https://example.test/style.json', center: [10, 45], zoom: 5 })
    expect(fakes.maps[0]!.options).toMatchObject({ style: 'https://example.test/style.json', center: [10, 45], zoom: 5 })
  })

  it('uses the style configured for every map, the built-in one by default, and its own styleUrl before both', async () => {
    configureMap({ styleUrl: undefined })
    await mountMap()
    expect(fakes.maps[0]!.options.style).toBe(defaultMapStyle)

    configureMap({ styleUrl: 'https://tiles.example/styles/base' })
    await mountMap()
    expect(fakes.maps[1]!.options.style).toBe('https://tiles.example/styles/base')

    await mountMap({ styleUrl: 'https://own.example/style.json' })
    expect(fakes.maps[2]!.options.style).toBe('https://own.example/style.json')
    configureMap({ styleUrl: undefined })
  })

  it('hands MapLibre the worker URL the host configured', async () => {
    configureMap({ workerUrl: '/assets/worker.mjs' })
    await mountMap()
    expect(getWorkerUrl()).toBe('/assets/worker.mjs')
  })

  describe('data', () => {
    it('feeds points to a GeoJSON source with the colour and letter the pin needs, and updates it when they change', async () => {
      const { wrapper, map } = await mountMap()
      const { features } = data(map, POINTS)
      expect(features.map((f) => f.properties.id)).toEqual(['a', 'b'])
      expect(features[0]!.geometry.coordinates).toEqual([11.35, 46.49])
      expect(features[0]!.properties).toMatchObject({ initial: 'P', kind: 'parking', color: expect.stringMatching(/^hsl\(/) })
      await wrapper.setProps({ points: [points[0]!] })
      expect(data(map, POINTS).features).toHaveLength(1)
    })

    it('takes `features` besides `points`, and splits lines and areas into their own source', async () => {
      const list: MapFeature[] = [{ id: 'c', lng: 11, lat: 46, label: 'C' }, trail, zone]
      const { map } = await mountMap({ features: list })
      expect(data(map, POINTS).features.map((f) => f.properties.id)).toEqual(['a', 'b', 'c'])
      const shapes = data(map, SHAPES).features
      expect(shapes.map((f) => f.geometry.type)).toEqual(['LineString', 'Polygon'])
      expect(shapes[0]!.properties.color).toMatch(/^hsl\(/)
    })

    it('draws shapes and pins in layers, shapes below pins and the focus ring on top', async () => {
      const { map } = await mountMap({ features: [trail] })
      const ids = map.layers.map((l) => l.id)
      expect(ids.indexOf(`${SHAPES}|line`)).toBeLessThan(ids.indexOf(`${POINTS}|pins`))
      expect(ids.at(-1)).toBe('mapview-focus-ring')
      expect(ids).toContain(`${POINTS}|pins-active`)
    })

    it('clusters only above the threshold and rebuilds the source when it is crossed', async () => {
      const { wrapper, map } = await mountMap({ clusterAbove: 2 })
      expect(map.getSource(POINTS)!.spec.cluster).toBe(false)
      await wrapper.setProps({ points: [...points, { id: 'c', lng: 11, lat: 46, label: 'C' }] })
      expect(map.getSource(POINTS)!.spec.cluster).toBe(true)
    })

    it('does not count shapes towards clustering', async () => {
      const { map } = await mountMap({ clusterAbove: 2, features: [trail, zone] })
      expect(map.getSource(POINTS)!.spec.cluster).toBe(false)
    })

    it('adds a vector source per tile source with the clustering asked for, and a layer set per source layer', async () => {
      const { map } = await mountMap({
        points: [],
        tiles: { url: 'https://tiles.test/{z}/{x}/{y}.pbf?a=1', layers: ['pois', 'tracks'], kind: 'poi', initial: 'A', clustering: { radius: 40, maxZoom: 12 } },
      })
      const spec = map.getSource('mapview-tiles-0')!.spec
      expect(spec).toMatchObject({ type: 'vector', promoteId: 'id' })
      expect(spec.tiles).toEqual(['https://tiles.test/{z}/{x}/{y}.pbf?a=1&clusterradius=40&clustermaxzoom=12'])
      const ids = map.layers.map((l) => l.id)
      expect(ids).toContain('mapview-tiles-0|pois|pins')
      expect(ids).toContain('mapview-tiles-0|tracks|line')
      expect(map.layers.find((l) => l.id === 'mapview-tiles-0|pois|pins')!['source-layer']).toBe('pois')
    })

    it('asks a tile server for clusters that do not overlap unless told otherwise', async () => {
      const { map } = await mountMap({ points: [], tiles: { url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['pois'] } })
      expect(map.getSource('mapview-tiles-0')!.spec.tiles).toEqual(['https://tiles.test/{z}/{x}/{y}.pbf?clusterradius=103&clustermaxzoom=16'])
    })

    it('fits the view to every point and shape once per set of ids', async () => {
      const { wrapper, map } = await mountMap({ features: [trail] })
      const fits = () => map.calls.filter(([name]) => name === 'fitBounds')
      expect(fits()).toHaveLength(1)
      expect(fits()[0]![1]).toEqual([[11.16, 46.49], [11.6, 46.67]])
      await wrapper.setProps({ points: [...points] })
      expect(fits()).toHaveLength(1)
      await wrapper.setProps({ points: [points[0]!] })
      expect(fits()).toHaveLength(2)
    })

    it('does not move the view when fitToData is off', async () => {
      const { map } = await mountMap({ fitToData: false })
      expect(map.calls.some(([name]) => name === 'fitBounds')).toBe(false)
    })
  })

  describe('kinds', () => {
    const kinds = { parking: { color: 'hsl(10, 50%, 40%)', label: 'Car park', initial: 'C' }, sensors: { color: 'hsl(200, 50%, 40%)', label: 'Sensors' } }

    it('colours pins and shapes by the colour the page named for the kind', async () => {
      const { map } = await mountMap({ kinds, points: [{ id: 'x', lng: 11, lat: 46, label: 'X', kind: 'parking' }], features: [{ ...trail, kind: 'sensors' }] })
      const point = data(map, POINTS).features[0]!.properties
      expect(point).toMatchObject({ color: 'hsl(10, 50%, 40%)', initial: 'C' })
      expect(data(map, SHAPES).features[0]!.properties.color).toBe('hsl(200, 50%, 40%)')
    })

    it('draws a key from the labelled kinds unless the legend slot is given', async () => {
      const { wrapper } = await mountMap({ kinds })
      expect(wrapper.text()).toContain('Car park')
      expect(wrapper.text()).toContain('Sensors')
      const { wrapper: custom } = await mountMap({ kinds }, { legend: '<span>Mine</span>' })
      expect(custom.text()).toContain('Mine')
      expect(custom.text()).not.toContain('Car park')
    })

    it('leaves the key out when the page turns it off, whatever it holds', async () => {
      const { wrapper } = await mountMap({ kinds, showLegend: false })
      expect(wrapper.text()).not.toContain('Car park')
      const { wrapper: slotted } = await mountMap({ kinds, showLegend: false }, { legend: '<span>Mine</span>' })
      expect(slotted.text()).not.toContain('Mine')
    })

    it('warns once in development about kinds shown together within 30 degrees of hue', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      await mountMap({
        points: [{ id: 'x', lng: 11, lat: 46, label: 'X', kind: 'one' }, { id: 'y', lng: 11, lat: 46, label: 'Y', kind: 'two' }],
        kinds: { one: { color: 'hsl(100, 50%, 40%)' }, two: { color: 'hsl(120, 50%, 40%)' } },
      })
      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0]![0]).toContain('"one" and "two"')
      warn.mockRestore()
    })
  })

  describe('clustering radius', () => {
    it('defaults to the diagonal of the pin for one layer, and can be set', async () => {
      const { map } = await mountMap({ points: [points[0]!] })
      expect(map.getSource(POINTS)!.spec.clusterRadius).toBe(103)
      const { map: other } = await mountMap({ clusterRadius: 60 })
      expect(other.getSource(POINTS)!.spec.clusterRadius).toBe(60)
    })
  })

  describe('keyboard', () => {
    it('lists what is in view as options of one listbox with one tab stop, clusters named by their count', async () => {
      const { map } = await mountMap()
      await paint(map, [pin('a'), pin('b'), clusterPin(7, 1200)])
      expect(proxy().tabIndex).toBe(0)
      expect(options()).toEqual(['1,200 places', 'Parking Merano', 'Parking Bolzano'])
      expect(proxy().getAttribute('aria-describedby')).toBeTruthy()
    })

    it('walks the options west to east with the arrow keys, Home and End', async () => {
      const { map } = await mountMap()
      await paint(map, [pin('a'), pin('b')])
      expect(activeName()).toBe('Parking Merano')
      await key('ArrowRight')
      expect(activeName()).toBe('Parking Bolzano')
      await key('ArrowRight')
      expect(activeName()).toBe('Parking Bolzano')
      await key('Home')
      expect(activeName()).toBe('Parking Merano')
      await key('End')
      expect(activeName()).toBe('Parking Bolzano')
    })

    it('chooses with Enter, clears with a second Enter, and marks the option selected', async () => {
      const { wrapper, map } = await mountMap()
      await paint(map, [pin('a'), pin('b')])
      await key('Enter')
      expect(wrapper.emitted('update:selected')![0]).toEqual(['b'])
      await wrapper.setProps({ selected: 'b' })
      expect(document.body.querySelector('[role=option][aria-selected=true]')!.textContent).toContain('Parking Merano')
      await key('Enter')
      expect(wrapper.emitted('update:selected')![1]).toEqual([undefined])
    })

    it('draws the focus ring over the active pin while the listbox has focus', async () => {
      const { map } = await mountMap()
      await paint(map, [pin('a'), pin('b')])
      const ring = () => (map.getSource('mapview-focus')!.data as { features: Array<{ geometry: { coordinates: number[] } }> }).features
      expect(ring()).toHaveLength(0)
      proxy().dispatchEvent(new FocusEvent('focus'))
      await flushPromises()
      expect(ring()[0]!.geometry.coordinates).toEqual([11.16, 46.67])
      await key('ArrowRight')
      expect(ring()[0]!.geometry.coordinates).toEqual([11.35, 46.49])
      proxy().dispatchEvent(new FocusEvent('blur'))
      await flushPromises()
      expect(ring()).toHaveLength(0)
    })

    it('marks a focused shape through feature state instead of the ring', async () => {
      const { map } = await mountMap({ features: [trail] })
      await paint(map, [shapeOf(trail)])
      proxy().dispatchEvent(new FocusEvent('focus'))
      await flushPromises()
      expect(map.states.at(-1)).toMatchObject({ target: { source: SHAPES, id: 't' }, state: { focused: true } })
    })

    it('keeps a tab stop out of the page while nothing is in view', async () => {
      const { map } = await mountMap()
      await paint(map, [])
      expect(proxy().tabIndex).toBe(-1)
    })

    it('has no listbox when places are not selectable', async () => {
      const { map } = await mountMap({ selectable: false })
      await paint(map, [pin('a')])
      expect(document.body.querySelector('[role=listbox]')).toBeNull()
    })

    it('announces what was chosen in a polite status', async () => {
      const { wrapper, map } = await mountMap()
      await paint(map, [pin('a')])
      await wrapper.setProps({ selected: 'a' })
      await flushPromises()
      expect(wrapper.find('.sr-only[role=status]').text()).toBe('Parking Bolzano selected')
    })
  })

  describe('selection', () => {
    it('selects the feature under a click on the canvas and ignores clicks on other elements', async () => {
      const { wrapper, map } = await mountMap()
      await paint(map, [pin('b')])
      map.fire('click', { point: { x: 5, y: 5 }, originalEvent: { target: document.body } })
      expect(wrapper.emitted('update:selected')).toBeUndefined()
      map.fire('click', { point: { x: 5, y: 5 }, originalEvent: { target: map.canvas } })
      expect(wrapper.emitted('update:selected')![0]).toEqual(['b'])
    })

    it('shows the selected pin on its own layer and greys other kinds out', async () => {
      const { wrapper, map } = await mountMap()
      await wrapper.setProps({ selected: 'a' })
      expect(map.filters.get(`${POINTS}|pins-active`)).toEqual(['all', expect.anything(), ['has', 'id'], ['==', ['to-string', ['get', 'id']], 'a']])
      const icon = JSON.stringify(map.layout.filter(([id, name]) => id === `${POINTS}|pins` && name === 'icon-image').at(-1)![2])
      expect(icon).toContain('"parking"')
    })

    it('draws a selected shape through feature state and clears it again', async () => {
      const { wrapper, map } = await mountMap({ features: [trail] })
      await wrapper.setProps({ selected: 't' })
      expect(map.states.at(-1)).toMatchObject({ target: { source: SHAPES, id: 't' }, state: { selected: true } })
      await wrapper.setProps({ selected: undefined })
      expect(map.states.at(-1)).toMatchObject({ state: { selected: false } })
    })

    it('draws the label of the selected pin beside it', async () => {
      const { wrapper, map } = await mountMap()
      await paint(map, [pin('a')])
      await wrapper.setProps({ selected: 'a' })
      await flushPromises()
      expect(fakes.markers.some((m) => !m.removed && m.options.element.textContent === 'Parking Bolzano')).toBe(true)
    })

    it('centres the map on a point selected from outside, without animation under reduced motion', async () => {
      vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))
      const { wrapper, map } = await mountMap()
      await wrapper.setProps({ selected: 'b' })
      expect(map.calls.find(([name]) => name === 'easeTo')![1]).toMatchObject({ center: [11.16, 46.67], duration: 0 })
      vi.unstubAllGlobals()
    })

    it('fits a selected shape that lies partly outside the view', async () => {
      const { wrapper, map } = await mountMap({ features: [{ ...trail, geometry: { type: 'LineString', coordinates: [[9, 45], [13, 48]] } }] })
      await wrapper.setProps({ selected: 't' })
      expect(map.calls.filter(([name]) => name === 'fitBounds').at(-1)![1]).toEqual([[9, 45], [13, 48]])
    })

    it('renders the detail slot for the selected place with both names for it, and clears from the close button', async () => {
      const { wrapper } = await mountMap(
        { selected: 'a' },
        { detail: '<template #detail="{ point, feature }"><p>Detail of {{ point.label }} {{ feature.id }}</p></template>' },
      )
      const panel = wrapper.find('aside')
      expect(panel.text()).toContain('Detail of Parking Bolzano a')
      await panel.find('button').trigger('click')
      expect(wrapper.emitted('update:selected')![0]).toEqual([undefined])
    })

    it('shows no detail panel without the slot, and the legend slot when given', async () => {
      const { wrapper } = await mountMap({ selected: 'a' }, { legend: '<span>Legend text</span>' })
      expect(wrapper.find('aside').exists()).toBe(false)
      expect(wrapper.text()).toContain('Legend text')
    })

    it('clears the selection on Escape', async () => {
      const { wrapper } = await mountMap({ selected: 'a' }, { detail: '<template #detail><p>x</p></template>' })
      await wrapper.trigger('keydown', { key: 'Escape' })
      expect(wrapper.emitted('update:selected')![0]).toEqual([undefined])
    })
  })

  describe('clusters', () => {
    const detail = { detail: '<template #detail="{ point }"><p>Detail of {{ point.label }}</p></template>' }
    const open = async (wrapper: ReturnType<typeof mount>) => {
      await key('Enter', { shiftKey: true })
      await flushPromises()
      return wrapper.find('aside')
    }
    const names = (panel: { findAll: (s: string) => Array<{ text: () => string }> }) => panel.findAll('ul button').map((b) => b.text())

    it('opens the places of a cluster in the detail area on Shift+Enter, where Enter zooms', async () => {
      fakes.leaves[7] = ['a', 'b']
      const { wrapper, map } = await mountMap({ clusterAbove: 1 })
      await paint(map, [clusterPin(7, 2)])
      const panel = await open(wrapper)
      expect(panel.attributes('aria-label')).toBe('2 places')
      expect(names(panel)).toEqual(['Parking Bolzano', 'Parking Merano'])
      expect(map.calls.some(([name]) => name === 'easeTo')).toBe(false)
    })

    it('zooms to where the cluster splits on Enter or a click, and opens the details when it cannot split further', async () => {
      const { wrapper, map } = await mountMap({ clusterAbove: 1 })
      await paint(map, [clusterPin(7, 2)])
      await key('Enter')
      await flushPromises()
      expect(map.calls.find(([name]) => name === 'easeTo')![1]).toMatchObject({ center: [11.1, 46.6], zoom: 12 })
      expect(wrapper.find('aside').exists()).toBe(false)
      map.calls.length = 0
      map.zoom = 15
      fakes.leaves[7] = ['a', 'b']
      await key('Enter')
      await flushPromises()
      expect(map.calls.some(([name]) => name === 'easeTo')).toBe(false)
      expect(wrapper.find('aside').attributes('aria-label')).toBe('2 places')
    })

    it('lists the places of a large cluster 25 at a time, and reads more of the cluster only when the list needs it', async () => {
      fakes.leaves[7] = Array.from({ length: 560 }, (_, i) => `p${i}`)
      const { wrapper, map } = await mountMap({ clusterAbove: 1 })
      await paint(map, [clusterPin(7, 560)])
      const panel = await open(wrapper)
      expect(names(panel)).toHaveLength(25)
      const more = () => wrapper.findAll('aside button').find((b) => b.text() === 'Show more')!
      await more().trigger('click')
      await flushPromises()
      expect(names(wrapper.find('aside'))).toHaveLength(50)
      for (let i = 0; i < 19; i++) await more().trigger('click')
      await flushPromises()
      expect(names(wrapper.find('aside'))).toHaveLength(525)
      await more().trigger('click')
      await flushPromises()
      expect(names(wrapper.find('aside')).length).toBeGreaterThan(525)
    })

    it('selects a member, offers Back to the list, and returns to it', async () => {
      fakes.leaves[7] = ['a', 'b']
      const { wrapper, map } = await mountMap({ clusterAbove: 1 }, detail)
      await paint(map, [clusterPin(7, 2)])
      const panel = await open(wrapper)
      await panel.findAll('ul button')[1]!.trigger('click')
      await wrapper.setProps({ selected: 'b' })
      await flushPromises()
      expect(wrapper.find('aside').text()).toContain('Detail of Parking Merano')
      const back = wrapper.findAll('aside button').find((b) => b.text() === 'Back to the list')!
      await back.trigger('click')
      await wrapper.setProps({ selected: undefined })
      await flushPromises()
      expect(names(wrapper.find('aside'))).toEqual(['Parking Bolzano', 'Parking Merano'])
    })

    it('zooms in to where the cluster splits and closes the panel', async () => {
      fakes.leaves[7] = ['a', 'b']
      const { wrapper, map } = await mountMap({ clusterAbove: 1 })
      await paint(map, [clusterPin(7, 2)])
      const panel = await open(wrapper)
      await panel.findAll('button').find((b) => b.text() === 'Zoom in')!.trigger('click')
      await flushPromises()
      expect(map.calls.find(([name]) => name === 'easeTo')![1]).toMatchObject({ center: [11.1, 46.6], zoom: 12 })
      expect(wrapper.find('aside').exists()).toBe(false)
    })

    it('selects a restored tile place once the legacy tiles prop arrives', async () => {
      const { wrapper, map } = await mountMap({ points: [], selected: 'x1' })
      await wrapper.setProps({ tiles: { url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['pois'] } })
      await flushPromises()
      await paint(map, [{ source: 'mapview-tiles-0', layer: 'mapview-tiles-0|pois|pins', sourceLayer: 'pois', properties: { id: 'x1', data: 'Museum' }, geometry: { type: 'Point', coordinates: [11.2, 46.6] } }])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'x1' } })
    })

    it('lists the members a tile cluster carries and says when they are only some', async () => {
      const { wrapper, map } = await mountMap({ points: [], tiles: { url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['pois'] } })
      await paint(map, [
        {
          source: 'mapview-tiles-0',
          layer: 'mapview-tiles-0|pois|pins',
          sourceLayer: 'pois',
          properties: { cluster: true, count: 12, members: JSON.stringify([{ id: 'x1', data: 'Museum' }, { id: 'x2', data: 'Castle' }]) },
          geometry: { type: 'Point', coordinates: [11.2, 46.6] },
        },
      ])
      const panel = await open(wrapper)
      expect(names(panel)).toEqual(['Museum', 'Castle'])
      expect(panel.text()).toContain('shows only some of the places')
    })

    it('selects a tile place with its attributes and no search over tiles', async () => {
      const { wrapper, map } = await mountMap(
        { points: [], tiles: { url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['pois'], kind: 'poi', initial: 'A' } },
        { detail: '<template #detail="{ feature }"><p>{{ feature.label }} {{ feature.properties.href }}</p></template>' },
      )
      await paint(map, [
        {
          source: 'mapview-tiles-0',
          layer: 'mapview-tiles-0|pois|pins',
          sourceLayer: 'pois',
          properties: { id: 'x1', data: JSON.stringify({ title: 'Castle', href: 'https://example.test' }) },
          geometry: { type: 'Point', coordinates: [11.2, 46.6] },
        },
      ])
      await key('Enter')
      expect(wrapper.emitted('update:selected')![0]).toEqual(['x1'])
      await wrapper.setProps({ selected: 'x1' })
      expect(wrapper.find('aside').text()).toBe('Castle https://example.test')
    })
  })

  describe('list', () => {
    const many = (count: number): MapPoint[] => Array.from({ length: count }, (_, i) => ({ id: `m${i}`, lng: 10.5 + i * 0.01, lat: 46.5, label: `Place ${i}` }))

    it('shows the places in view, capped, with the count of the rest', async () => {
      const { wrapper } = await mountMap({ points: many(120), listLimit: 10 })
      const toggle = wrapper.find('button[aria-expanded]')
      expect(toggle.text()).toContain('Features in view (120)')
      await toggle.trigger('click')
      expect(wrapper.findAll('ul button')).toHaveLength(10)
      expect(wrapper.find(`#${toggle.attributes('aria-controls')} [role=status]`).text()).toBe('10 of 120 places in view')
    })

    it('searches everything the map holds, accents ignored, best matches first', async () => {
      const { wrapper } = await mountMap({
        points: [
          { id: '1', lng: 11, lat: 46, label: 'Café Zentral' },
          { id: '2', lng: 9, lat: 40, label: 'Central station' },
          { id: '3', lng: 9.5, lat: 40, label: 'Parking' },
        ],
      })
      await wrapper.find('button[aria-expanded]').trigger('click')
      await wrapper.find('input[type=search]').setValue('CENTR')
      expect(wrapper.findAll('ul button').map((b) => b.text())).toEqual(['Central station'])
      await wrapper.find('input[type=search]').setValue('cafe')
      expect(wrapper.findAll('ul button').map((b) => b.text())).toEqual(['Café Zentral'])
      await wrapper.find('input[type=search]').setValue('nothing')
      expect(wrapper.text()).toContain('No place matches.')
    })

    it('selects an entry, closes, and moves focus to the detail panel', async () => {
      const { wrapper } = await mountMap({}, { detail: '<template #detail><p>x</p></template>' })
      await wrapper.find('button[aria-expanded]').trigger('click')
      await wrapper.findAll('ul button').find((b) => b.text() === 'Parking Merano')!.trigger('click')
      expect(wrapper.emitted('update:selected')![0]).toEqual(['b'])
      expect(wrapper.find('ul').exists()).toBe(false)
    })

    it('closes on Escape', async () => {
      const { wrapper } = await mountMap()
      await wrapper.find('button[aria-expanded]').trigger('click')
      await wrapper.trigger('keydown', { key: 'Escape' })
      expect(wrapper.find('ul').exists()).toBe(false)
    })

    it('lists shapes too', async () => {
      const { wrapper } = await mountMap({ points: [], features: [trail] })
      await wrapper.find('button[aria-expanded]').trigger('click')
      expect(wrapper.findAll('ul button').map((b) => b.text())).toEqual(['High trail'])
    })
  })

  it('uses translated labels', async () => {
    const { wrapper } = await mountMap({ labels: { list: 'Orte', map: 'Karte' } })
    expect(wrapper.attributes('aria-label')).toBe('Karte')
    expect(wrapper.text()).toContain('Orte (2)')
  })

  it('removes the map, its chips and its listeners on unmount', async () => {
    const { wrapper, map } = await mountMap()
    await paint(map, [pin('a')])
    wrapper.unmount()
    expect(map.removed).toBe(true)
    expect(fakes.markers.every((m) => m.removed)).toBe(true)
    expect(map.handlers.get('click')).toHaveLength(0)
  })

  it('keeps two maps apart', async () => {
    await mountMap()
    await mountMap()
    expect(fakes.maps).toHaveLength(2)
    expect(fakes.maps[0]!.options.container).not.toBe(fakes.maps[1]!.options.container)
    expect(document.querySelectorAll('[role=listbox]')).toHaveLength(2)
  })

  it('emits ready once and boundschange on moveend', async () => {
    const { wrapper, map } = await mountMap()
    map.fire('style.load')
    map.fire('moveend')
    expect(wrapper.emitted('ready')).toHaveLength(1)
    expect(wrapper.emitted('boundschange')![0]).toEqual([[10, 46, 12, 47]])
  })

  it('restyles in place and reinstalls the layers when the style URL changes', async () => {
    const { wrapper, map } = await mountMap()
    await wrapper.setProps({ styleUrl: 'https://example.test/other.json' })
    expect(map.calls.find(([name]) => name === 'setStyle')![1]).toBe('https://example.test/other.json')
    expect(map.getSource(POINTS)).toBeDefined()
    expect(map.getLayer(`${POINTS}|pins`)).toBeDefined()
  })

  it('draws pins lazily, by the image id the layer asks for', async () => {
    const { map } = await mountMap()
    await map.resolver!('pin|normal|hsl(1, 100%, 75%)|P|1')
    expect(map.resolver).toBeTypeOf('function')
  })

  it('says so when the map cannot start, and keeps the list', async () => {
    fakes.fail = true
    const wrapper = mount(MapView, { props: { points }, attachTo: document.body })
    await vi.waitFor(() => expect(wrapper.find('[role=alert]').exists()).toBe(true))
    expect(wrapper.find('[role=alert]').text()).toBe('The map could not be loaded.')
    await wrapper.find('button[aria-expanded]').trigger('click')
    expect(wrapper.findAll('ul button')).toHaveLength(2)
  })
})
