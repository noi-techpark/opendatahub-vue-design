// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, ref } from 'vue'
import type { MapLayerSpec } from '../../../utils/maps/contract'
import type { LayerFilter, LayerFilterSpec } from '../../../utils/maps/layerFilters'
import { fakes } from '../../../utils/maps/maplibre.fake'
import type { FakeMap } from '../../../utils/maps/maplibre.fake'
import MapView from '../MapView/MapView.vue'
import MapLayerFilters from './MapLayerFilters.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))

const tiles = (id: string, url: string, extra: Partial<MapLayerSpec> = {}): MapLayerSpec => ({ id, title: id.toUpperCase(), source: { type: 'tiles', url, layers: ['points'] }, ...extra })
const stations = tiles('stations', '/tiles/layer/stations/{z}/{x}/{y}.pbf?clusterradius=103')
const pois = tiles('pois', '/tiles/layer/pois/{z}/{x}/{y}.pbf')

const active: LayerFilterSpec = { name: 'active', type: 'bool', values: [{ value: 'true', count: 812 }, { value: 'false', count: 40 }], other: 0 }
const origin: LayerFilterSpec = { name: 'origin', type: 'enum', values: [{ value: 'A22', count: 610 }, { value: 'FAMAS', count: 242 }], other: 5 }
const source: LayerFilterSpec = { name: 'source', type: 'enum', values: [{ value: 'lts', count: 3 }], other: 0 }

type Answer = LayerFilterSpec[] | number | Promise<LayerFilterSpec[]>

function server(answers: Record<string, Answer>) {
  const fetcher = vi.fn(async (input: RequestInfo | URL) => {
    const answer = await answers[String(input)]
    if (answer === undefined || typeof answer === 'number') return new Response('', { status: typeof answer === 'number' ? answer : 404 })
    return new Response(JSON.stringify({ filters: answer }))
  })
  vi.stubGlobal('fetch', fetcher)
  return fetcher
}

async function setup(layers: MapLayerSpec[], answers: Record<string, Answer>, filter: LayerFilter = {}, extra: Record<string, unknown> = {}) {
  const fetcher = server(answers)
  const wrapper = mount(MapLayerFilters, {
    props: { layers, modelValue: filter, 'onUpdate:modelValue': (value: LayerFilter) => wrapper.setProps({ modelValue: value }), open: true, ...extra },
    attachTo: document.body,
  })
  await flushPromises()
  return { wrapper, fetcher }
}

type Wrapper = Awaited<ReturnType<typeof setup>>['wrapper']
const groups = '[role=group][aria-labelledby]'
const lastApply = (wrapper: Wrapper) => wrapper.emitted('apply')!.at(-1)! as [Record<string, LayerFilter>, string[]]
const status = (wrapper: Wrapper) => wrapper.get('section > div > [role=status]').text()

describe('MapLayerFilters', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reads the filters next to the tiles of each layer that is on, once per URL', async () => {
    const { wrapper, fetcher } = await setup([stations, pois, { id: 'own', title: 'Own', source: { type: 'features', features: [] } }], { '/tiles/layer/stations/filters': [active, origin], '/tiles/layer/pois/filters': [source] })
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual(['/tiles/layer/stations/filters', '/tiles/layer/pois/filters'])
    expect(wrapper.findAll(groups).map((group) => group.find('p').text())).toEqual(['active', 'origin', 'source'])
    await wrapper.setProps({ layers: [stations] })
    await wrapper.setProps({ layers: [stations, pois] })
    await flushPromises()
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('reads only the layers that are on, and draws nothing when none is', async () => {
    const { wrapper, fetcher } = await setup([stations, pois], { '/tiles/layer/stations/filters': [active], '/tiles/layer/pois/filters': [source] }, {}, { visible: ['pois'] })
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual(['/tiles/layer/pois/filters'])
    expect(lastApply(wrapper)).toEqual([{ pois: {} }, []])
    await wrapper.setProps({ visible: [] })
    expect(wrapper.find('section').exists()).toBe(false)
  })

  it('draws nothing for layers that declare no filters', async () => {
    const { wrapper } = await setup([pois], { '/tiles/layer/pois/filters': [] })
    expect(wrapper.find('section').exists()).toBe(false)
    expect(lastApply(wrapper)).toEqual([{ pois: {} }, []])
  })

  it('applies nothing pending with no choice, so the tiles are drawn at once', async () => {
    let answer!: (filters: LayerFilterSpec[]) => void
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': new Promise((resolve) => (answer = resolve)) })
    expect(lastApply(wrapper)).toEqual([{ stations: {} }, []])
    answer([active])
    await flushPromises()
    expect(lastApply(wrapper)).toEqual([{ stations: {} }, []])
  })

  it('holds a layer back as pending while a chosen filter waits for its declarations, never sending an undeclared name', async () => {
    let answer!: (filters: LayerFilterSpec[]) => void
    const { wrapper } = await setup([stations, pois], { '/tiles/layer/stations/filters': new Promise((resolve) => (answer = resolve)), '/tiles/layer/pois/filters': [source] }, { active: ['true'], source: ['lts'] })
    expect(lastApply(wrapper)).toEqual([{ pois: { source: ['lts'] } }, ['stations']])
    answer([active])
    await flushPromises()
    expect(lastApply(wrapper)).toEqual([{ stations: { active: ['true'] }, pois: { source: ['lts'] } }, []])
  })

  it('applies no filter to a layer whose filters failed, says so with the panel closed, and loads them again', async () => {
    const answers: Record<string, Answer> = { '/tiles/layer/stations/filters': 500, '/tiles/layer/pois/filters': [source] }
    const { wrapper, fetcher } = await setup([stations, pois], answers, { active: ['true'] }, { open: false })
    expect(lastApply(wrapper)).toEqual([{ stations: {}, pois: {} }, []])
    expect(status(wrapper)).toContain('could not be loaded')
    expect(wrapper.get('button[aria-controls]').text()).toContain('Error')
    answers['/tiles/layer/stations/filters'] = [active]
    await wrapper.findAll('button').find((button) => button.text() === 'Try again')!.trigger('click')
    await flushPromises()
    expect(fetcher).toHaveBeenCalledTimes(3)
    expect(lastApply(wrapper)).toEqual([{ stations: { active: ['true'] }, pois: {} }, []])
    expect(status(wrapper)).toBe('')
  })

  it('sets a yes/no attribute with the segments and clears it with All', async () => {
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [active, origin] })
    const segments = wrapper.findAll(groups)[0]!.findAll('button')
    expect(segments.map((segment) => segment.text())).toEqual(['All', 'Yes', 'No'])
    expect(segments[0]!.attributes('data-state')).toBe('on')
    await segments[1]!.trigger('click')
    expect(wrapper.props('modelValue')).toEqual({ active: ['true'] })
    expect(lastApply(wrapper)).toEqual([{ stations: { active: ['true'] } }, []])
    expect(wrapper.get('button[aria-controls]').text()).toContain('1 set')
    await segments[0]!.trigger('click')
    expect(wrapper.props('modelValue')).toEqual({})
  })

  it('counts as set only what a layer takes, not a value a yes/no attribute refuses', async () => {
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [active] }, { active: ['yes'] })
    expect(wrapper.get('button[aria-controls]').text()).not.toContain('set')
    expect(lastApply(wrapper)).toEqual([{ stations: {} }, []])
  })

  it('sends a layer only true or false for a name it declares as yes/no, whatever another layer takes', async () => {
    const loose: LayerFilterSpec = { name: 'active', type: 'enum', values: [{ value: 'maybe', count: 1 }], other: 0 }
    const { wrapper } = await setup([stations, pois], { '/tiles/layer/stations/filters': [active], '/tiles/layer/pois/filters': [loose] }, { active: ['maybe', 'true'] })
    expect(lastApply(wrapper)).toEqual([{ stations: { active: ['true'] }, pois: { active: ['maybe', 'true'] } }, []])
  })

  it('lists the values of an enum with their counts, the most frequent first, and chooses several', async () => {
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [origin] })
    const rows = wrapper.findAll('li')
    expect(rows.map((row) => [...row.findAll('label span span span')].map((span) => span.text()))).toEqual([['A22', '610'], ['FAMAS', '242']])
    expect(wrapper.text()).toContain('5 more with other values')
    await rows[1]!.find('input').setValue(true)
    await rows[0]!.find('input').setValue(true)
    expect(wrapper.props('modelValue')).toEqual({ origin: ['A22', 'FAMAS'] })
    await rows[1]!.find('input').setValue(false)
    expect(wrapper.props('modelValue')).toEqual({ origin: ['A22'] })
  })

  it('formats counts in the given locale', async () => {
    const big: LayerFilterSpec = { name: 'origin', type: 'enum', values: [{ value: 'A22', count: 12345 }], other: 0 }
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [big] }, {}, { locale: 'de' })
    expect(wrapper.get('li').text()).toContain('12.345')
  })

  it('searches the values of a long list and announces when nothing matches', async () => {
    const many: LayerFilterSpec = { name: 'origin', type: 'enum', values: Array.from({ length: 10 }, (_, i) => ({ value: `Origin ${i}`, count: 10 - i })), other: 0 }
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [many] })
    const search = wrapper.get('input[type=search]')
    expect(search.attributes('aria-label')).toBe('Search origin')
    expect(wrapper.get(`${groups} [role=status]`).text()).toBe('')
    await search.setValue('origin 3')
    expect(wrapper.findAll('li').map((row) => row.find('label').text())).toEqual([expect.stringContaining('Origin 3')])
    await search.setValue('none such')
    expect(wrapper.get(`${groups} [role=status]`).text()).toBe('No value matches.')
  })

  it('shows a chosen value the server did not list, so it can be cleared', async () => {
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [origin] }, { origin: ['From a link'] })
    const first = wrapper.findAll('li')[0]!
    expect(first.text()).toBe('From a link')
    expect((first.find('input').element as HTMLInputElement).checked).toBe(true)
  })

  it('applies to each layer only the names it declares, notes which, and keeps the others in the model', async () => {
    const { wrapper } = await setup([stations, pois], { '/tiles/layer/stations/filters': [active, origin], '/tiles/layer/pois/filters': [source] }, { active: ['true'], source: ['lts'], gone: ['x'] })
    expect(lastApply(wrapper)).toEqual([{ stations: { active: ['true'] }, pois: { source: ['lts'] } }, []])
    expect(wrapper.text()).toContain('Only STATIONS')
    expect(wrapper.text()).toContain('Only POIS')
    expect(wrapper.get('button[aria-controls]').text()).toContain('2 set')
    await wrapper.findAll('button').at(-1)!.trigger('click')
    expect(wrapper.props('modelValue')).toEqual({ gone: ['x'] })
  })

  describe('a merged layer', () => {
    const merged = (keys: string[]) => tiles('parking', `/tiles/layers/{z}/{x}/{y}.pbf?keys=${keys.join(',')}`, { children: keys.map((key) => ({ id: key, title: key.replace('parking.', 'Parking ') })) })

    it('says which distributions an attribute applies to, a missing key declaring nothing', async () => {
      const { wrapper, fetcher } = await setup([merged(['parking.a', 'parking.b', 'parking.c'])], {
        '/tiles/layers/filters?keys=parking.a,parking.b,parking.c': [active, origin],
        '/tiles/layer/parking.a/filters': [active, origin],
        '/tiles/layer/parking.b/filters': [active],
        '/tiles/layer/parking.c/filters': 404,
      })
      expect(fetcher).toHaveBeenCalledTimes(4)
      const [activeGroup, originGroup] = wrapper.findAll(groups)
      expect(activeGroup!.text()).toContain('Only Parking a, Parking b')
      expect(originGroup!.text()).toContain('Only Parking a')
      expect(status(wrapper)).toBe('')
      await originGroup!.find('input').setValue(true)
      expect(lastApply(wrapper)).toEqual([{ parking: { origin: ['A22'] } }, []])
    })

    it('leaves a key that failed out of the error and of the note', async () => {
      const { wrapper } = await setup([merged(['parking.a', 'parking.b'])], {
        '/tiles/layers/filters?keys=parking.a,parking.b': [origin],
        '/tiles/layer/parking.a/filters': [origin],
        '/tiles/layer/parking.b/filters': 500,
      })
      expect(status(wrapper)).toBe('')
      expect(wrapper.text()).not.toContain('Only')
    })

    it('counts only the distributions that are on, and draws nothing when none is', async () => {
      const { wrapper, fetcher } = await setup([merged(['parking.a', 'parking.b'])], { '/tiles/layers/filters?keys=parking.a': [active], '/tiles/layer/parking.a/filters': [active] }, {}, { visible: ['parking', 'parking.a'] })
      expect(fetcher.mock.calls[0]![0]).toBe('/tiles/layers/filters?keys=parking.a')
      expect(wrapper.text()).not.toContain('Only')
      await wrapper.setProps({ visible: ['parking'] })
      expect(wrapper.find('section').exists()).toBe(false)
    })

    it('keeps filtering a merged layer while a child switched off reads its new keys, so the map keeps its source', async () => {
      let answer!: (filters: LayerFilterSpec[]) => void
      server({
        '/tiles/layers/filters?keys=parking.a,parking.b': [active],
        '/tiles/layer/parking.a/filters': [active],
        '/tiles/layer/parking.b/filters': [active],
        '/tiles/layers/filters?keys=parking.a': new Promise((resolve) => (answer = resolve)),
      })
      const layer: MapLayerSpec = { ...merged(['parking.a', 'parking.b']), source: { type: 'tiles', url: '/tiles/layers/{z}/{x}/{y}.pbf?keys=parking.a,parking.b', layers: ['points'] } }
      const pendings: string[][] = []
      const visible = ref(['parking', 'parking.a', 'parking.b'])
      const Page = defineComponent({
        components: { MapView, MapLayerFilters },
        setup() {
          const filter = ref<LayerFilter>({ active: ['true'] })
          const applied = ref<Record<string, LayerFilter>>({})
          const pending = ref<string[]>([])
          const shown = computed(() => (pending.value.includes(layer.id) ? [] : [{ ...layer, source: { ...layer.source!, filter: applied.value[layer.id] } } as MapLayerSpec]))
          const onApply = (filters: Record<string, LayerFilter>, waiting: string[]) => {
            applied.value = filters
            pending.value = waiting
            pendings.push(waiting)
          }
          return { layers: [layer], shown, visible, filter, onApply }
        },
        template: '<MapView :layers="shown" v-model:visible="visible"><template #toolbar><MapLayerFilters :layers="layers" :visible="visible" v-model="filter" @apply="onApply" /></template></MapView>',
      })
      mount(Page, { attachTo: document.body })
      await vi.waitFor(() => expect(fakes.maps.length).toBeGreaterThan(0))
      await flushPromises()
      const map = fakes.maps.at(-1) as FakeMap
      map.fire('style.load')
      await flushPromises()
      const source = map.getSource('mapview-tiles-parking')!
      expect((source.spec.tiles as string[])[0]).toContain('filter=active%3Atrue')
      const settled = pendings.length
      visible.value = ['parking', 'parking.a']
      await flushPromises()
      answer([active])
      await flushPromises()
      expect(pendings.slice(settled).every((waiting) => waiting.length === 0)).toBe(true)
      expect(map.getSource('mapview-tiles-parking')).toBe(source)
      expect((source.spec.tiles as string[])[0]).toContain('filter=active%3Atrue')
      fakes.reset()
    })

    it('reads no key one by one past twelve', async () => {
      const keys = Array.from({ length: 13 }, (_, i) => `parking.k${i}`)
      const { fetcher } = await setup([merged(keys)], { [`/tiles/layers/filters?keys=${keys.join(',')}`]: [active] })
      expect(fetcher).toHaveBeenCalledTimes(1)
    })
  })

  it('disables the values that would take the filter past its limit, and says why', async () => {
    const values = Array.from({ length: 101 }, (_, i) => ({ value: `v${String(i).padStart(3, '0')}`, count: 1 }))
    const big: LayerFilterSpec = { name: 'origin', type: 'enum', values, other: 0 }
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [big] }, { origin: values.slice(0, 100).map(({ value }) => value) })
    const last = wrapper.findAll('li').at(-1)!.find('input').element as HTMLInputElement
    expect(last.disabled).toBe(true)
    expect(last.checked).toBe(false)
    expect((wrapper.findAll('li')[0]!.find('input').element as HTMLInputElement).disabled).toBe(false)
    expect(status(wrapper)).toBe('No more values can be chosen.')
  })

  it('takes names and labels from the page', async () => {
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [active] }, {}, { names: { active: 'In service' }, labels: { title: 'Filter', all: 'Alle' } })
    expect(wrapper.get(groups).text()).toContain('In service')
    expect(wrapper.get(groups).text()).toContain('Alle')
    expect(wrapper.get('section').attributes('aria-label')).toBe('Filter')
  })

  it('opens and closes the panel with its button', async () => {
    const { wrapper } = await setup([stations], { '/tiles/layer/stations/filters': [active] }, {}, { open: false })
    const toggle = wrapper.get('button[aria-controls]')
    const panel = wrapper.get(`#${toggle.attributes('aria-controls')}`)
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(panel.isVisible()).toBe(false)
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(panel.isVisible()).toBe(true)
  })
})
