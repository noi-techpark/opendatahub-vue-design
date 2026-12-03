// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// MapView as the layer model drives it: layers in, events out, banded clusters, live layers,
// attribution and the view. The scenario ids (TS-nn) are those of docs/map/requirements.md.
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MapFeatureInput, MapLayerSpec } from '../../../utils/maps/contract'
import { groupByCoordinate, groupByProperty } from '../../../utils/maps/grouping'
import { fakes } from '../../../utils/maps/maplibre.fake'
import { RECORD_INDEX_CAP } from '../../../utils/maps/scene'
import type { FakeMap, RenderedFeature } from '../../../utils/maps/maplibre.fake'
import MapView from './MapView.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))

const place = (id: string, lng: number, lat: number, extra: Partial<MapFeatureInput> = {}): MapFeatureInput => ({
  id,
  title: `Place ${id}`,
  geometry: { type: 'Point', coordinates: [lng, lat] },
  properties: { id, kind: 'poi' },
  ...extra,
})

const features = (layer: string, count: number, lng = 11): MapFeatureInput[] => Array.from({ length: count }, (_, i) => place(`${layer}${i}`, lng + i * 0.01, 46.5))

const layer = (id: string, count = 2, extra: Partial<MapLayerSpec> = {}): MapLayerSpec => ({
  id,
  title: id.toUpperCase(),
  meta: { distributionId: `${id}.main` },
  source: { type: 'features', features: features(id, count) },
  ...extra,
})

const tileLayer = (id: string, extra: Partial<MapLayerSpec> = {}): MapLayerSpec => ({
  id,
  title: id.toUpperCase(),
  source: { type: 'tiles', url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['points', 'shapes'], minzoom: 4, maxzoom: 16 },
  ...extra,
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
const data = (map: FakeMap, id: string) => map.getSource(id)!.data as { features: Array<{ properties: Record<string, unknown>; geometry: { type: string; coordinates: unknown } }> }
const pinsLayer = (map: FakeMap, source: string) => map.getLayer(`${source}|pins`) as unknown as { layout: Record<string, unknown>; filter: unknown }
const clientPin = (map: FakeMap, id: string, source = 'mapview-points'): RenderedFeature => {
  const found = data(map, source).features.find((feature) => feature.properties.id === id)!
  return { source, layer: `${source}|pins`, properties: { id }, geometry: found.geometry }
}
const tilePin = (id: string, properties: Record<string, unknown>, coordinates = [11.2, 46.6], source = 'mapview-tiles-t'): RenderedFeature => ({
  source,
  layer: `${source}|points|pins`,
  sourceLayer: 'points',
  properties: { id, ...properties },
  geometry: { type: 'Point', coordinates },
})

function stubCanvas() {
  const texts: string[] = []
  const context = new Proxy({ fillStyle: '' } as Record<string, unknown>, {
    get(target, name: string) {
      if (name === 'fillText') return (text: string) => texts.push(text)
      if (name === 'getImageData') return (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h })
      return name in target ? target[name] : () => undefined
    },
    set(target, name: string, value) {
      target[name] = value
      return true
    },
  })
  vi.stubGlobal('Path2D', class { arc() {} closePath() {} })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never)
  return texts
}

/** The key of the band set a merged source's pin layer names, read from its `icon-image` expression. */
const bandSetKey = (map: FakeMap, source = 'mapview-points') => {
  const expression = pinsLayer(map, source).layout['icon-image'] as unknown[]
  return ((expression[2] as unknown[])[2] as string)
}

describe('MapView with layers', () => {
  beforeEach(() => fakes.reset())
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  describe('the core contract (TS-11a)', () => {
    it('draws the features of a layer, prefixed by their layer so ids cannot clash, and takes no default position', async () => {
      const { map } = await mountMap({ layers: [layer('a'), layer('b')] })
      expect(data(map, 'mapview-points').features.map((f) => f.properties.id)).toEqual(['a:a0', 'a:a1', 'b:b0', 'b:b1'])
      expect(map.options.center).toEqual([10, 30])
      expect(map.options.zoom).toBe(1)
      expect(map.options).toMatchObject({ minZoom: 2, maxZoom: 18 })
    })

    it('emits select with the feature, its layer with meta untouched, and where the choice came from, then clear', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), layer('b')] })
      await paint(map, [clientPin(map, 'b:b1')])
      await key('Enter')
      await wrapper.setProps({ selected: 'b:b1' })
      const [event] = wrapper.emitted('select')![0] as [{ feature: { layerId: string; id: string; title: string; properties: Record<string, unknown>; geometry: unknown }; layer: MapLayerSpec; source: string }]
      expect(event.source).toBe('keyboard')
      expect(event.feature).toMatchObject({ layerId: 'b', id: 'b1', title: 'Place b1', properties: { id: 'b1', kind: 'poi' }, geometry: { type: 'Point' } })
      expect(event.layer.meta).toEqual({ distributionId: 'b.main' })
      await wrapper.setProps({ selected: undefined })
      expect(wrapper.emitted('clear')![0]![0]).toMatchObject({ previous: { id: 'b1' } })
    })

    it('waits for a place selected before its layer has features, and gives it up when they arrive without it', async () => {
      const live = (ids: string[]): MapLayerSpec => ({ id: 'v', title: 'V', source: { type: 'live', features: ids.map((id, i) => place(id, 11 + i * 0.01, 46.5)) } })
      const { wrapper } = await mountMap({ layers: [live([])], selected: 'v:bus-9' })
      expect(wrapper.emitted('error')).toBeUndefined()
      await wrapper.setProps({ layers: [live(['bus-1', 'bus-2'])] })
      expect(wrapper.emitted('error')![0]![0]).toEqual({ code: 'selection-not-found', message: 'v:bus-9' })
      expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([undefined])
      expect(wrapper.emitted('select')).toBeUndefined()
    })

    it('gives up at once a place selected from outside that a loaded layer does not hold', async () => {
      const { wrapper } = await mountMap({ layers: [layer('a')] })
      await wrapper.setProps({ selected: 'a:gone' })
      expect(wrapper.emitted('error')![0]![0]).toEqual({ code: 'selection-not-found', message: 'a:gone' })
      expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([undefined])
    })

    it('says "api" when the selection is set from outside', async () => {
      const { wrapper } = await mountMap({ layers: [layer('a')] })
      await wrapper.setProps({ selected: 'a:a0' })
      expect((wrapper.emitted('select')![0]![0] as { source: string }).source).toBe('api')
    })

    it('renders a caller slot with the feature, the layer and a close function, and the actions beside the default details', async () => {
      const { wrapper } = await mountMap(
        { layers: [layer('a')], selected: 'a:a0' },
        {
          detail: '<template #detail="{ record, layer, close }"><p class="mine">{{ record.title }} on {{ layer.meta.distributionId }}</p><button class="shut" @click="close">x</button></template>',
        },
      )
      expect(wrapper.find('aside .mine').text()).toBe('Place a0 on a.main')
      await wrapper.find('.shut').trigger('click')
      expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([undefined])
    })

    it('shows default details without a slot: title, kind and scalar rows, with the actions slot under them', async () => {
      const list: MapFeatureInput[] = [place('p', 11, 46, { properties: { Opening: 'daily', nested: { a: 1 }, empty: '', count: 3, site: 'https://example.test/x' } })]
      const { wrapper } = await mountMap(
        { layers: [{ id: 'a', title: 'A', kind: 'lodging', source: { type: 'features', features: list } }], selected: 'a:p' },
        { actions: '<template #actions="{ record }"><button class="act">Go {{ record.id }}</button></template>' },
      )
      const panel = wrapper.find('aside')
      expect(panel.attributes('role')).toBe('dialog')
      expect(panel.find('h3').text()).toBe('Place p')
      expect(panel.text()).toContain('lodging')
      expect(panel.findAll('dt').map((dt) => dt.text())).toEqual(['Opening', 'Count', 'Site'])
      expect(panel.find('a').attributes('href')).toBe('https://example.test/x')
      expect(panel.find('.act').text()).toBe('Go p')
    })

    it('reorders, renames and formats the default rows with detailFields', async () => {
      const list = [place('p', 11, 46, { properties: { a: 'one', n: 1234567, d: '2026-01-02', secret: 'x' } })]
      const { wrapper } = await mountMap({
        layers: [{ id: 'a', title: 'A', source: { type: 'features', features: list } }],
        selected: 'a:p',
        detailFields: [{ key: 'n', label: 'Number', format: 'number' }, { key: 'a', label: 'Text' }, { key: 'missing' }],
      })
      const panel = wrapper.find('aside')
      expect(panel.findAll('dt').map((dt) => dt.text())).toEqual(['Number', 'Text'])
      expect(panel.findAll('dd')[0]!.text()).toBe(new Intl.NumberFormat().format(1234567))
    })

    it('makes no request on behalf of a selection', async () => {
      const fetcher = vi.fn()
      vi.stubGlobal('fetch', fetcher)
      const { wrapper } = await mountMap({ layers: [layer('a')] })
      await wrapper.setProps({ selected: 'a:a0' })
      expect(fetcher).not.toHaveBeenCalled()
      vi.unstubAllGlobals()
    })

    it('puts the page\'s search into the list header and keeps no search field of its own', async () => {
      const { wrapper } = await mountMap({ layers: [layer('a')] }, { header: '<template #header><input class="mine" aria-label="Find" /></template>' })
      await wrapper.find('button[aria-expanded]').trigger('click')
      expect(wrapper.find('.mine').exists()).toBe(true)
      expect(wrapper.find('input[type=search]').exists()).toBe(false)
    })
  })

  describe('the view (TS-24)', () => {
    it('keeps today\'s South Tyrol start for the older props and none for layers', async () => {
      const { map } = await mountMap({ points: [] })
      expect(map.options.center).toEqual([11.35, 46.5])
      const { map: layered } = await mountMap({ layers: [layer('a')] })
      expect(layered.calls.some(([name]) => name === 'fitBounds')).toBe(false)
    })

    it('starts exactly where the page says', async () => {
      const { map } = await mountMap({ layers: [layer('a')], center: [10, 45], zoom: 6 })
      expect(map.options).toMatchObject({ center: [10, 45], zoom: 6 })
      expect(map.calls.some(([name]) => name === 'fitBounds')).toBe(false)
    })

    it('fits the loaded data once, padded and up to zoom 15, and never moves a map after that', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a', 3)], fit: true })
      const fits = () => map.calls.filter(([name]) => name === 'fitBounds')
      expect(fits()).toHaveLength(1)
      expect(fits()[0]![1]).toEqual([[11, 46.5], [11.02, 46.5]])
      expect(fits()[0]![2]).toMatchObject({ padding: 40, maxZoom: 15 })
      await wrapper.setProps({ layers: [layer('a', 3), layer('b', 2, { source: { type: 'features', features: features('b', 2, 5) } })] })
      expect(fits()).toHaveLength(1)
    })

    it('fits to the union of the declared bounds of tile layers, and raises the view to their lowest zoom', async () => {
      const bounded = (id: string, bounds: [number, number, number, number]): MapLayerSpec => tileLayer(id, { source: { type: 'tiles', url: 'u', layers: ['points'], minzoom: 7, bounds } })
      const { map } = await mountMap({ layers: [bounded('a', [10, 45, 11, 46]), bounded('b', [11, 46, 13, 47.5])], fit: true })
      expect(map.calls.find(([name]) => name === 'fitBounds')![1]).toEqual([[10, 45], [13, 47.5]])
      expect(map.calls.find(([name]) => name === 'setZoom')![1]).toBe(7)
    })

    it('fits to bounds the page gives, again when they change', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')], bounds: [9, 44, 12, 47] })
      expect(map.calls.find(([name]) => name === 'fitBounds')![1]).toEqual([[9, 44], [12, 47]])
      await wrapper.setProps({ bounds: [1, 2, 3, 4] })
      expect(map.calls.filter(([name]) => name === 'fitBounds')).toHaveLength(2)
    })

    it('says "zoom in" for a tile layer that starts above the current zoom, with a button to go there', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('bike', { title: 'Bike sharing', source: { type: 'tiles', url: 'u', layers: ['points'], minzoom: 13 } })] })
      map.fire('moveend')
      await flushPromises()
      expect(wrapper.text()).toContain('Zoom in to see Bike sharing')
      await wrapper.findAll('button').find((b) => b.text() === 'Zoom in')!.trigger('click')
      expect(map.calls.find(([name]) => name === 'easeTo')![1]).toMatchObject({ zoom: 13 })
    })

    it('puts the zoom notice below the toolbar row, or at the top when there is none, and lets the text wrap', async () => {
      const bike = tileLayer('bike', { title: 'Bike sharing', source: { type: 'tiles', url: 'u', layers: ['points'], minzoom: 13 } })
      const { wrapper, map } = await mountMap({ layers: [bike] })
      map.fire('moveend')
      await flushPromises()
      const stack = (w: typeof wrapper) => w.findAll('[role="status"]').find((node) => node.classes().includes('absolute'))!
      const status = stack(wrapper)
      expect(status.classes()).toContain('top-14')
      const text = wrapper.findAll('span').find((node) => node.text() === 'Zoom in to see Bike sharing')!
      expect(text.classes()).not.toContain('truncate')
      const { wrapper: bare, map: bareMap } = await mountMap({ layers: [bike], showList: false })
      bareMap.fire('moveend')
      await flushPromises()
      expect(stack(bare).classes()).toContain('top-3')
      expect(stack(bare).classes()).not.toContain('top-14')
    })

    it('shows one notice for every tile layer below its minzoom, naming each title once, and zooms to the lowest minzoom', async () => {
      const tiles = (id: string, title: string, minzoom: number) => tileLayer(id, { title, source: { type: 'tiles', url: 'u', layers: ['points'], minzoom } })
      const { wrapper, map } = await mountMap({ layers: [tiles('a', 'Routes', 12), tiles('b', 'Stops', 10), tiles('c', 'Routes', 11), tiles('d', 'Stops', 14)] })
      map.fire('moveend')
      await flushPromises()
      expect(wrapper.text().match(/Zoom in to see/g)).toHaveLength(1)
      expect(wrapper.text()).toContain('Zoom in to see Routes and Stops')
      const buttons = wrapper.findAll('button').filter((b) => b.text() === 'Zoom in')
      expect(buttons).toHaveLength(1)
      await buttons[0]!.trigger('click')
      expect(map.calls.filter(([name]) => name === 'easeTo')).toHaveLength(1)
      expect(map.calls.find(([name]) => name === 'easeTo')![1]).toMatchObject({ zoom: 10 })
    })

    it('caps the titles of the notice and counts the rest, in the labels and the language of the page', async () => {
      const titles = ['Routes', 'Stops', 'Bikes', 'Parking', 'Lifts']
      const layers = titles.map((title, i) => tileLayer(`t${i}`, { title, source: { type: 'tiles', url: 'u', layers: ['points'], minzoom: 13 } }))
      const { wrapper, map } = await mountMap({ layers, locale: 'it', labels: { zoomToLayers: 'Ingrandisci per vedere {layers}', moreLayers: '{count} altri' } })
      map.fire('moveend')
      await flushPromises()
      expect(wrapper.text()).toContain('Ingrandisci per vedere Routes, Stops e 3 altri')
    })

    it('shows no notice once the view has reached the lowest minzoom of every tile layer', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('bike', { title: 'Bike sharing', source: { type: 'tiles', url: 'u', layers: ['points'], minzoom: 1 } })] })
      map.fire('moveend')
      await flushPromises()
      expect(wrapper.text()).not.toContain('Zoom in to see')
    })

    it('emits state once the view or the selection has settled, with the ids of the layers on', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), layer('b')], visible: ['a'] })
      map.fire('moveend')
      map.fire('moveend')
      await new Promise((resolve) => setTimeout(resolve, 260))
      expect(wrapper.emitted('state')).toHaveLength(1)
      expect(wrapper.emitted('state')![0]![0]).toMatchObject({ center: [11, 46.5], zoom: 1, layers: ['a'], selected: undefined })
      await wrapper.setProps({ selected: 'a:a0' })
      await new Promise((resolve) => setTimeout(resolve, 260))
      expect((wrapper.emitted('state')!.at(-1)![0] as { selected: string }).selected).toBe('a:a0')
    })

    it('reports an area it cannot read, draws one it can, and says when it holds nothing', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')], shape: 'POINT (1 2)' })
      expect(wrapper.emitted('error')![0]![0]).toMatchObject({ code: 'shape-invalid', message: 'unsupported' })
      await wrapper.setProps({ shape: 'POLYGON ((0 0, 1 0, 1 1, 0 0))' })
      expect((data(map, 'mapview-area') as unknown as { geometry: { type: string } }).geometry.type).toBe('Polygon')
      map.fire('idle')
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
      await flushPromises()
      expect(wrapper.text()).toContain('No places in this area.')
    })
  })

  describe('layers on and off (TS-03)', () => {
    const sta = (): MapLayerSpec => ({
      id: 'sta',
      title: 'STA',
      source: { type: 'tiles', url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['stops', 'shapes'] },
      children: [
        { id: 'sta.gtfs', title: 'GTFS static', meta: { distributionId: 'sta.gtfs' } },
        { id: 'sta.netex', title: 'NeTEx', meta: { distributionId: 'sta.netex' } },
      ],
    })

    it('draws a multi-key source with the look of each key, and hides one key without touching the other', async () => {
      const { wrapper, map } = await mountMap({ layers: [sta()] })
      const all = JSON.stringify(pinsLayer(map, 'mapview-tiles-sta|stops').layout['icon-image'])
      expect(all).toContain('"match"')
      expect(all).toContain('sta.netex')
      await wrapper.setProps({ visible: ['sta', 'sta.gtfs'] })
      const filter = JSON.stringify(map.filters.get('mapview-tiles-sta|stops|pins'))
      expect(filter).toContain('"sta.gtfs"')
      expect(filter).not.toContain('sta.netex')
    })

    it('draws a cluster that spans keys as the neutral pin with the total unless it carries counts, and bands from counts', async () => {
      const { map } = await mountMap({ layers: [sta()] })
      const image = JSON.stringify(pinsLayer(map, 'mapview-tiles-sta|stops').layout['icon-image'])
      expect(image).toContain('bandsjson|')
      expect(image).toContain('["in",","')
    })
  })

  describe('layer filters', () => {
    const filtered = (filter?: Record<string, string[]>): MapLayerSpec => ({
      id: 'parking',
      title: 'Parking',
      source: { type: 'tiles', url: 'https://tiles.test/layer/parking/{z}/{x}/{y}.pbf', layers: ['points'], serverClustering: true, filter },
    })
    const tilesOf = (map: FakeMap) => (map.getSource('mapview-tiles-parking')!.spec.tiles as string[])[0]!

    it('leaves the zoom range of a source to MapLibre when the layer gives none', async () => {
      const { map } = await mountMap({ layers: [filtered()] })
      expect(Object.keys(map.getSource('mapview-tiles-parking')!.spec)).not.toContain('maxzoom')
      expect(Object.keys(map.getSource('mapview-tiles-parking')!.spec)).not.toContain('minzoom')
    })

    it('asks the server for the filtered tiles, clustering parameters kept', async () => {
      const { map } = await mountMap({ layers: [filtered({ origin: ['FAMAS:2', 'A22'], active: ['true'] })] })
      const url = tilesOf(map)
      expect(url).toContain('clusterradius=')
      expect(new URLSearchParams(url.split('?')[1]).get('filter')).toBe('active:true;origin:A22|FAMAS\\:2')
    })

    it('changes the URL of the source it has when the filter changes, and keeps its layers', async () => {
      const { wrapper, map } = await mountMap({ layers: [filtered()] })
      const source = map.getSource('mapview-tiles-parking')!
      const layers = map.layers.map((l) => l.id)
      expect(tilesOf(map)).not.toContain('filter=')
      await wrapper.setProps({ layers: [filtered({ active: ['true'] })] })
      expect(map.getSource('mapview-tiles-parking')).toBe(source)
      expect(tilesOf(map)).toContain('filter=active%3Atrue')
      expect(map.layers.map((l) => l.id)).toEqual(layers)
      await wrapper.setProps({ layers: [filtered({})] })
      expect(tilesOf(map)).not.toContain('filter=')
    })

    it('builds the source again when the filter changes while its tiles still load, so no tile keeps the old filter', async () => {
      const { wrapper, map } = await mountMap({ layers: [filtered({ active: ['true'] })] })
      const source = map.getSource('mapview-tiles-parking')!
      const setTiles = vi.spyOn(source, 'setTiles')
      const layers = map.layers.map((l) => l.id)
      fakes.loading.add('mapview-tiles-parking')
      await wrapper.setProps({ layers: [filtered({ active: ['false'] })] })
      expect(setTiles).not.toHaveBeenCalled()
      expect(map.getSource('mapview-tiles-parking')).not.toBe(source)
      expect(tilesOf(map)).toContain('filter=active%3Afalse')
      expect(map.layers.map((l) => l.id).sort()).toEqual([...layers].sort())
    })

    it('asks for nothing again when the same filter comes in another order', async () => {
      const { wrapper, map } = await mountMap({ layers: [filtered({ origin: ['b', 'a'] })] })
      const setTiles = vi.spyOn(map.getSource('mapview-tiles-parking')!, 'setTiles')
      await wrapper.setProps({ layers: [filtered({ origin: ['a', 'b'] })] })
      expect(setTiles).not.toHaveBeenCalled()
    })
  })

  describe('tile features known by their record id', () => {
    const recordLayer = (id = 't', extra: Record<string, unknown> = {}, spec: Partial<MapLayerSpec> = {}) =>
      tileLayer(id, { source: { type: 'tiles', url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['points', 'shapes'], recordIdProperty: 'rid', ...extra }, ...spec })
    const inView = (wrapper: ReturnType<typeof mount>) => (wrapper.vm as unknown as { featuresInView: () => Array<{ key?: string; id?: string; type: string }> }).featuresInView()
    const pin = (tileId: string, rid: string | undefined, lng = 11.2, source = 'mapview-tiles-t', extra: Record<string, unknown> = {}) =>
      tilePin(tileId, { data: JSON.stringify({ ...(rid === undefined ? {} : { rid }), title: `Place ${rid ?? tileId}` }), ...extra }, [lng, 46.6], source)
    const area = (tileId: string, rid: string, west: number, source = 'mapview-tiles-t'): RenderedFeature => ({
      source,
      layer: `${source}|shapes|fill`,
      sourceLayer: 'shapes',
      properties: { id: tileId, data: JSON.stringify({ rid, title: 'Lake' }) },
      geometry: { type: 'Polygon', coordinates: [[[west, 46], [west + 0.1, 46], [west + 0.1, 46.1], [west, 46]]] },
    })
    const stateIds = (map: FakeMap, which: 'selected' | 'focused', source = 'mapview-tiles-t') => {
      const on = new Map<string, boolean>()
      for (const { target, state } of map.states as Array<{ target: { source: string; id: string }; state: Record<string, boolean> }>) if (which in state && target.source === source) on.set(target.id, state[which]!)
      return [...on].filter(([, value]) => value).map(([id]) => id).sort()
    }
    const active = (map: FakeMap, source = 'mapview-tiles-t') => JSON.stringify(map.filters.get(`${source}|points|pins-active`))
    const loadMore = (map: FakeMap, source = 'mapview-tiles-t') => {
      map.fire('sourcedata', { sourceId: source })
      map.fire('idle')
    }

    it('keys a feature by the record id in its data, and by its tile id when the data has none or an empty one', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [pin('item/103', '103'), tilePin('item/104', { data: JSON.stringify({ rid: 104 }) }, [11.3, 46.6]), pin('x9', undefined, 11.4), pin('x10', '', 11.5)])
      expect(inView(wrapper).map((item) => [item.key, item.id])).toEqual([
        ['t:103', '103'],
        ['t:104', '104'],
        ['t:x9', 'x9'],
        ['t:x10', 'x10'],
      ])
    })

    it('selects a feature set from outside by its record id once it is drawn (TS-19)', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()], selected: 't:103' })
      await paint(map, [pin('item/103', '103')])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { layerId: 't', id: '103', title: 'Place 103' }, layer: { id: 't' }, source: 'api' })
      expect(wrapper.emitted('update:selected')).toBeUndefined()
      expect(active(map)).toContain('"item/103"')
    })

    it('reports a record id that never comes into view, and no longer finds a feature by its tile id (TS-19)', async () => {
      for (const missing of ['t:999', 't:item/103']) {
        const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
        await wrapper.setProps({ selected: missing })
        await paint(map, [pin('item/103', '103')])
        expect(wrapper.emitted('error')![0]![0]).toMatchObject({ code: 'selection-not-found', message: missing })
        expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([undefined])
        expect(wrapper.emitted('select')).toBeUndefined()
        wrapper.unmount()
      }
    })

    it('does not look through the tiles while a selection waits for its feature', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()], selected: 't:103' })
      const scans = vi.spyOn(map, 'querySourceFeatures')
      fakes.loaded = [pin('item/103', '103')]
      loadMore(map)
      expect(scans).not.toHaveBeenCalled()
      expect(wrapper.emitted('select')).toBeUndefined()
    })

    it('emits the record key when a feature is clicked', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [pin('item/103', '103')])
      map.fire('click', { point: { x: 100, y: 100 }, originalEvent: { target: map.canvas } })
      await flushPromises()
      expect(wrapper.emitted('update:selected')!.at(-1)).toEqual(['t:103'])
    })

    it('lists the members of a server cluster by their record ids', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      const members = [{ id: 'item/1', data: JSON.stringify({ rid: '1', title: 'Garage' }) }, { id: 'x2', data: 'Kiosk' }]
      await paint(map, [tilePin('', { cluster: true, count: 2, members: JSON.stringify(members) })])
      await key('Enter', { shiftKey: true })
      await flushPromises()
      const event = wrapper.emitted('selectcluster')![0]![0] as { members: Array<{ id: string }> }
      expect(event.members.map((member) => member.id)).toEqual(['1', 'x2'])
    })

    it('lists a record of several pins and shapes once', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [pin('lake/0', 'lake', 11.2), pin('lake/1', 'lake', 11.4), area('lake/2', 'lake', 11), pin('pond/0', 'pond', 11.6)])
      expect(inView(wrapper).map((item) => item.key)).toEqual(['t:lake', 't:pond'])
    })

    it('selects every part of a record, adds parts the tiles load later, and keeps them when tiles unload', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      fakes.loaded = [area('lake/0', 'lake', 11), area('lake/1', 'lake', 11.5), pin('lake/2', 'lake'), area('pond/0', 'pond', 12)]
      await paint(map, [area('lake/0', 'lake', 11), area('lake/1', 'lake', 11.5), area('pond/0', 'pond', 12)])
      await wrapper.setProps({ selected: 't:lake' })
      await paint(map, fakes.rendered)
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'lake' } })
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/1'])
      map.fire('idle')
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/1', 'lake/2'])
      expect(active(map)).toContain('["lake/2"]')

      fakes.loaded = [...fakes.loaded, area('lake/3', 'lake', 13), pin('lake/4', 'lake', 13)]
      map.fire('idle')
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/1', 'lake/2'])
      loadMore(map)
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/1', 'lake/2', 'lake/3', 'lake/4'])
      expect(active(map)).toContain('["lake/2","lake/4"]')

      const setFilter = vi.spyOn(map, 'setFilter')
      const marks = map.states.length
      fakes.loaded = []
      fakes.rendered = []
      loadMore(map)
      expect(map.states.length).toBe(marks)
      expect(setFilter).not.toHaveBeenCalled()
      expect(active(map)).toContain('["lake/2","lake/4"]')

      await wrapper.setProps({ selected: undefined })
      await flushPromises()
      expect(stateIds(map, 'selected')).toEqual([])
      expect(map.filters.get('mapview-tiles-t|points|pins-active')).toEqual(['==', ['geometry-type'], 'None'])
    })

    it('parses each feature once however often it looks through the tiles', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [pin('lake/0', 'lake')])
      await wrapper.setProps({ selected: 't:lake' })
      await paint(map, fakes.rendered)
      fakes.rendered = []
      fakes.loaded = Array.from({ length: 5 }, (_, i) => pin(`lake/${i + 1}`, i % 2 ? 'lake' : 'pond'))
      const parse = vi.spyOn(JSON, 'parse')
      loadMore(map)
      expect(parse).toHaveBeenCalledTimes(5)
      loadMore(map)
      expect(parse).toHaveBeenCalledTimes(5)
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/2', 'lake/4'])
      parse.mockRestore()
    })

    it('neither looks through the tiles nor sets the selection again on a live update or a focus move', async () => {
      const bus = (lng: number) => ({ id: 'bus', title: 'Bus', geometry: { type: 'Point' as const, coordinates: [lng, 46.5] as [number, number] } })
      const live = (lng: number): MapLayerSpec => ({ id: 'v', title: 'V', source: { type: 'live', features: [bus(lng)] } })
      const { wrapper, map } = await mountMap({ layers: [recordLayer(), live(11)] })
      await paint(map, [pin('lake/0', 'lake'), area('lake/1', 'lake', 11)])
      await wrapper.setProps({ selected: 't:lake' })
      await paint(map, fakes.rendered)
      const scans = vi.spyOn(map, 'querySourceFeatures')
      const setFilter = vi.spyOn(map, 'setFilter')
      await wrapper.setProps({ layers: [recordLayer(), live(11.1)] })
      await flushPromises()
      proxy().dispatchEvent(new FocusEvent('focus'))
      await key('ArrowRight')
      expect(scans).not.toHaveBeenCalled()
      expect(setFilter.mock.calls.filter(([id]) => id === 'mapview-tiles-t|points|pins-active')).toEqual([])
    })

    it('focuses every known part of a record from a pin', async () => {
      const { map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [pin('lake/0', 'lake'), area('lake/1', 'lake', 11)])
      proxy().dispatchEvent(new FocusEvent('focus'))
      await flushPromises()
      expect(stateIds(map, 'focused')).toEqual(['lake/0', 'lake/1'])
    })

    it('selects a record on its own layer only, when another tile layer has the same record id', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer('parking'), recordLayer('charging')] })
      fakes.loaded = [pin('p/103', '103', 11.2, 'mapview-tiles-parking'), pin('c/103', '103', 11.3, 'mapview-tiles-charging')]
      await paint(map, fakes.loaded)
      await wrapper.setProps({ selected: 'parking:103' })
      await paint(map, fakes.rendered)
      loadMore(map, 'mapview-tiles-parking')
      loadMore(map, 'mapview-tiles-charging')
      expect(active(map, 'mapview-tiles-parking')).toContain('"p/103"')
      expect(active(map, 'mapview-tiles-charging')).toBe(JSON.stringify(['==', ['geometry-type'], 'None']))
      expect(stateIds(map, 'selected', 'mapview-tiles-charging')).toEqual([])
    })

    it('selects a record of one key only in a multi-key source', async () => {
      const multi = recordLayer('m', {}, { children: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] })
      const { wrapper, map } = await mountMap({ layers: [multi] })
      fakes.loaded = [pin('a/103', '103', 11.2, 'mapview-tiles-m', { key: 'a' }), pin('b/103', '103', 11.3, 'mapview-tiles-m', { key: 'b' })]
      await paint(map, fakes.loaded)
      expect(inView(wrapper).map((item) => item.key)).toEqual(['a:103', 'b:103'])
      await wrapper.setProps({ selected: 'a:103' })
      await paint(map, fakes.rendered)
      loadMore(map, 'mapview-tiles-m')
      expect(stateIds(map, 'selected', 'mapview-tiles-m')).toEqual(['a/103'])
      expect(active(map, 'mapview-tiles-m')).toContain('"a/103"')
      expect(active(map, 'mapview-tiles-m')).not.toContain('b/103')
    })

    it('matches a record id that is a tile attribute by expression, without looking through the tiles', async () => {
      const multi = recordLayer('m', {}, { children: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] })
      const { wrapper, map } = await mountMap({ layers: [multi] })
      await paint(map, [tilePin('a/103', { rid: '103', key: 'a' }, [11.2, 46.6], 'mapview-tiles-m')])
      const scans = vi.spyOn(map, 'querySourceFeatures')
      await wrapper.setProps({ selected: 'a:103' })
      await paint(map, fakes.rendered)
      loadMore(map, 'mapview-tiles-m')
      expect(scans).not.toHaveBeenCalled()
      const where = ['all', ['==', ['to-string', ['get', 'rid']], '103'], ['==', ['to-string', ['coalesce', ['get', 'key'], '']], 'a']]
      expect(map.filters.get('mapview-tiles-m|points|pins-active')).toEqual(['all', expect.anything(), where])
      const fill = (map.getLayer('mapview-tiles-m|shapes|fill') as unknown as { id: string }).id
      expect(JSON.stringify(map.paints.filter(([id, name]) => id === fill && name === 'fill-opacity').at(-1))).toContain(JSON.stringify(where))
    })

    it('draws the selected record again after the style reloads', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      fakes.loaded = [area('lake/0', 'lake', 11), pin('lake/1', 'lake')]
      await paint(map, [area('lake/0', 'lake', 11)])
      await wrapper.setProps({ selected: 't:lake' })
      await paint(map, fakes.rendered)
      map.fire('idle')
      map.states = []
      map.setStyle('https://other.test/style.json')
      await flushPromises()
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/1'])
      expect(active(map)).toContain('["lake/1"]')
    })

    it('matches a feature with no key or several keys by the layer its keys give it', async () => {
      const multi = recordLayer('m', {}, { children: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] })
      const keyOf = ['to-string', ['coalesce', ['get', 'key'], '']]
      for (const [keys, clause] of [[undefined, ['==', keyOf, '']], ['a,b', ['in', ',', keyOf]]] as const) {
        const { wrapper, map } = await mountMap({ layers: [multi] })
        await paint(map, [tilePin('x/103', { rid: '103', ...(keys ? { key: keys } : {}) }, [11.2, 46.6], 'mapview-tiles-m')])
        map.fire('click', { point: { x: 100, y: 100 }, originalEvent: { target: map.canvas } })
        await flushPromises()
        expect(map.filters.get('mapview-tiles-m|points|pins-active')).toEqual(['all', expect.anything(), ['all', ['==', ['to-string', ['get', 'rid']], '103'], clause]])
        wrapper.unmount()
      }
    })

    it('finds a padded attribute by tile id, since the expression would not match it', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [tilePin('x/103', { rid: ' 103 ' })])
      const scans = vi.spyOn(map, 'querySourceFeatures')
      await wrapper.setProps({ selected: 't:103' })
      await paint(map, fakes.rendered)
      expect(active(map)).toContain('["x/103"]')
      map.fire('idle')
      expect(scans).toHaveBeenCalled()
    })

    it('keeps a pin with neither a tile id nor a record id its own item', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [pin('', undefined, 11.2), pin('', undefined, 11.4)])
      expect(inView(wrapper)).toHaveLength(2)
    })

    it('starts a source\'s index again past its cap and keeps the selection\'s parts', async () => {
      const { wrapper, map } = await mountMap({ layers: [recordLayer()] })
      await paint(map, [pin('lake/0', 'lake')])
      await wrapper.setProps({ selected: 't:lake' })
      await paint(map, fakes.rendered)
      fakes.rendered = []
      const filler = Array.from({ length: RECORD_INDEX_CAP }, (_, i) => tilePin(`f/${i}`, { data: `{"rid":"f${i}"}` }))
      fakes.loaded = [pin('lake/1', 'lake'), ...filler]
      loadMore(map)
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/1'])
      fakes.loaded = [...fakes.loaded, pin('lake/2', 'lake')]
      const parse = vi.spyOn(JSON, 'parse')
      loadMore(map)
      expect(parse.mock.calls.length).toBeGreaterThan(1)
      parse.mockRestore()
      expect(stateIds(map, 'selected')).toEqual(['lake/0', 'lake/1', 'lake/2'])
      expect(active(map)).toContain('["lake/0","lake/1","lake/2"]')
    })
  })

  describe('lines are never clusters (TS-02)', () => {
    it('ignores a cluster flag and a count on a track or an area, and lists one route once', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('t')] })
      const track = (coordinates: number[][]): RenderedFeature => ({
        source: 'mapview-tiles-t',
        layer: 'mapview-tiles-t|shapes|line',
        sourceLayer: 'shapes',
        properties: { id: 'route-1', cluster: true, count: 5, data: JSON.stringify({ title: 'Route 1' }) },
        geometry: { type: 'LineString', coordinates },
      })
      await paint(map, [track([[11, 46], [11.1, 46.1]]), track([[11.1, 46.1], [11.2, 46.2]])])
      await wrapper.find('button[aria-expanded]').trigger('click')
      const rows = wrapper.findAll('ul button')
      expect(rows.map((row) => row.text())).toEqual(['Route 1'])
      expect(wrapper.text()).not.toContain('more in clusters')
      expect(proxy().textContent).not.toContain('places')
    })

    it('keeps the pin layer to points, whatever a feature claims', async () => {
      const { map } = await mountMap({ layers: [tileLayer('t')] })
      expect(JSON.stringify(pinsLayer(map, 'mapview-tiles-t|points').filter)).toContain('Point')
      const image = JSON.stringify(pinsLayer(map, 'mapview-tiles-t|points').layout['icon-image'])
      expect(image).toContain('"geometry-type"')
    })
  })

  describe('marker symbols', () => {
    const glyph = '\uE000stop'
    const stops = (id: string, extra: Partial<MapLayerSpec> = {}) => tileLayer(id, { kind: `${id}-kind`, marker: { symbol: 'stop' }, ...extra })

    it('names the symbol in the pin image of a tile layer that has one, and keeps the letter of the layer beside it', async () => {
      const { map } = await mountMap({ layers: [tileLayer('routes'), stops('stops')] })
      expect(JSON.stringify(pinsLayer(map, 'mapview-tiles-stops|points').layout['icon-image'])).toContain(glyph)
      const routes = JSON.stringify(pinsLayer(map, 'mapview-tiles-routes|points').layout['icon-image'])
      expect(routes).not.toContain('\uE000')
      expect(routes).toContain('ROUTES'[0])
    })

    it('carries the glyph on the places of a features layer and not on those of another', async () => {
      const { map } = await mountMap({ layers: [layer('a', 2, { marker: { symbol: 'stop' } }), layer('b', 2)] })
      expect(data(map, 'mapview-points').features.map((f) => f.properties.initial)).toEqual([glyph, glyph, 'B', 'B'])
    })

    it('draws the symbol, then the count, when MapLibre asks for the pin of a cluster of such places', async () => {
      const texts = stubCanvas()
      const { map } = await mountMap({ layers: [stops('stops')] })
      await map.resolver!(`pin|normal||${glyph}|12`)
      expect(texts).toEqual(['12'])
    })
  })

  describe('the features list (TS-01)', () => {
    it('lists records only, with one summary line for what sits in clusters, and no cluster rows', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('t', { title: 'Accommodation' })] })
      await paint(map, [
        tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) }),
        tilePin('', { cluster: true, count: 1234 }, [11.5, 46.5]),
        tilePin('', { cluster: true, count: 6 }, [11.7, 46.5]),
      ])
      const toggle = wrapper.find('button[aria-expanded]')
      expect(toggle.text()).toBe('Features in view (1)')
      await toggle.trigger('click')
      expect(wrapper.findAll('ul button').map((row) => row.text())).toEqual(['Castle'])
      const list = wrapper.find(`#${toggle.attributes('aria-controls')}`)
      expect(list.text()).toContain('and 1,240 more in clusters: zoom in')
      expect(list.text()).not.toContain('Places')
    })

    it('offers a keyboard route to clusters, named by their count', async () => {
      const { map } = await mountMap({ layers: [tileLayer('t')] })
      await paint(map, [tilePin('', { cluster: true, count: 12 })])
      expect([...document.body.querySelectorAll('[role=option]')].map((option) => option.textContent!.trim())).toEqual(['12 places'])
    })
  })

  describe('hostile data (TS-12)', () => {
    it('shows titles and values as text, links only http and https addresses, and injects nothing', async () => {
      const hostile = place('h', 11, 46, {
        title: '<img src=x onerror=alert(1)>',
        properties: { note: '<script>alert(1)</script>', href: 'javascript:alert(1)', other: 'data:text/html,<b>x</b>', site: 'https://example.test/ok', 'rtl‮': 'x' },
      })
      const { wrapper } = await mountMap({ layers: [{ id: 'a', title: 'A', source: { type: 'features', features: [hostile] } }], selected: 'a:h' })
      const panel = wrapper.find('aside')
      expect(panel.find('h3').text()).toBe('<img src=x onerror=alert(1)>')
      expect(panel.text()).toContain('<script>alert(1)</script>')
      expect(panel.findAll('a').map((a) => a.attributes('href'))).toEqual(['https://example.test/ok'])
      expect(document.querySelectorAll('img[src="x"]')).toHaveLength(0)
      expect(panel.html()).not.toContain('<script>')
    })

    it('ignores a tile cluster\'s oversized or malformed JSON', async () => {
      const { map } = await mountMap({ layers: [tileLayer('t')] })
      await paint(map, [tilePin('', { cluster: true, count: 3, members: 'x'.repeat(200_000), counts: '{broken' })])
      expect([...document.body.querySelectorAll('[role=option]')].map((option) => option.textContent!.trim())).toEqual(['3 places'])
    })
  })

  describe('cross-layer clustering with the banded pin (TS-21, TS-22)', () => {
    const many = (count: number) => Array.from({ length: count }, (_, i) => layer(`l${i}`, 3))

    it('clusters all layers in one source with a count per layer, and derives the radius from the tallest pin', async () => {
      const { map } = await mountMap({ layers: many(2) })
      const spec = map.getSource('mapview-points')!.spec as { clusterRadius: number; clusterProperties: Record<string, unknown[]> }
      expect(spec.clusterRadius).toBe(133)
      expect(Object.keys(spec.clusterProperties)).toEqual(['n0', 'n1', 'mapviewWeight'])
      expect(JSON.stringify(spec.clusterProperties.n1)).toContain('"l1"')
      expect(data(map, 'mapview-points').features.every((f) => typeof f.properties.layer === 'string')).toBe(true)
    })

    it.each([[1, 103], [2, 133], [3, 139], [4, 152], [5, 166], [8, 166]])('uses a radius of %i layers = %i px', async (layers, radius) => {
      const { map } = await mountMap({ layers: many(layers) })
      expect(map.getSource('mapview-points')!.spec.clusterRadius).toBe(radius)
    })

    it('follows maxBands, the margin and an explicit radius, and warns when the radius is below the pin\'s diagonal', async () => {
      expect((await mountMap({ layers: many(8), clustering: { maxBands: 6 } })).map.getSource('mapview-points')!.spec.clusterRadius).toBe(195)
      expect((await mountMap({ layers: many(3), clustering: { radiusMargin: 1 } })).map.getSource('mapview-points')!.spec.clusterRadius).toBe(107)
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      expect((await mountMap({ layers: many(1), clustering: { radius: 50 } })).map.getSource('mapview-points')!.spec.clusterRadius).toBe(50)
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('radius 50px'))
    })

    it('names the banded image from the counts of the cluster and draws it when MapLibre asks', async () => {
      const texts = stubCanvas()
      const { map } = await mountMap({ layers: many(3) })
      const key = bandSetKey(map)
      const id = `bands|${key}|12,0,4`
      expect(JSON.stringify(pinsLayer(map, 'mapview-points').layout['icon-image'])).toContain('"n2"')
      await map.resolver!(id)
      expect(map.hasImage(id)).toBe(true)
      expect(texts).toEqual(['L 4', 'L 12', '16'])
    })

    it('draws a cluster that holds one layer as that layer\'s pin with the total, also inside a merged set', async () => {
      const texts = stubCanvas()
      const { map } = await mountMap({ layers: many(2) })
      await map.resolver!(`bands|${bandSetKey(map)}|0,40`)
      expect(texts).toEqual(['L', '40'])
    })

    it('keeps single places as the layer\'s own pin, and the layer\'s colour and letter through a change of strategy', async () => {
      const { wrapper, map } = await mountMap({ layers: many(2) })
      const before = data(map, 'mapview-points').features.map((f) => [f.properties.color, f.properties.initial])
      await wrapper.setProps({ clustering: { strategy: 'per-layer' } })
      const after = ['mapview-points-0', 'mapview-points-1'].flatMap((id) => data(map, id).features.map((f) => [f.properties.color, f.properties.initial]))
      expect(after).toEqual(before)
      expect(map.getSource('mapview-points-1')!.spec.clusterRadius).toBe(103)
    })

    it('lets layers collide with per-layer, and hides the colliding marker with per-layer-hide', async () => {
      const perLayer = await mountMap({ layers: many(2), clustering: { strategy: 'per-layer' } })
      expect(pinsLayer(perLayer.map, 'mapview-points-0').layout['icon-allow-overlap']).toBe(true)
      const hide = await mountMap({ layers: many(2), clustering: { strategy: 'per-layer-hide' } })
      expect(pinsLayer(hide.map, 'mapview-points-0').layout['icon-allow-overlap']).toBe(false)
    })

    it('hangs the pin by its tip, so a taller banded pin grows upward, and sorts the biggest cluster on top', async () => {
      const { map } = await mountMap({ layers: many(2) })
      const layout = pinsLayer(map, 'mapview-points').layout
      expect(layout['icon-anchor']).toBe('bottom')
      expect(layout['icon-offset']).toEqual([0, 8])
      expect(layout['symbol-sort-key']).toBeDefined()
    })

    it('scales the compact marker, centres the dot, and gives each its own radius (TS-22)', async () => {
      const compact = await mountMap({ layers: many(3), marker: { shape: 'compact' } })
      expect(pinsLayer(compact.map, 'mapview-points').layout['icon-size']).toBeCloseTo(0.58)
      expect(compact.map.getSource('mapview-points')!.spec.clusterRadius).toBe(60)
      const dot = await mountMap({ layers: many(1), marker: { shape: 'dot' } })
      expect(pinsLayer(dot.map, 'mapview-points').layout['icon-anchor']).toBe('center')
      expect(JSON.stringify(pinsLayer(dot.map, 'mapview-points').layout['icon-image'])).toContain('dot|')
      expect(dot.map.getSource('mapview-points')!.spec.clusterRadius).toBe(40)
    })

    it('names a client cluster by its layers\' shares for a screen reader', async () => {
      const { map } = await mountMap({ layers: many(2), clusterAbove: 1 })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 3, point_count: 6, n0: 4, n1: 2 }, geometry: { type: 'Point', coordinates: [11, 46.5] } }])
      expect([...document.body.querySelectorAll('[role=option]')].map((o) => o.textContent!.trim())).toEqual(['6 places (L0 4, L1 2)'])
    })

    it('names a server cluster by the counts it sends, and as the plain total without them', async () => {
      const sta: MapLayerSpec = { ...tileLayer('t'), children: [{ id: 'g', title: 'GTFS' }, { id: 'n', title: 'NeTEx' }] }
      const { map } = await mountMap({ layers: [sta] })
      await paint(map, [tilePin('', { cluster: true, count: 7, key: 'g,n', counts: '{"g":4,"n":3}' }), tilePin('', { cluster: true, count: 5, key: 'g,n' }, [12, 46.7])])
      expect([...document.body.querySelectorAll('[role=option]')].map((o) => o.textContent!.trim())).toEqual(['7 places (GTFS 4, NeTEx 3)', '5 places'])
    })
  })

  describe('cluster context for area actions (TS-25)', () => {
    const cluster = (map: FakeMap, id: number, count: number): RenderedFeature => ({ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: id, point_count: count, n0: count }, geometry: { type: 'Point', coordinates: [11, 46.5] } })

    it('gives a cluster of 7 the hull and extent of its members', async () => {
      const list = [place('a', 11, 46), place('b', 11.4, 46), place('c', 11.4, 46.4), place('d', 11, 46.4), place('e', 11.2, 46.2), place('f', 11.1, 46.1), place('g', 11.3, 46.3)]
      fakes.leaves[9] = list.map((f) => `a:${f.id}`)
      for (const f of list) fakes.positions[`a:${f.id}`] = (f.geometry as { coordinates: [number, number] }).coordinates
      const { wrapper, map } = await mountMap({ layers: [{ id: 'a', title: 'A', source: { type: 'features', features: list } }], clusterAbove: 1 })
      await paint(map, [cluster(map, 9, 7)])
      await key('Enter', { shiftKey: true })
      await flushPromises()
      const event = wrapper.emitted('selectcluster')![0]![0] as { count: number; bbox: number[]; shape: { type: string; coordinates: number[][][] }; center: number[]; members: unknown[] }
      expect(event.count).toBe(7)
      expect(event.bbox).toEqual([11, 46, 11.4, 46.4])
      expect(event.shape.type).toBe('Polygon')
      expect(event.shape.coordinates[0]![0]).toEqual(event.shape.coordinates[0]!.at(-1))
      expect(event.shape.coordinates[0]).toHaveLength(5)
      expect(event.members).toHaveLength(7)
    })

    it('gives a cluster of 700 the grid cell it occupies, because its members are not all known', async () => {
      fakes.leaves[9] = Array.from({ length: 700 }, (_, i) => `a:x${i}`)
      const { wrapper, map } = await mountMap({ layers: [layer('a', 3)], clusterAbove: 1 })
      await paint(map, [cluster(map, 9, 700)])
      await key('Enter', { shiftKey: true })
      await flushPromises()
      const event = wrapper.emitted('selectcluster')![0]![0] as { bbox: number[]; shape: { coordinates: number[][][] } }
      expect(event.bbox[0]).toBeLessThan(11)
      expect(event.bbox[2]).toBeGreaterThan(11)
      expect(event.shape.coordinates[0]).toHaveLength(5)
    })

    it('gives a server cluster that lists no members the same cell, and its members when it lists them', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('t')] })
      await paint(map, [tilePin('', { cluster: true, count: 12, members: JSON.stringify([{ id: 'x1', data: 'Museum' }]) })])
      await key('Enter', { shiftKey: true })
      await flushPromises()
      const event = wrapper.emitted('selectcluster')![0]![0] as { bbox: number[]; members: Array<{ id: string; title: string }>; layer: MapLayerSpec }
      expect(event.members).toEqual([{ id: 'x1', title: 'Museum', layerId: 't' }])
      expect(event.bbox[0]).toBeLessThan(11.2)
      expect(event.layer.id).toBe('t')
    })
  })

  describe('live layers (TS-06)', () => {
    const vehicles = (count: number, shift = 0): MapFeatureInput[] =>
      Array.from({ length: count }, (_, i) => place(`bus-${i}`, 11 + (i % 100) * 0.001 + shift, 46.4 + Math.floor(i / 100) * 0.001, { title: `Bus ${i}`, properties: { id: `bus-${i}`, route: `R${i % 7}` } }))
    const live = (features: MapFeatureInput[], extra: Partial<MapLayerSpec> = {}): MapLayerSpec => ({ id: 'vehicles', title: 'Vehicles', source: { type: 'live', features }, ...extra })
    const calls = (map: FakeMap) => map.layers.length

    it('draws the positions on the canvas, above the static layers, with an arrow layer under the disc', async () => {
      const { map } = await mountMap({ layers: [layer('a'), live(vehicles(3))] })
      expect(data(map, 'mapview-live-0').features).toHaveLength(3)
      const ids = map.layers.map((l) => l.id)
      expect(ids.indexOf('mapview-live-0|arrow')).toBeLessThan(ids.indexOf('mapview-live-0|dot'))
      expect(ids.indexOf('mapview-points|pins')).toBeLessThan(ids.indexOf('mapview-live-0|arrow'))
      expect(ids.at(-1)).toBe('mapview-focus-ring')
      expect(map.getSource('mapview-live-0')!.spec.cluster).toBe(false)
    })

    it('draws the vehicles above the clusters of a tile layer, and neither hides the other', async () => {
      const { map } = await mountMap({ layers: [tileLayer('t', { source: { type: 'tiles', url: 'https://tiles.test/{z}/{x}/{y}.pbf', layers: ['points'], serverClustering: true } }), live(vehicles(3))] })
      const ids = map.layers.map((l) => l.id)
      const tileLayers = ids.filter((id) => id.startsWith('mapview-tiles-t|'))
      expect(tileLayers.length).toBeGreaterThan(0)
      for (const id of tileLayers) expect(ids.indexOf(id)).toBeLessThan(ids.indexOf('mapview-live-0|arrow'))
      const layout = (id: string) => (map.getLayer(id) as unknown as { layout: Record<string, unknown> }).layout
      for (const id of ['mapview-tiles-t|points|pins', 'mapview-live-0|dot']) {
        expect(layout(id)['icon-allow-overlap'], id).toBe(true)
        expect(layout(id)['icon-ignore-placement'], id).toBe(true)
      }
    })

    it('replaces the positions in place: a setData on the live source, no source or layer rebuilt, the static data left alone', async () => {
      const statics = layer('a')
      const { wrapper, map } = await mountMap({ layers: [statics, live(vehicles(3))] })
      const staticSet = vi.spyOn(map.getSource('mapview-points')!, 'setData')
      const liveSet = vi.spyOn(map.getSource('mapview-live-0')!, 'setData')
      const sources = map.sources.size
      const layers = calls(map)
      await wrapper.setProps({ layers: [statics, live(vehicles(3, 0.5))] })
      expect(liveSet).toHaveBeenCalledTimes(1)
      expect(staticSet).not.toHaveBeenCalled()
      expect(map.sources.size).toBe(sources)
      expect(calls(map)).toBe(layers)
      expect((data(map, 'mapview-live-0').features[0]!.geometry.coordinates as number[])[0]).toBeCloseTo(11.5)
    })

    it('keeps the selection through an update by id, and keeps the details open, marked no longer reported, when the place disappears', async () => {
      const { wrapper, map } = await mountMap({ layers: [live(vehicles(3))], selected: 'vehicles:bus-1' }, { detail: '<template #detail="{ record, gone }"><p class="d">{{ record.title }}{{ gone ? " (gone)" : "" }}</p></template>' })
      expect(wrapper.find('.d').text()).toBe('Bus 1')
      await wrapper.setProps({ layers: [live(vehicles(3, 0.1))] })
      expect(wrapper.find('.d').text()).toBe('Bus 1')
      expect(wrapper.emitted('update:selected')).toBeUndefined()
      await wrapper.setProps({ layers: [live([vehicles(3)[0]!])] })
      expect(wrapper.find('.d').text()).toBe('Bus 1 (gone)')
      expect(wrapper.find('aside').text()).toContain('No longer reported')
      expect(map.getSource('mapview-live-0')).toBeDefined()
    })

    it('draws the look the page gives each feature: colour, state, bearing and label', async () => {
      const style = vi.fn((feature: { properties: Record<string, unknown> }) => ({ color: feature.properties.route === 'R0' ? '#336699' : undefined, state: feature.properties.route === 'R1' ? ('stale' as const) : undefined, bearing: 90, label: String(feature.properties.route) }))
      const { map } = await mountMap({ layers: [live(vehicles(2))], featureStyle: style })
      const [first, second] = data(map, 'mapview-live-0').features
      expect(first!.properties).toMatchObject({ color: '#336699', bearing: 90, label: 'R0' })
      expect(second!.properties).toMatchObject({ state: 'stale', bearing: 90, label: 'R1' })
      const arrow = map.getLayer('mapview-live-0|arrow') as unknown as { layout: Record<string, unknown> }
      expect(arrow.layout['icon-rotate']).toBeDefined()
      expect(arrow.layout['icon-rotation-alignment']).toBe('map')
    })

    it('draws the arrow and the disc when MapLibre asks for them', async () => {
      stubCanvas()
      const { map } = await mountMap({ layers: [live(vehicles(1))] })
      await map.resolver!('arrow|rgb(1, 2, 3)')
      await map.resolver!('live|normal|rgb(1, 2, 3)|V|')
      expect(map.hasImage('arrow|rgb(1, 2, 3)')).toBe(true)
      expect(map.hasImage('live|normal|rgb(1, 2, 3)|V|')).toBe(true)
      const dot = map.getLayer('mapview-live-0|dot') as unknown as { layout: Record<string, unknown> }
      expect(JSON.stringify(dot.layout['icon-image'])).toContain('"live|"')
    })

    it('does not cluster below 300 vehicles and clusters above, with a cluster layer', async () => {
      const small = await mountMap({ layers: [live(vehicles(300))] })
      expect(small.map.getSource('mapview-live-0')!.spec.cluster).toBe(false)
      expect(small.map.getLayer('mapview-live-0|cluster')).toBeUndefined()
      const big = await mountMap({ layers: [live(vehicles(301))] })
      expect(big.map.getSource('mapview-live-0')!.spec.cluster).toBe(true)
      expect(big.map.getLayer('mapview-live-0|cluster')).toBeDefined()
    })

    it('puts the vehicles on the keyboard route and the features list, and Enter selects one', async () => {
      const { wrapper, map } = await mountMap({ layers: [live(vehicles(2))] })
      const found = data(map, 'mapview-live-0').features[1]!
      await paint(map, [{ source: 'mapview-live-0', layer: 'mapview-live-0|dot', properties: { id: 'vehicles:bus-1' }, geometry: found.geometry }])
      expect([...document.body.querySelectorAll('[role=option]')].map((o) => o.textContent!.trim())).toEqual(['Bus 1'])
      await key('Enter')
      expect(wrapper.emitted('update:selected')![0]).toEqual(['vehicles:bus-1'])
    })

    it('shows the page\'s status over the map, polite, and fetches nothing itself', async () => {
      const fetcher = vi.fn()
      vi.stubGlobal('fetch', fetcher)
      const { wrapper } = await mountMap({ layers: [live(vehicles(2))] }, { status: '<template #status><span class="st">2 vehicles, updated 12 s ago</span></template>' })
      expect(wrapper.find('[role=status] .st').text()).toBe('2 vehicles, updated 12 s ago')
      expect(fetcher).not.toHaveBeenCalled()
      vi.unstubAllGlobals()
    })

    it('takes an update of 5,000 positions at a cost the main thread can carry (MAP-508 counts the JavaScript side here; the GPU side is measured in a browser)', async () => {
      const statics = layer('a', 50)
      const { wrapper, map } = await mountMap({ layers: [statics, live(vehicles(5000))] })
      const liveSet = vi.spyOn(map.getSource('mapview-live-0')!, 'setData')
      const started = performance.now()
      await wrapper.setProps({ layers: [statics, live(vehicles(5000, 0.2))] })
      const elapsed = performance.now() - started
      expect(liveSet).toHaveBeenCalledTimes(1)
      expect(elapsed).toBeLessThan(250)
    })
  })

  describe('attribution (TS-23)', () => {
    const attributionOf = (map: FakeMap) => map.controls.find((control) => control && typeof control === 'object' && 'options' in control && 'compact' in (control as { options: object }).options) as { options: { compact: boolean; customAttribution?: string | string[] } }
    const credit = (inner: string) => {
      const box = document.createElement('div')
      box.className = 'maplibregl-ctrl-attrib maplibregl-compact maplibregl-compact-show'
      box.innerHTML = inner
      return box
    }

    it('is MapLibre\'s compact control by default, expanded at the start and folding to the (i) after the first move', async () => {
      const { map } = await mountMap({ layers: [layer('a')] })
      expect(map.options.attributionControl).toBe(false)
      expect(attributionOf(map).options).toEqual({ compact: true, customAttribution: undefined })
    })

    it.each([
      ['full', false],
      ['compact', true],
    ] as const)('takes the %s form', async (attribution, compact) => {
      const { map } = await mountMap({ layers: [layer('a')], attribution })
      expect(attributionOf(map).options.compact).toBe(compact)
    })

    it('folds a compact credit once the map has drawn, even though MapLibre expands the control again on its first updates', async () => {
      const wrapper = mount(MapView, { props: { layers: [layer('a')], attribution: 'compact' }, attachTo: document.body })
      await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(0))
      await flushPromises()
      const map = fakes.maps[0]!
      const box = credit('<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>')
      wrapper.element.querySelector('div')!.append(box)
      expect(box.classList.contains('maplibregl-compact-show')).toBe(true)
      map.fire('style.load')
      map.fire('idle')
      expect(box.classList.contains('maplibregl-compact-show')).toBe(false)
    })

    it('takes a custom text as text, never as markup, and a timeout or never to fold', async () => {
      const { map } = await mountMap({ layers: [layer('a')], attribution: { custom: '<b>Data</b> by us', collapse: 'never' } })
      expect(attributionOf(map).options).toEqual({ compact: false, customAttribution: '&lt;b&gt;Data&lt;/b&gt; by us' })
    })

    it('appends the OpenStreetMap credit and its licence link when a style leaves them out, and leaves a complete credit alone', async () => {
      const wrapper = mount(MapView, { props: { layers: [layer('a')] }, attachTo: document.body })
      await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(0))
      await flushPromises()
      const map = fakes.maps[0]!
      wrapper.element.querySelector('div')!.append(credit('<a href="https://example.test">Our tiles</a>'))
      map.fire('style.load')
      map.fire('idle')
      const last = attributionOf(map)
      expect(last.options.customAttribution).toEqual([expect.stringContaining('https://www.openstreetmap.org/copyright')])
      expect(String(last.options.customAttribution)).toContain('OpenStreetMap contributors')

      document.body.innerHTML = ''
      fakes.reset()
      const full = mount(MapView, { props: { layers: [layer('a')] }, attachTo: document.body })
      await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(0))
      await flushPromises()
      const other = fakes.maps[0]!
      const controls = other.controls.length
      full.element.querySelector('div')!.append(credit('<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'))
      other.fire('style.load')
      other.fire('idle')
      expect(other.controls.length).toBe(controls)
    })
  })

  describe('the programmatic API (MAP-402, MAP-707, TS-18)', () => {
    type Api = {
      featuresInView: () => Array<{ key?: string; id?: string; layerId?: string; type: string; count: number; screen: { x: number; y: number }; box: { x: number; y: number; width: number; height: number } }>
      select: (layerId: string, id: string) => boolean
      clearSelection: () => void
      fitTo: (bbox: number[]) => void
      flyTo: (target: { center: number[]; zoom?: number }) => void
      highlight: (ids: string[]) => void
      setLayerVisibility: (ids: string[]) => void
    }
    const api = (wrapper: ReturnType<typeof mount>) => wrapper.vm as unknown as Api

    it('lists what is in view with screen positions and the pixels each marker covers, records and clusters apart', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a', 2), layer('b', 2)], clusterAbove: 1 })
      await paint(map, [clientPin(map, 'a:a0'), { source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 1, point_count: 3, n0: 2, n1: 1 }, geometry: { type: 'Point', coordinates: [11.3, 46.5] } }])
      const items = api(wrapper).featuresInView()
      expect(items.map((item) => [item.type, item.key, item.id, item.layerId, item.count])).toEqual([
        ['point', 'a:a0', 'a0', 'a', 1],
        ['cluster', undefined, undefined, undefined, 3],
      ])
      const [record, cluster] = items
      expect(record!.screen).toEqual({ x: 100, y: 100 })
      expect(record!.box).toEqual({ x: 65.5, y: 32, width: 69, height: 76 })
      expect(cluster!.box.height).toBe(76 + 0)
    })

    it('measures a taller pin for a banded cluster of three layers', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a', 1), layer('b', 1), layer('c', 1)], clusterAbove: 1 })
      await paint(map, [{ source: 'mapview-points', layer: 'mapview-points|pins', properties: { cluster: true, cluster_id: 1, point_count: 6, n0: 3, n1: 2, n2: 1 }, geometry: { type: 'Point', coordinates: [11.3, 46.5] } }])
      expect(api(wrapper).featuresInView()[0]!.box).toMatchObject({ width: 69, height: 81.5 })
    })

    it('selects by layer and record id and says whether it was known, and clears', async () => {
      const { wrapper } = await mountMap({ layers: [layer('a'), layer('b')] })
      expect(api(wrapper).select('b', 'b1')).toBe(true)
      expect(wrapper.emitted('update:selected')![0]).toEqual(['b:b1'])
      expect(api(wrapper).select('b', 'nothing')).toBe(false)
      api(wrapper).clearSelection()
      expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([undefined])
    })

    it('finds a tile feature only once it is drawn', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('t')] })
      expect(api(wrapper).select('t', 'x1')).toBe(false)
      await paint(map, [tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) })])
      expect(api(wrapper).select('t', 'x1')).toBe(true)
      await wrapper.setProps({ selected: 't:x1' })
      expect(wrapper.emitted('select')!.at(-1)![0]).toMatchObject({ feature: { layerId: 't', id: 'x1', title: 'Castle' }, source: 'api' })
    })

    it('reports a selection from outside that never comes into view, and selects nothing (TS-19)', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('t')] })
      await wrapper.setProps({ selected: 't:ghost' })
      await paint(map, [])
      expect(wrapper.emitted('error')![0]![0]).toMatchObject({ code: 'selection-not-found', message: 't:ghost' })
      expect(wrapper.emitted('update:selected')!.at(-1)).toEqual([undefined])
      expect(wrapper.emitted('select')).toBeUndefined()
    })

    it('drops the wait for a key from outside when another feature is picked before the map is idle (TS-19)', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('t')] })
      await wrapper.setProps({ selected: 't:ghost' })
      await flushPromises()
      fakes.rendered = [tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) })]
      map.fire('click', { point: { x: 100, y: 100 }, originalEvent: { target: map.canvas } })
      await flushPromises()
      await paint(map, fakes.rendered)
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('update:selected')).toEqual([['t:x1']])
      expect(wrapper.emitted('clear')).toBeUndefined()
      expect(wrapper.emitted('select')!.at(-1)![0]).toMatchObject({ feature: { id: 'x1', title: 'Castle' }, source: 'pointer' })
    })

    it('selects a tile feature set from outside as soon as it is drawn (TS-19)', async () => {
      const { wrapper, map } = await mountMap({ layers: [tileLayer('t')], selected: 't:x1' })
      await paint(map, [tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) })])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'x1', title: 'Castle' }, layer: { id: 't' }, source: 'api' })
      expect(wrapper.find('aside h3').text()).toBe('Castle')
    })

    it('selects a restored tile feature once its layer is added later', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')], selected: 't:x1' })
      await wrapper.setProps({ layers: [layer('a'), tileLayer('t')] })
      await flushPromises()
      await paint(map, [tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) })])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'x1', title: 'Castle' }, layer: { id: 't' } })
      expect(wrapper.find('aside h3').text()).toBe('Castle')
    })

    it('selects a restored tile feature once its layer is switched on later', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), tileLayer('t')], visible: ['a'], selected: 't:x1' })
      await wrapper.setProps({ visible: ['a', 't'] })
      await flushPromises()
      await paint(map, [tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) })])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'x1', title: 'Castle' }, layer: { id: 't' } })
      expect(wrapper.find('aside h3').text()).toBe('Castle')
    })

    it('does not take an idle that came before the tile layer for the map being done drawing it', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')], selected: 't:x1' })
      map.fire('idle')
      await wrapper.setProps({ layers: [layer('a'), tileLayer('t')] })
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
      await flushPromises()
      expect(wrapper.emitted('error')).toBeUndefined()
      await paint(map, [tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) })])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'x1' }, layer: { id: 't' } })
    })

    it('keeps waiting for a layer that was switched on and off again before it drew', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), tileLayer('t')], visible: ['a'], selected: 't:x1' })
      await wrapper.setProps({ visible: ['a', 't'] })
      await wrapper.setProps({ visible: ['a'] })
      await flushPromises()
      await paint(map, [])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('update:selected')).toBeUndefined()
      await wrapper.setProps({ visible: ['a', 't'] })
      await flushPromises()
      await paint(map, [tilePin('x1', { data: JSON.stringify({ title: 'Castle' }) })])
      expect(wrapper.emitted('error')).toBeUndefined()
      expect(wrapper.emitted('select')![0]![0]).toMatchObject({ feature: { id: 'x1' }, layer: { id: 't' } })
    })

    it('moves the view without animation under reduced motion, and by at most a second otherwise', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')] })
      api(wrapper).fitTo([10, 45, 12, 47])
      api(wrapper).flyTo({ center: [11, 46], zoom: 9 })
      const fit = map.calls.find(([name]) => name === 'fitBounds')!
      expect(fit[1]).toEqual([[10, 45], [12, 47]])
      expect((fit[2] as { duration: number }).duration).toBeLessThanOrEqual(1000)
      expect(map.calls.find(([name]) => name === 'easeTo')![1]).toMatchObject({ center: [11, 46], zoom: 9 })
    })

    it('rings the features a search highlights and removes the rings again', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), layer('b')] })
      api(wrapper).highlight(['a:a1', 'b:b0'])
      await flushPromises()
      expect((map.getSource('mapview-focus')!.data as { features: unknown[] }).features).toHaveLength(2)
      api(wrapper).highlight([])
      await flushPromises()
      expect((map.getSource('mapview-focus')!.data as { features: unknown[] }).features).toHaveLength(0)
    })

    it('switches layers on and off from the page\'s own rail or search, without moving the map', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a'), layer('b')] })
      api(wrapper).setLayerVisibility(['a'])
      await flushPromises()
      expect(wrapper.emitted('update:visible')![0]).toEqual([['a']])
      await wrapper.setProps({ visible: ['a'] })
      expect(data(map, 'mapview-points').features.map((f) => f.properties.id)).toEqual(['a:a0', 'a:a1'])
      expect(map.calls.some(([name]) => name === 'fitBounds' || name === 'easeTo')).toBe(false)
    })

    it('emits hover with the feature under the pointer and none when it leaves', async () => {
      const { wrapper, map } = await mountMap({ layers: [layer('a')] })
      await paint(map, [clientPin(map, 'a:a0')])
      map.fire('mousemove', { point: { x: 100, y: 100 } })
      await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
      expect(wrapper.emitted('hover')![0]![0]).toMatchObject({ feature: { id: 'a0', layerId: 'a' }, layer: { id: 'a' } })
      map.fire('mouseout')
      expect(wrapper.emitted('hover')!.at(-1)![0]).toMatchObject({ feature: undefined })
    })
  })

  describe('groups (TS-05)', () => {
    const at = (id: string, parent?: string): MapFeatureInput => place(id, 11.65, 46.71, { properties: { id, ...(parent ? { parent } : {}) } })
    const parking = (): MapLayerSpec => ({ id: 'p', title: 'Parking', source: { type: 'features', features: [at('607440'), at('607440_0', '607440'), at('607440_1', '607440'), place('105', 11.35, 46.49, { properties: { id: '105', parent: '105_facility' } })] } })
    const openList = async (wrapper: ReturnType<typeof mount>) => {
      const toggle = wrapper.find('button[aria-expanded]')
      await toggle.trigger('click')
      return wrapper.find(`#${toggle.attributes('aria-controls')}`)
    }

    it('groups nothing without a rule', async () => {
      const { wrapper } = await mountMap({ layers: [parking()] })
      expect((await openList(wrapper)).text()).not.toContain('places here')
    })

    it.each([
      ['groupByProperty', (features: Parameters<typeof groupByProperty>[0]) => groupByProperty(features, 'parent'), '3 places here'],
      ['groupByCoordinate', (features: Parameters<typeof groupByCoordinate>[0]) => groupByCoordinate(features), '3 places here'],
    ])('lists a group as one row with %s and opens its members', async (_, grouping, row) => {
      const { wrapper } = await mountMap({ layers: [parking()], grouping })
      const list = await openList(wrapper)
      const group = list.findAll('button').find((b) => b.text().includes('places here'))!
      expect(group.text()).toBe(row)
      await group.trigger('click')
      expect(wrapper.emitted('selectgroup')![0]![0]).toMatchObject({ count: expect.any(Number), shape: { type: 'Polygon' } })
      expect(wrapper.find('aside').attributes('aria-label')).toMatch(/places here/)
      const members = wrapper.findAll('aside li button').map((b) => b.text())
      expect(members.length).toBeGreaterThan(1)
      await wrapper.findAll('aside li button')[0]!.trigger('click')
      expect(wrapper.emitted('update:selected')!.at(-1)![0]).toMatch(/^p:/)
    })

    it('takes the groups a feature names through parentId, with the parent as the centre', async () => {
      const list = [place('a', 11.1, 46.5), place('b', 11.2, 46.5, { parentId: 'a' })]
      const { wrapper } = await mountMap({ layers: [{ id: 'l', title: 'L', source: { type: 'features', features: list } }] })
      await (await openList(wrapper)).findAll('button').find((b) => b.text().includes('places here'))!.trigger('click')
      expect((wrapper.emitted('selectgroup')![0]![0] as { parent: { id: string } }).parent.id).toBe('a')
    })
  })
})
