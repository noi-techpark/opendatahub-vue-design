// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DataTable from './DataTable.vue'
import type { DataTableColumn } from './DataTable.vue'

function mockViewport(wide: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({
        matches: wide,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
}

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'expires', label: 'Expires' },
]
const rows = [
  { id: 'a', name: 'Thesis notebook', expires: '12.10.2027' },
  { id: 'b', name: 'Upload script', expires: '14.11.2026' },
]
const props = { columns, rows, rowKey: 'id', caption: 'Tokens' } as const
const slots = {
  actions: '<button data-test="menu">Menu</button>',
  'cell-name': '<template #cell-name="{ row }"><strong>{{ row.name }}</strong></template>',
}

describe('DataTable', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('renders a table with column headers from md up', () => {
    mockViewport(true)
    const wrapper = mount(DataTable, { props, slots: { actions: slots.actions } })
    expect(wrapper.find('table').exists()).toBe(true)
    expect(wrapper.findAll('th[scope="col"]').map((th) => th.text())).toContain('Expires')
    expect(wrapper.find('caption').text()).toBe('Tokens')
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
  })

  it('stacks the rows below md and keeps the row actions', () => {
    mockViewport(false)
    const wrapper = mount(DataTable, { props, slots: { actions: slots.actions } })
    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.findAll('ul > li')).toHaveLength(2)
    expect(wrapper.findAll('[data-test="menu"]')).toHaveLength(2)
    const first = wrapper.findAll('ul > li')[0]!
    expect(first.find('dt').text()).toBe('Expires')
    expect(first.find('dd').text()).toBe('12.10.2027')
  })

  it('renders a cell slot once per row in either layout', () => {
    for (const wide of [true, false]) {
      mockViewport(wide)
      const wrapper = mount(DataTable, {
        props,
        slots: { 'cell-name': `<template #cell-name="{ row }"><strong data-test="cell">{{ row.name }}</strong></template>` },
      })
      expect(wrapper.findAll('[data-test="cell"]')).toHaveLength(2)
    }
  })

  it('shows the empty slot without rows', () => {
    mockViewport(true)
    const wrapper = mount(DataTable, { props: { ...props, rows: [] }, slots: { empty: 'Nothing here' } })
    expect(wrapper.text()).toContain('Nothing here')
  })

  describe('mobile cards', () => {
    const cardColumns: DataTableColumn[] = [
      { key: 'name', label: 'Name', mobile: 'title' },
      { key: 'source', label: 'Source', mobile: 'meta' },
      { key: 'saved', label: 'Saved', mobile: 'meta' },
      { key: 'settings', label: 'Saved settings', mobile: 'field' },
      { key: 'internal', label: 'Internal id', mobile: 'hidden' },
    ]
    const cardRows = [{ id: 'a', name: 'Skidata stations', source: 'Platform', saved: '4 days ago', settings: 'origin = skidata', internal: 'x-17' }]
    const cardProps = { columns: cardColumns, rows: cardRows, rowKey: 'id', caption: 'Saved queries' } as const

    it('puts the title, meta and fields in their places', () => {
      mockViewport(false)
      const card = mount(DataTable, { props: cardProps }).find('li')
      expect(card.find('[role="heading"]').text()).toBe('Skidata stations')
      const meta = card.find('.text-ink-muted.text-body-sm')
      expect(meta.text().replace(/\s+/g, ' ')).toBe('Platform · 4 days ago')
      expect(meta.find('dt').exists()).toBe(false)
      expect(card.findAll('dt').map((dt) => dt.text())).toEqual(['Saved settings'])
      expect(card.find('dd').text()).toBe('origin = skidata')
    })

    it('leaves hidden columns out of the card but keeps them in the table', () => {
      mockViewport(false)
      expect(mount(DataTable, { props: cardProps }).text()).not.toContain('x-17')
      mockViewport(true)
      const table = mount(DataTable, { props: cardProps })
      expect(table.text()).toContain('x-17')
      expect(table.findAll('th[scope="col"]')).toHaveLength(5)
    })

    it('exposes cards as a named list of headings, not a table', () => {
      mockViewport(false)
      const wrapper = mount(DataTable, { props: { ...cardProps, cardHeadingLevel: 4 } })
      expect(wrapper.find('table').exists()).toBe(false)
      expect(wrapper.find('ul').attributes('aria-label')).toBe('Saved queries')
      expect(wrapper.find('[role="heading"]').attributes('aria-level')).toBe('4')
    })

    it('treats primary as the title and defaults the rest to fields', () => {
      mockViewport(false)
      const wrapper = mount(DataTable, {
        props: { ...props, columns: [{ key: 'expires', label: 'Expires' }, { key: 'name', label: 'Name', primary: true }] },
      })
      expect(wrapper.find('[role="heading"]').text()).toBe('Thesis notebook')
      expect(wrapper.find('dt').text()).toBe('Expires')
    })

    it('tells the cell slot where it is rendered and omits empty meta values', () => {
      mockViewport(false)
      const wrapper = mount(DataTable, {
        props: { ...cardProps, rows: [{ ...cardRows[0]!, saved: '' }] },
        slots: {
          'cell-source': '<template #cell-source="{ value, placement }">{{ value }}-{{ placement }}</template>',
          actions: '<template #actions="{ placement }"><b data-test="a">{{ placement }}</b></template>',
        },
      })
      expect(wrapper.find('li').text()).toContain('Platform-meta')
      expect(wrapper.find('li').text()).not.toContain('·')
      expect(wrapper.find('[data-test="a"]').text()).toBe('card')
    })
  })

  describe('scrolling frame', () => {
    function stubWidths(widths: { scroll: number; client: number }) {
      vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => widths.scroll)
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => widths.client)
    }

    afterEach(() => vi.restoreAllMocks())

    it('is a plain frame while the table fits', async () => {
      mockViewport(true)
      stubWidths({ scroll: 600, client: 600 })
      const wrapper = mount(DataTable, { props })
      await wrapper.vm.$nextTick()
      expect(wrapper.get('div').attributes('tabindex')).toBeUndefined()
      expect(wrapper.get('div').attributes('role')).toBeUndefined()
    })

    it('becomes a focusable, named region once the table overflows', async () => {
      mockViewport(true)
      stubWidths({ scroll: 720, client: 400 })
      const wrapper = mount(DataTable, { props })
      await wrapper.vm.$nextTick()
      const frame = wrapper.get('div')
      expect(frame.attributes('tabindex')).toBe('0')
      expect(frame.attributes('role')).toBe('region')
      expect(frame.attributes('aria-label')).toBe('Tokens')
      expect(frame.classes().join(' ')).toContain('focus-visible:outline')
    })

    it('follows the container as it is resized', async () => {
      mockViewport(true)
      const widths = { scroll: 600, client: 600 }
      stubWidths(widths)
      let notify = () => {}
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: () => void) {
            notify = callback
          }
          observe() {}
          disconnect() {}
        },
      )
      const wrapper = mount(DataTable, { props })
      expect(wrapper.get('div').attributes('tabindex')).toBeUndefined()
      widths.client = 320
      notify()
      await wrapper.vm.$nextTick()
      expect(wrapper.get('div').attributes('tabindex')).toBe('0')
    })
  })

  it('lets an unbreakable value wrap anywhere inside its cell, so it cannot push the row out of the table', () => {
    mockViewport(true)
    const wrapper = mount(DataTable, { props: { ...props, rows: [{ id: 'a', name: '0'.repeat(400), expires: 'x' }] } })
    expect(wrapper.get('table').classes()).toContain('[overflow-wrap:anywhere]')
    expect(wrapper.get('table').classes()).toContain('table-fixed')
  })

  it('never scrolls vertically', () => {
    mockViewport(true)
    const classes = mount(DataTable, { props }).classes()
    expect(classes).toContain('overflow-x-auto')
    expect(classes).toContain('overflow-y-hidden')
  })

  describe('linkedRows', () => {
    const linked = {
      ...props,
      linkedRows: true,
      rowTone: (row: Record<string, unknown>) => (row.id === 'b' ? ('warning' as const) : undefined),
    }
    const slotsWithLink = {
      'cell-name': '<template #cell-name="{ row }"><a data-row-link :href="`#${row.id}`" @click.prevent>{{ row.name }}</a></template>',
      'cell-expires': '<template #cell-expires="{ row }"><button type="button" data-test="nested">{{ row.expires }}</button></template>',
    }

    function mountLinked(wide: boolean) {
      mockViewport(wide)
      const opened: string[] = []
      const wrapper = mount(DataTable, {
        props: linked,
        slots: slotsWithLink,
        attachTo: document.body,
      })
      wrapper.element.querySelectorAll('[data-row-link]').forEach((link: Element) => link.addEventListener('click', () => opened.push(link.getAttribute('href')!)))
      return { wrapper, opened }
    }

    afterEach(() => {
      vi.restoreAllMocks()
      document.body.innerHTML = ''
    })

    it('passes a click on the row to its link, in the table and in a card', async () => {
      for (const wide of [true, false]) {
        const { wrapper, opened } = mountLinked(wide)
        const row = wrapper.findAll(wide ? 'tbody tr' : 'ul > li')[0]!
        await row.trigger('click')
        expect(opened).toEqual(['#a'])
        wrapper.unmount()
      }
    })

    it('keeps one real link per row and leaves text selection and nested controls alone', async () => {
      const { wrapper, opened } = mountLinked(true)
      const row = wrapper.findAll('tbody tr')[0]!
      expect(row.findAll('a')).toHaveLength(1)
      await row.get('[data-test="nested"]').trigger('click')
      expect(opened).toEqual([])
      vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'Thesis' } as Selection)
      await row.trigger('click')
      expect(opened).toEqual([])
      wrapper.unmount()
    })

    it('does not take over a click with a modifier key', async () => {
      const { wrapper, opened } = mountLinked(true)
      await wrapper.findAll('tbody tr')[0]!.trigger('click', { ctrlKey: true })
      expect(opened).toEqual([])
      wrapper.unmount()
    })

    it('tints a row by its tone and shades the others on hover', () => {
      mockViewport(true)
      const wrapper = mount(DataTable, { props: linked })
      const [first, second] = wrapper.findAll('tbody tr')
      expect(first!.classes()).toContain('hover:bg-surface-sunken')
      expect(second!.classes()).toContain('bg-warning-soft/20')
    })
  })

  it('leaves rows plain without linkedRows or a tone', () => {
    mockViewport(true)
    const wrapper = mount(DataTable, { props })
    const row = wrapper.get('tbody tr')
    expect(row.classes()).not.toContain('cursor-pointer')
    wrapper.unmount()
  })
})
