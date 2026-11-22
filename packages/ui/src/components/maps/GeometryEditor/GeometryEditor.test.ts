// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fakes } from '../../../utils/maps/maplibre.fake'
import { drawn } from '../../../utils/maps/terradraw.fake'
import GeometryEditor from './GeometryEditor.vue'

vi.mock('maplibre-gl', async () => await import('../../../utils/maps/maplibre.fake'))
vi.mock('terra-draw', async () => await import('../../../utils/maps/terradraw.fake'))
vi.mock('terra-draw-maplibre-gl-adapter', async () => await import('../../../utils/maps/terradraw.fake'))

const square = { type: 'Polygon', coordinates: [[[11, 46], [12, 46], [12, 47], [11, 47], [11, 46]]] }

async function mountEditor(props: Record<string, unknown> = {}) {
  const wrapper = mount(GeometryEditor, { props, attachTo: document.body })
  await vi.waitFor(() => expect(fakes.maps).toHaveLength(1))
  fakes.maps[0]!.fire('style.load')
  await vi.waitFor(() => expect(drawn.instances).toHaveLength(1))
  await flushPromises()
  return { wrapper, draw: drawn.instances[0]!, map: fakes.maps[0]! }
}

const buttonNamed = (wrapper: ReturnType<typeof mount>, name: string) => wrapper.findAll('button').find((b) => b.text() === name)!

describe('GeometryEditor', () => {
  beforeEach(() => {
    fakes.reset()
    drawn.reset()
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('shows the shape of the WKT it is given, selected for editing, and fits to it', async () => {
    const { draw, map } = await mountEditor({ modelValue: 'POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))' })
    expect(draw.features).toHaveLength(1)
    expect(draw.features[0]!.geometry).toEqual(square)
    expect(draw.mode).toBe('select')
    expect(draw.selected).toBe(draw.features[0]!.id)
    expect(map.calls.find(([name]) => name === 'fitBounds')![1]).toEqual([[11, 46], [12, 47]])
  })

  it('writes WKT to the model when a shape is drawn and replaces the earlier shape', async () => {
    const { wrapper, draw } = await mountEditor({ modelValue: 'POLYGON ((10 45, 11 45, 11 46, 10 45))' })
    await buttonNamed(wrapper, 'Draw polygon').trigger('click')
    expect(draw.mode).toBe('polygon')
    expect(buttonNamed(wrapper, 'Cancel drawing').attributes('aria-pressed')).toBe('true')
    draw.finishDrawing(square)
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual(['POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))'])
    expect(draw.features).toHaveLength(1)
    expect(buttonNamed(wrapper, 'Draw polygon').attributes('aria-pressed')).toBe('false')
  })

  it('draws the kind it is told to', async () => {
    const { wrapper, draw } = await mountEditor({ geometryType: 'Point' })
    await buttonNamed(wrapper, 'Draw point').trigger('click')
    expect(draw.mode).toBe('point')
    draw.finishDrawing({ type: 'Point', coordinates: [11.35, 46.49] })
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual(['POINT (11.35 46.49)'])
  })

  it('writes the edited shape back', async () => {
    const { wrapper, draw } = await mountEditor({ modelValue: 'POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))' })
    draw.finishEdit({ type: 'Polygon', coordinates: [[[11, 46], [13, 46], [13, 47], [11, 47], [11, 46]]] })
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual(['POLYGON ((11 46, 13 46, 13 47, 11 47, 11 46))'])
  })

  it('clears the shape and the text', async () => {
    const { wrapper, draw } = await mountEditor({ modelValue: 'POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))' })
    await buttonNamed(wrapper, 'Clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([''])
    expect(draw.features).toHaveLength(0)
  })

  it('flags invalid WKT on the field without touching the shape, and says why', async () => {
    const { wrapper, draw } = await mountEditor({ modelValue: 'POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))' })
    const field = wrapper.find('textarea')
    await field.setValue('POLYGON ((11 46, 12 46')
    expect(field.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('[role=alert]').text()).toContain('not valid WKT')
    expect(wrapper.emitted('validate')![0]).toEqual(['syntax'])
    expect(draw.features).toHaveLength(1)
  })

  it('redraws when valid WKT is typed and reports it valid again', async () => {
    const { wrapper, draw } = await mountEditor({ modelValue: 'POLYGON ((11 46, 12 46' })
    expect(wrapper.find('textarea').attributes('aria-invalid')).toBe('true')
    await wrapper.find('textarea').setValue('POLYGON ((11 46, 12 46, 12 47, 11 46))')
    await flushPromises()
    expect(wrapper.find('textarea').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.emitted('validate')!.at(-1)).toEqual([undefined])
    expect(draw.features).toHaveLength(1)
  })

  it('rejects valid WKT of another kind than the editor takes', async () => {
    const { wrapper } = await mountEditor({ modelValue: 'POINT (11 46)' })
    expect(wrapper.find('[role=alert]').text()).toBe('This editor takes a Polygon.')
  })

  it('treats empty text as no shape, not as an error', async () => {
    const { wrapper } = await mountEditor()
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
  })

  it('offers no tools and no editing when read-only', async () => {
    const { wrapper, draw } = await mountEditor({ readonly: true, modelValue: 'POLYGON ((11 46, 12 46, 12 47, 11 47, 11 46))' })
    expect(wrapper.findAll('button').map((b) => b.text())).not.toContain('Draw polygon')
    expect(draw.mode).toBe('static')
    expect(wrapper.find('textarea').attributes('readonly')).toBeDefined()
  })

  it('uses translated labels and error messages', async () => {
    const { wrapper } = await mountEditor({ modelValue: 'nonsense', labels: { drawPolygon: 'Polygon zeichnen', errorSyntax: 'Kein gültiges WKT.' } })
    expect(buttonNamed(wrapper, 'Polygon zeichnen').exists()).toBe(true)
    expect(wrapper.find('[role=alert]').text()).toBe('Kein gültiges WKT.')
  })

  it('stops drawing and removes the map on unmount', async () => {
    const { wrapper, draw, map } = await mountEditor()
    wrapper.unmount()
    expect(draw.stopped).toBe(true)
    expect(map.removed).toBe(true)
  })
})
