// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// How MapView builds and keeps its scene: it rests when nothing changes, each layer is its own part,
// groups open into satellites, tile data is read with care, and a static network and live
// positions share one map (TS-26).
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MapFeatureInput, MapLayerSpec } from '../../../utils/maps/contract'
import { clusterCell } from '../../../utils/maps/geo'
import { groupByProperty } from '../../../utils/maps/grouping'
import { MAX_COUNTS } from '../../../utils/maps/bandImage'
import { fakes } from '../../../utils/maps/maplibre.fake'
import type { FakeMap, RenderedFeature } from '../../../utils/maps/maplibre.fake'
import MapView from './MapView.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))

const place = (id: string, lng: number, lat: number, extra: Partial<MapFeatureInput> = {}): MapFeatureInput => ({
  id,
  title: `Place ${id}`,
  geometry: { type: 'Point', coordinates: [lng, lat] },
  properties: { id },
  ...extra,
})
const features = (prefix: string, count: number): MapFeatureInput[] => Array.from({ length: count }, (_, i) => place(`${prefix}${i}`, 11 + i * 0.01, 46.5))
const layer = (id: string, count = 2): MapLayerSpec => ({ id, title: id.toUpperCase(), source: { type: 'features', features: features(id, count) } })
const tiles = (id: string, extra: Partial<MapLayerSpec> = {}): MapLayerSpec => ({
  id,
  title: id.toUpperCase(),
  source: { type: 'tiles', url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['stops', 'shapes'], serverClustering: true },
  ...extra,
})
const live = (count: number, shift = 0): MapLayerSpec => ({
  id: 'vehicles',
  title: 'Vehicles',
  source: { type: 'live', features: Array.from({ length: count }, (_, i) => place(`bus-${i}`, 11 + (i % 50) * 0.001 + shift, 46.4 + Math.floor(i / 50) * 0.001, { title: `Bus ${i}` })) },
})

async function mountMap(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const before = fakes.maps.length
  const wrapper = mount(MapView, { props, slots, attachTo: document.body })
  await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(before))
  await flushPromises()
  const map = fakes.maps[before] as FakeMap
  map.fire('style.load')
  return { wrapper, map }
}
async function paint(map: FakeMap, rendered: RenderedFeature[]) {
  fakes.rendered = rendered
  map.fire('idle')
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  await flushPromises()
}
const proxy = () => document.body.querySelector<HTMLElement>('[role=listbox]')!
const key = async (name: string, init: KeyboardEventInit = {}) => {
  proxy().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, ...init }))
  await flushPromises()
}
const data = (map: FakeMap, id: string) => map.getSource(id)!.data as { features: Array<{ properties: Record<string, unknown>; geometry: { type: string; coordinates: number[] } }> }
const options = () => [...document.body.querySelectorAll('[role=option]')].map((o) => o.textContent!.trim())
const tilePin = (id: string, properties: Record<string, unknown>, coordinates = [11.2, 46.6], source = 'mapview-tiles-t'): RenderedFeature => ({ source, layer: `${source}|stops|pins`, sourceLayer: 'stops', properties: { id, ...properties }, geometry: { type: 'Point', coordinates } })
const livePin = (map: FakeMap, id: string): RenderedFeature => ({ source: 'mapview-live-0', layer: 'mapview-live-0|dot', properties: { id }, geometry: data(map, 'mapview-live-0').features.find((f) => f.properties.id === id)!.geometry })

describe('MapView scene', () => {
  beforeEach(() => fakes.reset())
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  describe('a map at rest stays at rest', () => {
    it('sets the focus source only when the ring changes, however many times the map goes idle', async () => {
      const { map } = await mountMap({ layers: [layer('a', 3)] })
      const set = vi.spyOn(map.getSource('mapview-focus')!, 'setData')
      for (let i = 0; i < 6; i++) await paint(map, [])
      expect(set).not.toHaveBeenCalled()
      proxy().dispatchEvent(new Event('focus'))
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { id: 'a:a0' }, geometry: { type: 'Point', coordinates: [11, 46.5] } }])
      const after = set.mock.calls.length
      for (let i = 0; i < 6; i++) await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { id: 'a:a0' }, geometry: { type: 'Point', coordinates: [11, 46.5] } }])
      expect(set.mock.calls.length).toBe(after)
    })
  })

  describe('live updates and static data', () => {
    it('does not upload the static layers again when featureStyle is set, and uploads the live layer once', async () => {
      const style = vi.fn(() => ({ bearing: 10 }))
      const statics = layer('a', 3)
      const { wrapper, map } = await mountMap({ layers: [statics, live(3)], featureStyle: style })
      const staticSet = vi.spyOn(map.getSource('mapview-points')!, 'setData')
      const liveSet = vi.spyOn(map.getSource('mapview-live-0')!, 'setData')
      await wrapper.setProps({ layers: [statics, live(3, 0.1)] })
      await wrapper.setProps({ layers: [statics, live(3, 0.2)] })
      expect(staticSet).not.toHaveBeenCalled()
      expect(liveSet).toHaveBeenCalledTimes(2)
    })

    it('asks for no state event on a live update', async () => {
      const statics = layer('a')
      const { wrapper } = await mountMap({ layers: [statics, live(3)] })
      await new Promise((resolve) => setTimeout(resolve, 260))
      const before = wrapper.emitted('state')?.length ?? 0
      for (let i = 1; i <= 3; i++) await wrapper.setProps({ layers: [statics, live(3, i / 10)] })
      await new Promise((resolve) => setTimeout(resolve, 260))
      expect(wrapper.emitted('state')?.length ?? 0).toBe(before)
    })

    it('counts and lists the live features in "Features in view"', async () => {
      const { wrapper } = await mountMap({ layers: [live(20)] })
      const toggle = wrapper.find('button[aria-expanded]')
      expect(toggle.text()).toBe('Features in view (20)')
      await toggle.trigger('click')
      expect(wrapper.find(`#${toggle.attributes('aria-controls')}`).text()).toContain('20 places in view'.replace('20', '20'))
      expect(wrapper.findAll(`#${toggle.attributes('aria-controls')} ul button`).length).toBe(20)
    })
  })

  describe('opening a cluster with the pointer', () => {
    const cluster = (): RenderedFeature => ({ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 7, point_count: 2 }, geometry: { type: 'Point', coordinates: [11.1, 46.6] } })
    const click = (map: FakeMap, shiftKey: boolean) => map.fire('click', { point: { x: 100, y: 100 }, originalEvent: { target: map.canvas, shiftKey } })

    it('zooms on a click and opens the places on Shift-click', async () => {
      fakes.leaves[7] = ['a:a0', 'a:a1']
      const { wrapper, map } = await mountMap({ layers: [layer('a', 2)], clusterAbove: 1 })
      await paint(map, [cluster()])
      click(map, true)
      await flushPromises()
      expect(wrapper.find('aside').attributes('aria-label')).toBe('2 places')
      expect(map.calls.some(([name]) => name === 'easeTo')).toBe(false)
    })

    it('offers a button for the places after a click zoomed, for a screen without Shift, and removes it again', async () => {
      fakes.leaves[7] = ['a:a0', 'a:a1']
      const { wrapper, map } = await mountMap({ layers: [layer('a', 2)], clusterAbove: 1 })
      await paint(map, [cluster()])
      click(map, false)
      await flushPromises()
      expect(map.calls.some(([name]) => name === 'easeTo')).toBe(true)
      const button = wrapper.findAll('button').find((b) => b.text() === 'Show 2 places')!
      await button.trigger('click')
      await flushPromises()
      expect(wrapper.find('aside').exists()).toBe(true)
      expect(wrapper.findAll('button').some((b) => b.text() === 'Show 2 places')).toBe(false)
    })

    it('names Shift+Enter in the keyboard hint', async () => {
      const { wrapper } = await mountMap({ layers: [layer('a')] })
      expect(wrapper.text()).toContain('Shift+Enter opens the places of a cluster')
    })
  })

  describe('rebuilding only what changed', () => {
    it('keeps the tile source and its URL when another layer is switched on or off, and when a live layer grows past 300', async () => {
      const t = tiles('t', { children: [{ id: 'g', title: 'G' }, { id: 'n', title: 'N' }] })
      const a = layer('a')
      const b = layer('b')
      const { wrapper, map } = await mountMap({ layers: [t, a, b, live(10)] })
      const source = map.getSource('mapview-tiles-t')!
      const url = (source.spec.tiles as string[])[0]
      const add = vi.spyOn(map, 'addSource')
      const remove = vi.spyOn(map, 'removeSource')
      await wrapper.setProps({ visible: ['t', 'g', 'n', 'a', 'vehicles'] })
      await wrapper.setProps({ visible: ['t', 'g', 'n', 'a', 'b', 'vehicles'] })
      await wrapper.setProps({ visible: ['t', 'g', 'a', 'b', 'vehicles'] })
      await wrapper.setProps({ layers: [t, a, b, live(301)], visible: ['t', 'g', 'n', 'a', 'b', 'vehicles'] })
      expect(map.getSource('mapview-tiles-t')).toBe(source)
      expect((map.getSource('mapview-tiles-t')!.spec.tiles as string[])[0]).toBe(url)
      expect(remove.mock.calls.map(([id]) => id).filter((id) => String(id).startsWith('mapview-tiles'))).toEqual([])
      expect(add.mock.calls.map(([id]) => id).filter((id) => String(id).startsWith('mapview-tiles'))).toEqual([])
    })

    it('derives a tile radius only from the layers that merge in it: 103 for a single source, the same for any number of client layers', async () => {
      const { map } = await mountMap({ layers: [tiles('t'), layer('a'), layer('b'), layer('c')] })
      expect((map.getSource('mapview-tiles-t')!.spec.tiles as string[])[0]).toContain('clusterradius=103')
      expect(map.getSource('mapview-points')!.spec.clusterRadius).toBe(139)
      const legacy = await mountMap({ tiles: [{ url: 'https://a.test/{z}', layers: ['p'], kind: 'a' }, { url: 'https://b.test/{z}', layers: ['p'], kind: 'b' }] })
      expect((legacy.map.getSource('mapview-tiles-0')!.spec.tiles as string[])[0]).toContain('clusterradius=103')
    })

    it('draws a multi-key tile source with a radius from its own keys', async () => {
      const { map } = await mountMap({ layers: [tiles('t', { children: [{ id: 'g', title: 'G' }, { id: 'n', title: 'N' }] })] })
      expect((map.getSource('mapview-tiles-t')!.spec.tiles as string[])[0]).toContain('clusterradius=133')
    })

    it('rebuilds only the client part when the clustering of client points changes', async () => {
      const { wrapper, map } = await mountMap({ layers: [tiles('t'), layer('a'), layer('b')] })
      const remove = vi.spyOn(map, 'removeSource')
      await wrapper.setProps({ clustering: { maxBands: 2 } })
      expect(remove.mock.calls.map(([id]) => String(id))).toEqual(['mapview-points'])
    })

    it('keeps the drawing order when a part is rebuilt: shapes, pins, selected pin, live, the ring on top', async () => {
      const { wrapper, map } = await mountMap({ layers: [tiles('t'), layer('a'), live(2)] })
      await wrapper.setProps({ clustering: { radius: 90 } })
      const ids = map.layers.map((l) => l.id)
      const order = ['mapview-anchor-shapes', 'mapview-tiles-t|shapes|line', 'mapview-anchor-pins', 'mapview-points|pins', 'mapview-anchor-actives', 'mapview-points|pins-active', 'mapview-anchor-live', 'mapview-live-0|dot', 'mapview-anchor-focus', 'mapview-focus-ring']
      expect(order.map((id) => ids.indexOf(id))).toEqual([...order.map((id) => ids.indexOf(id))].sort((x, y) => x - y))
      expect(order.every((id) => ids.includes(id))).toBe(true)
    })
  })

  describe('live callouts', () => {
    const callout = (count: number, extra: Partial<Extract<MapLayerSpec['source'], { type: 'live' }>> = {}): MapLayerSpec => {
      const base = live(count)
      return { ...base, source: { ...(base.source as Extract<MapLayerSpec['source'], { type: 'live' }>), marker: 'callout', ...extra } }
    }

    const second = (count: number): MapLayerSpec => {
      const base = callout(count)
      return { ...base, id: 'others', source: { ...(base.source as Extract<MapLayerSpec['source'], { type: 'live' }>), features: features('o', count) } }
    }
    const isOrdered = (ids: string[], order: string[]) => {
      expect(order.every((id) => ids.includes(id))).toBe(true)
      expect(order.map((id) => ids.indexOf(id))).toEqual([...order.map((id) => ids.indexOf(id))].sort((x, y) => x - y))
    }
    const layoutOf = (map: FakeMap, id: string) => (map.getLayer(id) as unknown as { layout: Record<string, unknown> }).layout

    it('draws the pills above the shapes and under the obstacles, the obstacles under the pins, the dots on top, with the label the style gives', async () => {
      const { map } = await mountMap({ layers: [tiles('t'), layer('a'), callout(2)], featureStyle: (f: { id: string }) => (f.id.endsWith('0') ? { label: 'A1' } : {}) })
      const ids = map.layers.map((l) => l.id)
      isOrdered(ids, ['mapview-tiles-t|shapes|line', 'mapview-anchor-callouts', 'mapview-live-0|callout', 'mapview-anchor-obstacles', 'mapview-live-0|obstacle', 'mapview-anchor-pins', 'mapview-points|pins', 'mapview-anchor-live', 'mapview-live-0|dot', 'mapview-anchor-focus', 'mapview-focus-ring'])
      expect(ids).not.toContain('mapview-live-0|arrow')
      expect(data(map, 'mapview-live-0').features.map((f) => f.properties.label)).toEqual(['A1', undefined])
      expect((map.getLayer('mapview-live-0|callout') as unknown as { minzoom: number }).minzoom).toBe(12)
    })

    it('places every dot of two callout layers before any pill of either', async () => {
      const { map } = await mountMap({ layers: [callout(2), second(2)] })
      const ids = map.layers.map((l) => l.id)
      for (const pill of ['mapview-live-0|callout', 'mapview-live-1|callout']) {
        for (const obstacle of ['mapview-live-0|obstacle', 'mapview-live-1|obstacle']) isOrdered(ids, [pill, obstacle])
      }
      isOrdered(ids, ['mapview-live-1|obstacle', 'mapview-anchor-pins', 'mapview-live-0|dot'])
    })

    it('lets static pins beside a callout layer claim their place, still always drawn, and only then', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), live(2)] })
      expect(layoutOf(map, 'mapview-points|pins')).toMatchObject({ 'icon-allow-overlap': true, 'icon-ignore-placement': true })
      await wrapper.setProps({ layers: [layer('a'), callout(2)] })
      expect(map.layout).toContainEqual(['mapview-points|pins', 'icon-ignore-placement', false])
      expect(map.layout).toContainEqual(['mapview-points|pins-active', 'icon-ignore-placement', false])
      map.layout.length = 0
      await wrapper.setProps({ layers: [layer('a', 3), callout(2)] })
      expect(map.layout.filter(([, name]) => name === 'icon-ignore-placement')).toEqual([])
      await wrapper.setProps({ layers: [layer('a', 3), live(2)] })
      expect(map.layout).toContainEqual(['mapview-points|pins', 'icon-ignore-placement', true])
    })

    it('keeps the pins of a layer that hides overlaps out of reach of the dots, which ignore placement', async () => {
      const { map } = await mountMap({ layers: [layer('a'), layer('b'), callout(2)], clustering: { strategy: 'per-layer-hide' } })
      expect(layoutOf(map, 'mapview-points-0|pins')).toMatchObject({ 'icon-allow-overlap': false, 'icon-ignore-placement': false })
      expect(layoutOf(map, 'mapview-live-0|dot')).toMatchObject({ 'icon-ignore-placement': true })
      isOrdered(map.layers.map((l) => l.id), ['mapview-live-0|obstacle', 'mapview-points-0|pins'])
    })

    it('hits a dot a few pixels off its centre, and the nearest of two', async () => {
      const { map, wrapper } = await mountMap({ layers: [callout(2)] })
      const dot = (id: string) => ({ ...livePin(map, id), layer: 'mapview-live-0|dot' })
      const near = dot('vehicles:bus-1')
      const query = vi.spyOn(map, 'queryRenderedFeatures').mockImplementation(((box: unknown) => (Array.isArray(box) && box[1][0] - box[0][0] >= 16 ? [dot('vehicles:bus-0'), near] : [])) as never)
      vi.spyOn(map, 'project').mockImplementation((([lng]: [number, number]) => ({ x: lng > 11.0005 ? 104 : 140, y: 100 })) as never)
      map.fire('click', { point: { x: 100, y: 100 }, originalEvent: { target: map.canvas } })
      await flushPromises()
      expect(query).toHaveBeenCalledWith([[90, 90], [110, 110]], { layers: ['mapview-live-0|dot'] })
      expect(wrapper.emitted('select')?.at(-1)?.[0]).toMatchObject({ feature: { id: 'bus-1' } })
    })

    it('rebuilds only the live layer when its marker or callout zoom changes', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), live(2)] })
      const removed = vi.spyOn(map, 'removeSource')
      await wrapper.setProps({ layers: [layer('a'), callout(2, { calloutMinZoom: 14 })] })
      expect(removed.mock.calls.map(([id]) => String(id))).toEqual(['mapview-live-0'])
      expect((map.getLayer('mapview-live-0|callout') as unknown as { minzoom: number }).minzoom).toBe(14)
    })

    it('adds the pill with its stretch areas and the dot as a plain image', async () => {
      vi.stubGlobal('Path2D', class {})
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(new Proxy({}, { get: (_, name: string) => (name === 'getImageData' ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h }) : () => undefined), set: () => true }) as never)
      const { map } = await mountMap({ layers: [callout(2)] })
      await map.resolver!('callout|normal|rgb(237, 97, 97)')
      await map.resolver!('cdot|dim|rgb(237, 97, 97)')
      expect(map.imageOptions.get('callout|normal|rgb(237, 97, 97)')).toMatchObject({ stretchX: expect.any(Array), stretchY: expect.any(Array), content: expect.any(Array) })
      expect(map.imageOptions.get('cdot|dim|rgb(237, 97, 97)')).not.toHaveProperty('stretchX')
    })

    it('selects a feature from its pill as from its dot', async () => {
      const { map, wrapper } = await mountMap({ layers: [callout(2)], featureStyle: () => ({ label: 'A1' }) })
      const pill = { ...livePin(map, 'vehicles:bus-1'), layer: 'mapview-live-0|callout' }
      await paint(map, [pill])
      fakes.rendered = [pill]
      map.fire('click', { point: { x: 1, y: 1 }, originalEvent: { target: map.canvas } })
      await flushPromises()
      expect(wrapper.emitted('select')?.at(-1)?.[0]).toMatchObject({ feature: { id: 'bus-1', layerId: 'vehicles' } })
    })
  })

  describe('the image store', () => {
    const stubDrawing = () => {
      vi.stubGlobal('Path2D', class { arc() {} closePath() {} })
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(new Proxy({}, { get: (_, name: string) => (name === 'getImageData' ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h }) : () => undefined), set: () => true }) as never)
    }

    it('keeps at most 400 images that stand for a count, removing the oldest, and never a single-place pin', async () => {
      stubDrawing()
      const { map } = await mountMap({ layers: [layer('a'), layer('b')] })
      await map.resolver!('pin|normal||A|1')
      for (let i = 0; i < 450; i++) await map.resolver!(`pin|normal||A|${i + 2}`)
      expect([...map.images.keys()].filter((id) => !id.endsWith('|1')).length).toBeLessThanOrEqual(400)
      expect(map.hasImage('pin|normal||A|2')).toBe(false)
      expect(map.hasImage('pin|normal||A|451')).toBe(true)
      expect(map.hasImage('pin|normal||A|1')).toBe(true)
    })

    it('does not remove an image a cluster in view is drawn with, however old it is', async () => {
      stubDrawing()
      const { map } = await mountMap({ layers: [tiles('t')] })
      await paint(map, [tilePin('', { cluster: true, count: 2 })])
      await map.resolver!('pin|normal||A|2')
      for (let i = 0; i < 450; i++) await map.resolver!(`pin|normal||A|${i + 3}`)
      expect(map.hasImage('pin|normal||A|2')).toBe(true)
      expect(map.hasImage('pin|normal||A|3')).toBe(false)
    })
  })

  describe('groups (MAP-211)', () => {
    const at = (id: string, parent?: string, lng = 11.65, lat = 46.71): MapFeatureInput => place(id, lng, lat, { properties: { id, ...(parent ? { parent } : {}) } })
    const parking = (): MapLayerSpec => ({
      id: 'p',
      title: 'Parking',
      initial: 'P',
      source: { type: 'features', features: [at('607440'), at('607440_0', '607440'), at('607440_1', '607440'), at('105', '105_facility', 11.35, 46.49)] },
    })
    const rule = (f: Parameters<typeof groupByProperty>[0]) => groupByProperty(f, 'parent')

    it('draws a closed group as one point weighted by its size in the clustered points, and takes its members out', async () => {
      const { map } = await mountMap({ layers: [parking()], grouping: rule, zoom: 12, center: [11.5, 46.6] })
      expect(data(map, 'mapview-groups').features).toHaveLength(0)
      const points = data(map, 'mapview-points').features
      expect(points.map((f) => f.properties.id)).toEqual(['p:105', 'group:607440'])
      expect(points[1]!.properties).toMatchObject({ group: '607440', mapviewWeight: 3, layer: 'p' })
    })

    it('opens a group from the expand zoom into its centre, a disc at 0.2 opacity and satellites on a ring, the parent in the centre', async () => {
      const { map } = await mountMap({ layers: [parking()], grouping: rule, zoom: 16, center: [11.65, 46.71] })
      const features = data(map, 'mapview-groups').features
      expect(features.filter((f) => f.properties.radius)).toHaveLength(1)
      const pins = features.filter((f) => !f.properties.radius)
      expect(pins.map((f) => f.properties.id).sort()).toEqual(['p:607440', 'p:607440_0', 'p:607440_1'])
      expect(pins.find((f) => f.properties.id === 'p:607440')!.properties.scale).toBe(1)
      expect(pins.filter((f) => f.properties.scale !== 1)).toHaveLength(2)
      const disc = map.getLayer('mapview-groups|disc') as unknown as { paint: Record<string, unknown> }
      expect(disc.paint['circle-opacity']).toBe(0.2)
    })

    it('draws the satellites at the size of their ring, and a second ring above what the first holds', async () => {
      const many: MapFeatureInput[] = [at('c'), ...Array.from({ length: 25 }, (_, i) => at(`s${i}`, 'c'))]
      const { map } = await mountMap({ layers: [{ id: 'p', title: 'P', source: { type: 'features', features: many } }], grouping: rule, zoom: 16, center: [11.65, 46.71] })
      const satellites = data(map, 'mapview-groups').features.filter((f) => !f.properties.radius && f.properties.id !== 'p:c')
      expect(satellites).toHaveLength(25)
      const distances = new Set(satellites.map((f) => Math.round(Math.hypot((f.geometry.coordinates[0]! - 11.65) * 1e4, (f.geometry.coordinates[1]! - 46.71) * 1e4) / 10) * 10))
      expect(distances.size).toBeGreaterThan(1)
    })

    const projecting = (map: FakeMap) => {
      map.project = (([lng, lat]: [number, number]) => ({ x: 100 + (lng - 11) * 1e4, y: 100 - (lat - 46.5) * 1e4 })) as never
    }

    it('selects a satellite, promotes it to the centre and joins it to the centre by a dashed line', async () => {
      const { wrapper, map } = await mountMap({ layers: [parking()], grouping: rule, zoom: 16, center: [11.65, 46.71] })
      projecting(map)
      const satellite = data(map, 'mapview-groups').features.find((f) => f.properties.id === 'p:607440_1')!
      await paint(map, [{ source: 'mapview-groups', layer: 'mapview-groups|pins', properties: { id: 'p:607440_1' }, geometry: satellite.geometry }])
      await key('Enter')
      await wrapper.setProps({ selected: 'p:607440_1' })
      const centre = data(map, 'mapview-groups').features.find((f) => !f.properties.radius && f.properties.scale === 1)!
      expect(centre.properties.id).toBe('p:607440_1')
      expect(data(map, 'mapview-group-links').features).toHaveLength(0)
      await paint(map, [{ source: 'mapview-groups', layer: 'mapview-groups|pins', properties: { id: 'p:607440' }, geometry: satellite.geometry }])
      map.fire('mousemove', { point: { x: 100, y: 100 } })
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
      await flushPromises()
      expect(data(map, 'mapview-group-links').features[0]!.geometry.type).toBe('LineString')
    })

    it('keeps the centre and draws the connector to the chosen satellite when promotion is off', async () => {
      const { wrapper, map } = await mountMap({ layers: [parking()], grouping: rule, zoom: 16, center: [11.65, 46.71], groupOptions: { promoteOnSelect: false } })
      projecting(map)
      await wrapper.setProps({ selected: 'p:607440_1' })
      const centre = data(map, 'mapview-groups').features.find((f) => !f.properties.radius && f.properties.scale === 1)!
      expect(centre.properties.id).toBe('p:607440')
      expect(data(map, 'mapview-group-links').features[0]!.geometry.type).toBe('LineString')
    })

    it('puts the satellites on the keyboard route and in the list, and the closed marker as one "N places here"', async () => {
      const { map } = await mountMap({ layers: [parking()], grouping: rule, zoom: 12, center: [11.65, 46.71] })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { id: 'group:607440', group: '607440', mapviewWeight: 3 }, geometry: { type: 'Point', coordinates: [11.65, 46.71] } }])
      expect(options()).toEqual(['3 places here'])
    })

    it('opens the group from the list with the focus on its details, and the row and the dialog count the same places', async () => {
      const { wrapper } = await mountMap({ layers: [parking()], grouping: rule })
      const toggle = wrapper.find('button[aria-expanded]')
      await toggle.trigger('click')
      const row = wrapper.findAll(`#${toggle.attributes('aria-controls')} button`).find((b) => b.text().includes('places here'))!
      await row.trigger('click')
      await flushPromises()
      expect(row.text()).toBe('3 places here')
      expect(wrapper.find('aside').attributes('aria-label')).toBe('3 places here')
      expect(document.activeElement).toBe(wrapper.find('aside').element)
    })

    it('does not make a group of a lone child, and keeps one with its parent', async () => {
      const { wrapper } = await mountMap({ layers: [parking()], grouping: rule })
      const toggle = wrapper.find('button[aria-expanded]')
      await toggle.trigger('click')
      expect(wrapper.find(`#${toggle.attributes('aria-controls')}`).text()).not.toContain('1 places here')
    })

    it('resolves members within the layer of the group before any other when record ids repeat', async () => {
      const a: MapLayerSpec = { id: 'a', title: 'A', source: { type: 'features', features: [place('p', 11.1, 46.5), place('x', 11.2, 46.5, { parentId: 'p' })] } }
      const b: MapLayerSpec = { id: 'b', title: 'B', source: { type: 'features', features: [place('p', 11.7, 46.5), place('x', 11.8, 46.5, { parentId: 'p' })] } }
      const { wrapper } = await mountMap({ layers: [a, b] })
      const toggle = wrapper.find('button[aria-expanded]')
      await toggle.trigger('click')
      const rows = wrapper.findAll(`#${toggle.attributes('aria-controls')} button`).filter((x) => x.text().includes('places here'))
      expect(rows).toHaveLength(1)
      await rows[0]!.trigger('click')
      const event = wrapper.emitted('selectgroup')![0]![0] as { members: Array<{ layerId: string }> }
      expect(new Set(event.members.map((member) => member.layerId)).size).toBe(1)
      expect(event.members).toHaveLength(2)
    })
  })

  describe('tile data', () => {
    it('ignores an oversized data attribute, names the place by its id, and says so once on the layer', async () => {
      const { wrapper, map } = await mountMap({ layers: [tiles('t')] })
      await paint(map, [tilePin('x1', { data: 'x'.repeat(200_000) })])
      await paint(map, [tilePin('x1', { data: 'x'.repeat(200_000) })])
      expect(options()).toEqual(['x1'])
      expect(wrapper.emitted('error')!.filter(([event]) => (event as { code: string }).code === 'data-ignored')).toHaveLength(1)
    })

    it('names members of a client cluster by their record id and layer, as it does for tile clusters', async () => {
      fakes.leaves[7] = ['a:a0', 'a:a1']
      const { wrapper, map } = await mountMap({ layers: [layer('a', 2)], clusterAbove: 1 })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 7, point_count: 2 }, geometry: { type: 'Point', coordinates: [11, 46.5] } }])
      await key('Enter', { shiftKey: true })
      await flushPromises()
      expect((wrapper.emitted('selectcluster')![0]![0] as { members: unknown[] }).members).toEqual([
        { id: 'a0', title: 'Place a0', layerId: 'a' },
        { id: 'a1', title: 'Place a1', layerId: 'a' },
      ])
    })

    it('does not put a long counts text into an image name', async () => {
      const t = tiles('t', { children: [{ id: 'g', title: 'G' }, { id: 'n', title: 'N' }] })
      const { map } = await mountMap({ layers: [t] })
      const image = JSON.stringify((map.getLayer('mapview-tiles-t|stops|pins') as unknown as { layout: Record<string, unknown> }).layout['icon-image'])
      expect(image).toContain('"length"')
      expect(image).toContain(String(MAX_COUNTS))
    })
  })

  describe('selections before their features arrive', () => {
    it('waits for a features layer and selects once it is passed, without clearing', async () => {
      const { wrapper } = await mountMap({ layers: [], selected: 'a:a1' })
      await paint(fakes.maps[0]!, [])
      expect(wrapper.emitted('update:selected')).toBeUndefined()
      expect(wrapper.emitted('error')).toBeUndefined()
      await wrapper.setProps({ layers: [layer('a', 3)] })
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'a1' }, layer: { id: 'a' } })
      expect(wrapper.find('aside h3').text()).toBe('Place a1')
    })

    it('still gives up on a tile feature that never comes, at idle', async () => {
      const { wrapper, map } = await mountMap({ layers: [tiles('t')], selected: 't:ghost' })
      await paint(map, [])
      expect(wrapper.emitted('error')![0]![0]).toMatchObject({ code: 'selection-not-found' })
    })
  })

  describe('setFeatures and setArea', () => {
    type Api = { setFeatures: (id: string, list: MapFeatureInput[]) => void; setArea: (wkt: string | undefined) => void }
    it('replaces the features of one layer without the page rebuilding `layers`, until the page passes layers again', async () => {
      const a = layer('a', 2)
      const { wrapper, map } = await mountMap({ layers: [a, layer('b', 1)] })
      ;(wrapper.vm as unknown as Api).setFeatures('a', [place('z', 11, 46)])
      await flushPromises()
      expect(data(map, 'mapview-points').features.map((f) => f.properties.id).sort()).toEqual(['a:z', 'b:b0'])
      await wrapper.setProps({ layers: [a, layer('b', 1)] })
      expect(data(map, 'mapview-points').features.map((f) => f.properties.id).sort()).toEqual(['a:a0', 'a:a1', 'b:b0'])
    })

    it('shows an area set from outside, and removes it', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')] })
      ;(wrapper.vm as unknown as Api).setArea('POLYGON ((0 0, 1 0, 1 1, 0 0))')
      await flushPromises()
      expect((map.getSource('mapview-area')!.data as { geometry: { type: string } }).geometry.type).toBe('Polygon')
      ;(wrapper.vm as unknown as Api).setArea(undefined)
      await flushPromises()
      expect((map.getSource('mapview-area')!.data as { features: unknown[] }).features).toEqual([])
    })
  })

  describe('markers other than the pin', () => {
    it('puts the chip beside a live marker, and rings a dot as a dot', async () => {
      const { map } = await mountMap({ layers: [live(2)] })
      await paint(map, [livePin(map, 'vehicles:bus-0')])
      proxy().dispatchEvent(new Event('focus'))
      await flushPromises()
      const ring = map.layout.filter(([id]) => id === 'mapview-focus-ring')
      expect(ring.filter(([, name]) => name === 'icon-anchor').at(-1)![2]).toBe('center')
      expect(ring.filter(([, name]) => name === 'icon-image').at(-1)![2]).toBe('ringdot|16')
      expect(fakes.markers.find((m) => !m.removed)!.offset).toEqual([12, -9])
    })

    it('draws the count of a compact cluster in the disc, large enough to read at 58 %, and none in the patch', async () => {
      const texts: Array<[string, string]> = []
      vi.stubGlobal('Path2D', class {})
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(new Proxy({ font: '' } as Record<string, unknown>, { get: (t, name: string) => (name === 'fillText' ? (text: string) => texts.push([text, String(t.font)]) : name === 'getImageData' ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h }) : name in t ? t[name] : () => undefined), set: (t, name: string, value) => ((t[name] = value), true) }) as never)
      const { map } = await mountMap({ layers: [layer('a')], marker: { shape: 'compact' } })
      expect(JSON.stringify((map.getLayer('mapview-points|pins') as unknown as { layout: Record<string, unknown> }).layout['icon-image'])).toContain('cpin|')
      await map.resolver!('cpin|normal|c|A|12')
      expect(texts).toEqual([['12', expect.stringContaining('22px')]])
    })
  })

  describe('texts and the live region', () => {
    it('has its status region before it has anything to say', async () => {
      const { wrapper } = await mountMap({ layers: [layer('a')] })
      const status = wrapper.findAll('[role=status]').find((node) => !node.classes().includes('sr-only'))!
      expect(status.exists()).toBe(true)
      expect(status.text()).toBe('')
      await wrapper.setProps({ visible: [] })
      expect(wrapper.findAll('[role=status]').find((node) => !node.classes().includes('sr-only'))!.text()).toBe('Nothing is switched on.')
    })
  })

  describe('clusters and groups at every zoom', () => {
    const at = (id: string, lng: number, lat: number, parent?: string): MapFeatureInput => place(id, lng, lat, { properties: { id, ...(parent ? { parent } : {}) } })
    const stations = (groupsCount: number): MapLayerSpec => ({
      id: 's',
      title: 'Stations',
      initial: 'S',
      source: {
        type: 'features',
        features: Array.from({ length: groupsCount }, (_, g) => [at(`g${g}`, 10.5 + g * 0.02, 46.5), at(`g${g}a`, 10.5 + g * 0.02, 46.5, `g${g}`), at(`g${g}b`, 10.5 + g * 0.02, 46.5, `g${g}`)]).flat(),
      },
    })
    const rule = (f: Parameters<typeof groupByProperty>[0]) => groupByProperty(f, 'parent')

    it('keeps grouped stations in the clustered source below the expand zoom, each group weighted by its size', async () => {
      const { map } = await mountMap({ layers: [stations(30)], grouping: rule, zoom: 9, center: [10.8, 46.5] })
      const source = map.getSource('mapview-points')!.spec as { cluster: boolean; clusterProperties: Record<string, unknown> }
      expect(source.cluster).toBe(true)
      expect(Object.keys(source.clusterProperties)).toContain('mapviewWeight')
      const points = data(map, 'mapview-points').features
      expect(points).toHaveLength(30)
      expect(points.every((f) => f.properties.mapviewWeight === 3 && typeof f.properties.group === 'string')).toBe(true)
      expect(JSON.stringify((map.getLayer('mapview-points|pins') as unknown as { layout: Record<string, unknown> }).layout['icon-image'])).toContain('mapviewWeight')
    })

    it('names a cluster by the places of the groups in it', async () => {
      const { map } = await mountMap({ layers: [stations(30)], grouping: rule, zoom: 9, center: [10.8, 46.5] })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 4, point_count: 4, mapviewWeight: 12, n0: 12 }, geometry: { type: 'Point', coordinates: [10.6, 46.5] } }])
      expect(options()).toEqual(['12 places'])
    })

    it('opens the groups when the zoom reaches the expand zoom, and closes them again below it', async () => {
      const { map } = await mountMap({ layers: [stations(3)], grouping: rule, zoom: 12, center: [10.5, 46.5] })
      expect(data(map, 'mapview-points').features.every((f) => f.properties.group !== undefined)).toBe(true)
      map.zoom = 16
      map.fire('zoomend')
      expect(data(map, 'mapview-points').features).toHaveLength(0)
      expect(data(map, 'mapview-groups').features.filter((f) => f.properties.radius)).toHaveLength(3)
      map.zoom = 12
      map.fire('zoomend')
      expect(data(map, 'mapview-groups').features).toHaveLength(0)
      expect(data(map, 'mapview-points').features).toHaveLength(3)
    })

    it('lists the leaves of a cluster of groups, not the places they weigh: no "Show more", no notice for places that are not missing', async () => {
      fakes.leaves[4] = ['group:g0', 'group:g1', 'group:g2']
      fakes.positions['group:g0'] = [10.5, 46.5]
      fakes.positions['group:g1'] = [10.52, 46.5]
      fakes.positions['group:g2'] = [10.51, 46.52]
      const { wrapper, map } = await mountMap({ layers: [stations(3)], grouping: rule, zoom: 9, center: [10.5, 46.5], clusterAbove: 1 })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 4, point_count: 3, mapviewWeight: 9, n0: 9 }, geometry: { type: 'Point', coordinates: [10.51, 46.5] } }])
      expect(options()).toEqual(['9 places'])
      await key('Enter', { shiftKey: true })
      await flushPromises()
      const panel = wrapper.find('aside')
      expect(panel.attributes('aria-label')).toBe('9 places')
      expect(panel.findAll('li button')).toHaveLength(3)
      expect(panel.findAll('button').some((b) => b.text() === 'Show more')).toBe(false)
      expect(panel.text()).not.toContain('shows only some of the places')
      const event = wrapper.emitted('selectcluster')![0]![0] as { count: number; bbox: number[]; shape: { coordinates: number[][][] } }
      expect(event.count).toBe(9)
      expect(event.bbox).toEqual([10.5, 46.5, 10.52, 46.52])
      expect(event.shape.coordinates[0]).toHaveLength(4)
    })

    it('does not read a tile attribute called w, or any other, as a weight', async () => {
      const { map } = await mountMap({ layers: [tiles('t')] })
      await paint(map, [tilePin('x1', { w: 7, data: JSON.stringify({ title: 'Castle' }) })])
      expect(options()).toEqual(['Castle'])
      expect(JSON.stringify((map.getLayer('mapview-tiles-t|stops|pins') as unknown as { layout: Record<string, unknown> }).layout['icon-image'])).not.toContain('"w"')
    })

    it('lists a closed group inside a cluster as one row that opens the group', async () => {
      fakes.leaves[4] = ['group:g0', 'group:g1']
      const { wrapper, map } = await mountMap({ layers: [stations(3)], grouping: rule, zoom: 9, center: [10.5, 46.5], clusterAbove: 1 })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 4, point_count: 2, mapviewWeight: 6, n0: 6 }, geometry: { type: 'Point', coordinates: [10.5, 46.5] } }])
      await key('Enter', { shiftKey: true })
      await flushPromises()
      expect(wrapper.findAll('aside li button').map((b) => b.text())).toEqual(['3 places here', '3 places here'])
      await wrapper.findAll('aside li button')[0]!.trigger('click')
      expect(wrapper.emitted('selectgroup')![0]![0]).toMatchObject({ group: { id: 'g0' } })
    })
  })

  describe('the area source', () => {
    it('is not set again by a live update', async () => {
      const statics = layer('a')
      const { wrapper, map } = await mountMap({ layers: [statics, live(3)], shape: 'POLYGON ((0 0, 1 0, 1 1, 0 0))' })
      const set = vi.spyOn(map.getSource('mapview-area')!, 'setData')
      for (let i = 1; i <= 3; i++) await wrapper.setProps({ layers: [statics, live(3, i / 10)] })
      expect(set).not.toHaveBeenCalled()
      await wrapper.setProps({ shape: 'POLYGON ((0 0, 2 0, 2 2, 0 0))' })
      expect(set).toHaveBeenCalledTimes(1)
    })
  })

  describe('a hover chip', () => {
    it('goes when the view moves, since it names where the marker was', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')] })
      const found = data(map, 'mapview-points').features[0]!
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { id: 'a:a0' }, geometry: found.geometry }])
      map.fire('mousemove', { point: { x: 100, y: 100 } })
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
      await flushPromises()
      expect(fakes.markers.some((m) => !m.removed)).toBe(true)
      map.fire('movestart')
      await flushPromises()
      expect(fakes.markers.every((m) => m.removed)).toBe(true)
      expect(wrapper.emitted('hover')!.at(-1)![0]).toMatchObject({ feature: undefined })
    })
  })

  describe('the area a cluster stands for', () => {
    it('is the cell of the zoom the cluster was drawn at, also for the places offered after a click zoomed in', async () => {
      const { wrapper, map } = await mountMap({ layers: [tiles('t')], zoom: 8, center: [11.2, 46.6] })
      await paint(map, [tilePin('', { cluster: true, count: 12 })])
      map.fire('click', { point: { x: 100, y: 100 }, originalEvent: { target: map.canvas, shiftKey: false } })
      await flushPromises()
      map.zoom = 10
      await wrapper.findAll('button').find((b) => b.text() === 'Show 12 places')!.trigger('click')
      await flushPromises()
      const event = wrapper.emitted('selectcluster')![0]![0] as { bbox: number[]; zoom: number }
      expect(event.zoom).toBe(8)
      expect(event.bbox).toEqual(clusterCell([11.2, 46.6], 8, 103))
    })

    it('takes a click with Shift held, which MapLibre ends as a cancelled box zoom', async () => {
      fakes.leaves[7] = ['a:a0', 'a:a1']
      const { wrapper, map } = await mountMap({ layers: [layer('a', 2)], clusterAbove: 1 })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 7, point_count: 2 }, geometry: { type: 'Point', coordinates: [11.1, 46.6] } }])
      map.fire('boxzoomcancel', { originalEvent: { target: map.canvas, shiftKey: true, clientX: 100, clientY: 100 } })
      await flushPromises()
      expect(wrapper.find('aside').attributes('aria-label')).toBe('2 places')
      expect(map.calls.some(([name]) => name === 'easeTo')).toBe(false)
    })
  })
})

describe('network and live vehicles on one map (TS-26)', () => {
  beforeEach(() => fakes.reset())
  afterEach(() => {
    document.body.innerHTML = ''
  })

  const network = (): MapLayerSpec => ({
    id: 'sta.gtfs',
    title: 'GTFS static',
    initial: 'G',
    color: 'map-kind-2',
    meta: { distributionId: 'sta.gtfs' },
    source: { type: 'tiles', url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['stops', 'shapes'], serverClustering: true },
  })
  const vehicles = (shift = 0): MapLayerSpec => ({ ...live(5, shift), id: 'sta.gtfs-rt', title: 'GTFS-RT vehicles', initial: 'V', color: 'map-kind-3', meta: { distributionId: 'sta.gtfs-rt' } })

  it('draws the vehicles above the clustered network, in sources of their own, so the two never merge', async () => {
    const { map } = await mountMap({ layers: [network(), vehicles()] })
    const ids = map.layers.map((l) => l.id)
    expect(ids.indexOf('mapview-tiles-sta.gtfs|stops|pins')).toBeLessThan(ids.indexOf('mapview-live-0|dot'))
    expect(ids.indexOf('mapview-tiles-sta.gtfs|shapes|line')).toBeLessThan(ids.indexOf('mapview-live-0|arrow'))
    expect(map.getSource('mapview-live-0')!.spec.cluster).toBe(false)
    expect(map.getSource('mapview-tiles-sta.gtfs')!.spec.type).toBe('vector')
  })

  it('updates the vehicles without touching the tile source, its URL or its layers', async () => {
    const net = network()
    const { wrapper, map } = await mountMap({ layers: [net, vehicles()] })
    const source = map.getSource('mapview-tiles-sta.gtfs')!
    const add = vi.spyOn(map, 'addSource')
    const remove = vi.spyOn(map, 'removeSource')
    const liveSet = vi.spyOn(map.getSource('mapview-live-0')!, 'setData')
    for (let i = 1; i <= 3; i++) await wrapper.setProps({ layers: [net, vehicles(i / 10)] })
    expect(liveSet).toHaveBeenCalledTimes(3)
    expect(add).not.toHaveBeenCalled()
    expect(remove).not.toHaveBeenCalled()
    expect(map.getSource('mapview-tiles-sta.gtfs')).toBe(source)
  })

  it('lists the stops and the vehicles together, and selects a stop and then a vehicle, each with its own layer and meta', async () => {
    const { wrapper, map } = await mountMap({ layers: [network(), vehicles()] })
    await paint(map, [tilePin('stop-1', { data: JSON.stringify({ title: 'Bolzano station' }) }, [11.35, 46.5], 'mapview-tiles-sta.gtfs'), livePin(map, 'sta.gtfs-rt:bus-2')])
    expect(options().sort()).toEqual(['Bolzano station', 'Bus 2'])
    const toggle = wrapper.find('button[aria-expanded]')
    expect(toggle.text()).toBe('Features in view (6)')
    await key('ArrowRight')
    const stop = options().indexOf('Bolzano station')
    for (let i = 0; i < 3; i++) await key('Home')
    if (stop === 1) await key('ArrowRight')
    await key('Enter')
    await wrapper.setProps({ selected: 'sta.gtfs:stop-1' })
    expect(wrapper.emitted('select')!.at(-1)![0]).toMatchObject({ feature: { id: 'stop-1', layerId: 'sta.gtfs' }, layer: { meta: { distributionId: 'sta.gtfs' } } })
    await wrapper.setProps({ selected: 'sta.gtfs-rt:bus-2' })
    expect(wrapper.emitted('select')!.at(-1)![0]).toMatchObject({ feature: { id: 'bus-2', layerId: 'sta.gtfs-rt', title: 'Bus 2' }, layer: { meta: { distributionId: 'sta.gtfs-rt' } } })
    expect(wrapper.find('aside h3').text()).toBe('Bus 2')
    await wrapper.setProps({ selected: 'sta.gtfs:stop-1' })
    expect(wrapper.find('aside h3').text()).toBe('Bolzano station')
  })

  it('keeps the selected vehicle through updates while a stop of the network stays drawn', async () => {
    const net = network()
    const { wrapper } = await mountMap({ layers: [net, vehicles()], selected: 'sta.gtfs-rt:bus-1' })
    await wrapper.setProps({ layers: [net, vehicles(0.2)] })
    expect(wrapper.find('aside h3').text()).toBe('Bus 1')
    expect(wrapper.emitted('update:selected')).toBeUndefined()
  })
})
