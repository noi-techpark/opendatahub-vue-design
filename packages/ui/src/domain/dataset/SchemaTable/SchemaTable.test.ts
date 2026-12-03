// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CopyButton from '../../../components/actions/CopyButton/CopyButton.vue'
import SchemaTable from './SchemaTable.vue'
import type { SchemaField } from './SchemaTable.vue'

const fields: SchemaField[] = [
  { id: 'scode', name: 'scode', description: 'Unique station code', type: 'string', nullPercent: 0, distinct: 184 },
  { id: 'scoordinate', name: 'scoordinate', description: 'Position of the station', type: 'object', group: 'object', nullPercent: 0 },
  { id: 'scoordinate.x', name: 'x', type: 'number', subtype: 'float64', parent: 'scoordinate', nullPercent: 2.04, distinct: 1 },
  { id: 'scoordinate.x.unit', name: 'unit', type: 'string', parent: 'scoordinate.x', nullPercent: 0 },
  { id: 'free', name: 'free', description: 'Free places', type: 'number', nullPercent: 0, deprecated: true },
  { id: 'unused', name: 'unused', description: 'Never set', type: 'string', nullPercent: 100, distinct: 0 },
  { id: 'unknown', name: 'unknown', type: 'string' },
]

const values = Array.from({ length: 8 }, (_, i) => ({ value: `v${i}`, count: 800 - i * 100 }))

const rowOf = (wrapper: VueWrapper, id: string) => wrapper.get(`[data-field="${id}"]`)
const infoOf = (wrapper: VueWrapper, id: string) => rowOf(wrapper, id).get('button')
const detailRows = (wrapper: VueWrapper) => wrapper.findAll('[id$="-details"]')
const rows = (wrapper: VueWrapper) => wrapper.findAll('[data-field]')

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('SchemaTable', () => {
  describe('rows', () => {
    it('draws every field, with no fold and no cap, in the order given', () => {
      const many = Array.from({ length: 300 }, (_, i) => ({ id: `f${i}`, name: `f${i}`, type: 'string' }))
      const wrapper = mount(SchemaTable, { props: { fields: many } })
      expect(rows(wrapper)).toHaveLength(300)
      expect(rows(wrapper)[299]!.attributes('data-field')).toBe('f299')
      expect(wrapper.find('[aria-expanded="true"]').exists()).toBe(false)
    })

    it('is a table named by the caption, with the five columns under their headings', () => {
      const wrapper = mount(SchemaTable, { props: { fields, caption: 'Felder' } })
      expect(wrapper.get('[role="table"]').attributes('aria-label')).toBe('Felder')
      expect(wrapper.findAll('[role="columnheader"]').map((h) => h.text())).toEqual(['Field', 'Type', 'Filled', 'Description', 'Details'])
      expect(rowOf(wrapper, 'scode').findAll('[role="cell"]')).toHaveLength(5)
    })

    it('shows the name, type and description of a field and writes the share filled once', () => {
      const row = rowOf(mount(SchemaTable, { props: { fields } }), 'scode')
      expect(row.text()).toContain('scode')
      expect(row.text()).toContain('string')
      expect(row.text()).toContain('Unique station code')
      expect(row.text().match(/100%/g)).toHaveLength(1)
      expect(row.find('[aria-hidden="true"] > span').attributes('style')).toContain('width: 100%')
    })

    it('writes the share filled with the locale', () => {
      const wrapper = mount(SchemaTable, { props: { fields: [{ id: 'a', name: 'a', type: 'string', nullPercent: 0.3 }], locale: 'de' } })
      expect(wrapper.text().replace(/\s/g, ' ')).toContain('99,7 %')
    })

    it('reads a share too small to round as "<0.1%", and only a share of 100% as no data', () => {
      const tiny = { id: 't', name: 't', type: 'string', nullPercent: 99.96 }
      const wrapper = mount(SchemaTable, { props: { fields: [tiny, { ...tiny, id: 'u', name: 'u', nullPercent: 99.99 }] } })
      expect(rowOf(wrapper, 't').text()).toContain('<0.1%')
      expect(rowOf(wrapper, 't').text()).not.toContain('no data')
      expect(rowOf(wrapper, 'u').text()).toContain('<0.1%')
      expect(rowOf(wrapper, 't').find('[aria-hidden="true"] > span').exists()).toBe(true)
    })

    it('rounds the share filled to one decimal and leaves the cell empty without a share', () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      expect(rowOf(wrapper, 'scoordinate.x').text()).toContain('98%')
      const odd = mount(SchemaTable, { props: { fields: [{ id: 'a', name: 'a', type: 'string', nullPercent: 0.3 }] } })
      expect(odd.text()).toContain('99.7%')
      const cells = rowOf(wrapper, 'unknown').findAll('[role="cell"]')
      expect(cells[2]!.text()).toBe('')
      expect(cells[2]!.find('[aria-hidden]').exists()).toBe(false)
    })

    it('indents a field by its depth in the tree, with a guide line, and writes a group bold', () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      const guide = (id: string) => rowOf(wrapper, id).find('span.flex-none.self-stretch')
      expect(guide('scode').exists()).toBe(false)
      expect(guide('scoordinate.x').attributes('style')).toContain('width: 16px')
      expect(guide('scoordinate.x.unit').attributes('style')).toContain('width: 32px')
      const nameCell = (id: string) => rowOf(wrapper, id).get('[role="cell"]')
      expect(nameCell('scoordinate').get('.font-bold').text()).toBe('scoordinate')
      expect(nameCell('scode').find('.font-bold').exists()).toBe(false)
    })

    it('lets an unbreakable name wrap anywhere inside its cell', () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      expect(wrapper.get('[role="table"]').classes()).toContain('[overflow-wrap:anywhere]')
    })

    it('stops indenting below a depth, so a deeply nested name keeps its room', () => {
      const chain = Array.from({ length: 10 }, (_, i) => ({ id: `n${i}`, name: `n${i}`, type: 'object', parent: i ? `n${i - 1}` : undefined }))
      const wrapper = mount(SchemaTable, { props: { fields: chain } })
      const width = (id: string) => rowOf(wrapper, id).find('span.flex-none.self-stretch').attributes('style')
      expect(width('n6')).toContain('width: 96px')
      expect(width('n9')).toContain('width: 96px')
    })
    it('draws the field-help slot in the Field heading', () => {
      const wrapper = mount(SchemaTable, { props: { fields }, slots: { 'field-help': '<button>?</button>' } })
      const heading = wrapper.findAll('[role="columnheader"]')[0]!
      expect(heading.text()).toContain('Field')
      expect(heading.find('button').exists()).toBe(true)
    })

    it('names the last column for screen readers', () => {
      const headers = mount(SchemaTable, { props: { fields } }).findAll('[role="columnheader"]')
      expect(headers[4]!.text()).toBe('Details')
    })

    it('takes its words from labels, and keeps the English default of the ones left out', () => {
      const wrapper = mount(SchemaTable, { props: { fields, labels: { field: 'Feld', detailsFor: 'Details zu {path}' } } })
      expect(wrapper.findAll('[role="columnheader"]')[0]!.text()).toBe('Feld')
      expect(wrapper.findAll('[role="columnheader"]')[1]!.text()).toBe('Type')
      expect(infoOf(wrapper, 'scode').attributes('aria-label')).toBe('Details zu scode')
    })
  })

  describe('a field without data and a deprecated field', () => {
    it('stays in place with "no data" instead of the bar', () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      const row = rowOf(wrapper, 'unused')
      expect(rows(wrapper).map((r) => r.attributes('data-field'))).toContain('unused')
      expect(row.text()).toContain('no data')
      expect(row.text()).not.toContain('%')
      expect(row.find('[aria-hidden="true"] > span').exists()).toBe(false)
    })

    it('strikes a deprecated name through and labels it, in the words given', () => {
      const wrapper = mount(SchemaTable, { props: { fields, labels: { deprecated: 'Veraltet' } } })
      const row = rowOf(wrapper, 'free')
      expect(row.get('s').text()).toBe('free')
      expect(row.text()).toContain('Veraltet')
      expect(rowOf(wrapper, 'scode').find('s').exists()).toBe(false)
      expect(rowOf(wrapper, 'scode').text()).not.toContain('Deprecated')
    })
  })

  describe('the details button', () => {
    it('is named by the path and says that the details are closed', () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      const button = infoOf(wrapper, 'scoordinate.x')
      expect(button.attributes('type')).toBe('button')
      expect(button.attributes('aria-label')).toBe('Details for scoordinate.x')
      expect(button.attributes('aria-expanded')).toBe('false')
      expect(button.attributes('aria-controls')).toBeUndefined()
      expect(button.attributes('data-tip')).toBe('Details')
    })

    it('opens the details it controls and draws as pressed, with the tooltip that hides them', async () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      const button = infoOf(wrapper, 'scode')
      await button.trigger('click')
      expect(button.attributes('aria-expanded')).toBe('true')
      expect(button.attributes('data-tip')).toBe('Hide details')
      const id = button.attributes('aria-controls')!
      expect(id).toMatch(/^[\w:-]+$/)
      const details = wrapper.get(`#${id}`)
      expect(details.text()).toContain('scode')
      expect(details.get('[role="cell"]').attributes('aria-colspan')).toBe('5')
      await button.trigger('click')
      expect(button.attributes('aria-expanded')).toBe('false')
      expect(button.attributes('aria-controls')).toBeUndefined()
      expect(detailRows(wrapper)).toHaveLength(0)
    })

    it('opens one field at a time', async () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      await infoOf(wrapper, 'scode').trigger('click')
      await infoOf(wrapper, 'free').trigger('click')
      expect(infoOf(wrapper, 'scode').attributes('aria-expanded')).toBe('false')
      expect(infoOf(wrapper, 'free').attributes('aria-expanded')).toBe('true')
      expect(detailRows(wrapper)).toHaveLength(1)
    })

    it('draws the details directly under their row', async () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      await infoOf(wrapper, 'scoordinate').trigger('click')
      const next = rowOf(wrapper, 'scoordinate').element.nextElementSibling!
      expect(next.id).toBe(infoOf(wrapper, 'scoordinate').attributes('aria-controls'))
    })
  })

  describe('keyboard and pointer', () => {
    it('keeps rows out of the tab order and leaves only the buttons to tab to', () => {
      const wrapper = mount(SchemaTable, { props: { fields }, attachTo: document.body })
      expect(wrapper.find('[tabindex]').exists()).toBe(false)
      const focusable = wrapper.findAll('button, a, input, select, textarea')
      expect(focusable).toHaveLength(fields.length)
      expect(focusable.every((el) => el.element.closest('[data-field]') !== null)).toBe(true)
      const first = infoOf(wrapper, 'scode').element as HTMLButtonElement
      first.focus()
      expect(document.activeElement).toBe(first)
      wrapper.unmount()
    })

    it('opens on a click of the row', async () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      await rowOf(wrapper, 'scode').find('[role="cell"]').trigger('click')
      expect(infoOf(wrapper, 'scode').attributes('aria-expanded')).toBe('true')
      await rowOf(wrapper, 'scode').find('[role="cell"]').trigger('click')
      expect(infoOf(wrapper, 'scode').attributes('aria-expanded')).toBe('false')
    })

    it('does not open twice when the button itself is clicked', async () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      await infoOf(wrapper, 'scode').trigger('click')
      expect(wrapper.emitted('update:open')).toEqual([['scode']])
    })

    it('leaves the row alone when a button inside it is clicked', async () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      const cell = rowOf(wrapper, 'scode').find('[role="cell"]').element
      const inner = document.createElement('button')
      cell.appendChild(inner)
      inner.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('update:open')).toBeUndefined()
    })

    it('leaves the details closed while text is selected', async () => {
      const wrapper = mount(SchemaTable, { props: { fields } })
      vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => 'Unique' } as Selection)
      await rowOf(wrapper, 'scode').find('[role="cell"]').trigger('click')
      expect(wrapper.emitted('update:open')).toBeUndefined()
      vi.spyOn(window, 'getSelection').mockReturnValue({ toString: () => '' } as Selection)
      await rowOf(wrapper, 'scode').find('[role="cell"]').trigger('click')
      expect(wrapper.emitted('update:open')).toEqual([['scode']])
    })

    it('does not open from a click inside the details', async () => {
      const wrapper = mount(SchemaTable, { props: { fields, open: 'scode' } })
      await wrapper.get('[role="row"] code').trigger('click')
      expect(wrapper.emitted('update:open')).toBeUndefined()
    })
  })

  describe('open, as the page controls it', () => {
    it('opens the field it is given and follows it as it changes', async () => {
      const wrapper = mount(SchemaTable, { props: { fields, open: 'scoordinate.x' } })
      expect(infoOf(wrapper, 'scoordinate.x').attributes('aria-expanded')).toBe('true')
      await wrapper.setProps({ open: 'free' })
      expect(infoOf(wrapper, 'scoordinate.x').attributes('aria-expanded')).toBe('false')
      expect(infoOf(wrapper, 'free').attributes('aria-expanded')).toBe('true')
      await wrapper.setProps({ open: undefined })
      expect(wrapper.find('[aria-expanded="true"]').exists()).toBe(false)
    })

    it('reports what the reader opens and closes', async () => {
      const wrapper = mount(SchemaTable, { props: { fields, open: 'scode', 'onUpdate:open': (value: string | undefined) => wrapper.setProps({ open: value }) } })
      await infoOf(wrapper, 'free').trigger('click')
      await infoOf(wrapper, 'free').trigger('click')
      expect(wrapper.emitted('update:open')).toEqual([['free'], [undefined]])
    })

    it('shows no details for a field that is not among the rows', () => {
      const wrapper = mount(SchemaTable, { props: { fields, open: 'gone' } })
      expect(detailRows(wrapper)).toHaveLength(0)
    })
  })

  describe('details', () => {
    const rich: SchemaField[] = [
      { id: 'a.b', name: 'b', type: 'string', subtype: 'text', distinct: 12345, nullPercent: 0, topValues: values, topValuesTotal: 20 },
      { id: 'one', name: 'one', type: 'string', distinct: 1, nullPercent: 0 },
      { id: 'text', name: 'text', type: 'string', distinct: '1.2M', nullPercent: 0 },
      { id: 'bare', name: 'bare', type: 'string' },
    ]
    const detailsOf = (wrapper: VueWrapper, _id: string) => wrapper.get('[id$="-details"]')

    it('shows the full path with a Copy path button that copies it', () => {
      const wrapper = mount(SchemaTable, { props: { fields: rich, open: 'a.b' } })
      const details = detailsOf(wrapper, 'a.b')
      expect(details.get('code').text()).toBe('a.b')
      const copy = details.findAllComponents(CopyButton)
      expect(copy).toHaveLength(1)
      expect(copy[0]!.props('value')).toBe('a.b')
      expect(copy[0]!.text()).toBe('Copy path')
    })

    it('adds Copy link when the page builds links, from the id of the field', () => {
      const linkFor = vi.fn((id: string) => `https://example.org/schema?field=${encodeURIComponent(id)}`)
      const wrapper = mount(SchemaTable, { props: { fields: rich, open: 'a.b', linkFor, labels: { copyLink: 'Link kopieren' } } })
      const copy = detailsOf(wrapper, 'a.b').findAllComponents(CopyButton)
      expect(copy.map((c: { text: () => string }) => c.text())).toEqual(['Copy path', 'Link kopieren'])
      expect(copy[1]!.props('value')).toBe('https://example.org/schema?field=a.b')
      expect(linkFor).toHaveBeenCalledWith('a.b')
    })

    it('writes the distinct count with the locale and the plural form, and the storage type', () => {
      const wrapper = mount(SchemaTable, { props: { fields: rich, open: 'a.b', locale: 'de' } })
      expect(detailsOf(wrapper, 'a.b').text()).toContain('12.345 distinct values')
      expect(detailsOf(wrapper, 'a.b').text()).toContain('text')
      const one = mount(SchemaTable, { props: { fields: rich, open: 'one' } })
      expect(detailsOf(one, 'one').text()).toContain('1 distinct value')
      expect(detailsOf(one, 'one').text()).not.toContain('1 distinct values')
      const text = mount(SchemaTable, { props: { fields: rich, open: 'text' } })
      expect(detailsOf(text, 'text').text()).toContain('1.2M distinct values')
      const bare = mount(SchemaTable, { props: { fields: rich, open: 'bare' } })
      expect(detailsOf(bare, 'bare').text()).not.toContain('distinct')
    })

    it('lists the five most frequent values with bars scaled to the first, and says how many were kept', () => {
      const wrapper = mount(SchemaTable, { props: { fields: rich, open: 'a.b', locale: 'en' } })
      const details = detailsOf(wrapper, 'a.b')
      expect(details.text()).toContain('Most frequent values')
      expect(details.text()).toContain('first 8 of 20 kept')
      const items = details.findAll('li')
      expect(items.map((li) => li.text())).toEqual(['v0800', 'v1700', 'v2600', 'v3500', 'v4400'])
      expect(items[0]!.get('[aria-hidden="true"]').attributes('style')).toContain('width: 100%')
      expect(items[4]!.get('[aria-hidden="true"]').attributes('style')).toContain('width: 50%')
    })

    it('shows every kept value on request and goes back', async () => {
      const wrapper = mount(SchemaTable, { props: { fields: rich, open: 'a.b' } })
      const button = detailsOf(wrapper, 'a.b').get('button[aria-expanded]')
      expect(button.text()).toBe('Show all 8 values')
      expect(button.attributes('aria-expanded')).toBe('false')
      await button.trigger('click')
      expect(detailsOf(wrapper, 'a.b').findAll('li')).toHaveLength(8)
      expect(button.text()).toBe('Show fewer values')
      expect(button.attributes('aria-expanded')).toBe('true')
      await button.trigger('click')
      expect(detailsOf(wrapper, 'a.b').findAll('li')).toHaveLength(5)
    })

    it('has no values section, and no button, when there are no values or five at most', () => {
      const none = mount(SchemaTable, { props: { fields: rich, open: 'one' } })
      expect(detailsOf(none, 'one').find('li').exists()).toBe(false)
      expect(detailsOf(none, 'one').text()).not.toContain('Most frequent')
      const five = mount(SchemaTable, { props: { fields: [{ id: 'f', name: 'f', type: 'string', topValues: values.slice(0, 5) }], open: 'f' } })
      expect(five.findAll('li')).toHaveLength(5)
      expect(five.get('[id$="-details"]').find('button[aria-expanded]').exists()).toBe(false)
      expect(five.text()).not.toContain('kept')
    })

    it('starts the values folded again when the details are reopened', async () => {
      const wrapper = mount(SchemaTable, { props: { fields: rich } })
      await infoOf(wrapper, 'a.b').trigger('click')
      await detailsOf(wrapper, 'a.b').get('button[aria-expanded]').trigger('click')
      await infoOf(wrapper, 'a.b').trigger('click')
      await infoOf(wrapper, 'a.b').trigger('click')
      expect(detailsOf(wrapper, 'a.b').findAll('li')).toHaveLength(5)
    })
  })

  describe('highlight', () => {
    it('marks the match in names and descriptions, whatever the case', () => {
      const wrapper = mount(SchemaTable, { props: { fields, highlight: 'CODE' } })
      const marks = rowOf(wrapper, 'scode').findAll('mark')
      expect(marks.map((m) => m.text())).toEqual(['code', 'code'])
      expect(rowOf(wrapper, 'free').find('mark').exists()).toBe(false)
    })

    it('marks right where lowercasing would change the length of the text', () => {
      const wrapper = mount(SchemaTable, { props: { fields: [{ id: 'a', name: 'İstanbul', type: 'string' }], highlight: 'stanbul' } })
      expect(wrapper.get('mark').text()).toBe('stanbul')
      expect(wrapper.get('[data-field]').text()).toContain('İstanbul')
    })

    it('takes the text literally, not as a pattern', () => {
      const wrapper = mount(SchemaTable, { props: { fields: [{ id: 'a', name: 'a(b)[*]', type: 'string' }], highlight: '(b)[*' } })
      expect(wrapper.get('mark').text()).toBe('(b)[*')
    })

    it('marks every occurrence and nothing for an empty or blank text', () => {
      const wrapper = mount(SchemaTable, { props: { fields: [{ id: 'a', name: 'abcab', type: 'string' }], highlight: 'ab' } })
      expect(wrapper.findAll('mark').map((m) => m.text())).toEqual(['ab', 'ab'])
      expect(wrapper.get('[data-field]').text()).toContain('abcab')
      expect(mount(SchemaTable, { props: { fields, highlight: '' } }).find('mark').exists()).toBe(false)
      expect(mount(SchemaTable, { props: { fields, highlight: '  ' } }).find('mark').exists()).toBe(false)
    })
  })

  describe('scrollTo', () => {
    const scroll = () => vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})

    it('brings the row of the field to the middle of the view once the table is drawn', async () => {
      const spy = scroll()
      const wrapper = mount(SchemaTable, { props: { fields, scrollTo: 'free' } })
      await wrapper.vm.$nextTick()
      await wrapper.vm.$nextTick()
      expect(spy).toHaveBeenCalledTimes(1)
      expect(spy.mock.instances[0]).toBe(rowOf(wrapper, 'free').element)
      expect(spy).toHaveBeenCalledWith({ block: 'center' })
    })

    it('scrolls again when the field changes, not when the rows do', async () => {
      const spy = scroll()
      const wrapper = mount(SchemaTable, { props: { fields, scrollTo: 'free' } })
      await wrapper.vm.$nextTick()
      await wrapper.setProps({ fields: [...fields] })
      await wrapper.vm.$nextTick()
      expect(spy).toHaveBeenCalledTimes(1)
      await wrapper.setProps({ scrollTo: 'scode' })
      await wrapper.vm.$nextTick()
      expect(spy).toHaveBeenCalledTimes(2)
      expect(spy.mock.instances[1]).toBe(rowOf(wrapper, 'scode').element)
    })

    it('waits for a field that is not among the rows yet', async () => {
      const spy = scroll()
      const wrapper = mount(SchemaTable, { props: { fields: fields.slice(0, 2), scrollTo: 'free' } })
      await wrapper.vm.$nextTick()
      expect(spy).not.toHaveBeenCalled()
      await wrapper.setProps({ fields })
      await wrapper.vm.$nextTick()
      expect(spy).toHaveBeenCalledTimes(1)
    })

    it('does nothing without a field', async () => {
      const spy = scroll()
      const wrapper = mount(SchemaTable, { props: { fields } })
      await wrapper.vm.$nextTick()
      expect(spy).not.toHaveBeenCalled()
    })
  })

  describe('layout follows the width of its container', () => {
    async function mountAt(width: number, props: Record<string, unknown> = {}) {
      let notify: (entries: unknown[]) => void = () => {}
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: (entries: unknown[]) => void) {
            notify = callback
          }
          observe() {}
          disconnect() {}
        },
      )
      const wrapper = mount(SchemaTable, { props: { fields, ...props } })
      await wrapper.vm.$nextTick()
      const resize = async (next: number) => {
        notify([{ contentRect: { width: next, height: 0 } }])
        await wrapper.vm.$nextTick()
      }
      return { wrapper, resize: () => resize(width), resizeTo: resize }
    }

    const headerOf = (wrapper: VueWrapper) => wrapper.get('[role="columnheader"]').element.parentElement!

    it('draws the column headings on a wide container', async () => {
      const { wrapper, resizeTo } = await mountAt(1300)
      await resizeTo(1300)
      expect(wrapper.get('[role="table"]').attributes('data-layout')).toBe('wide')
      expect(headerOf(wrapper).classList.contains('sr-only')).toBe(false)
      expect(rowOf(wrapper, 'scode').findAll('[role="cell"]')).toHaveLength(5)
    })

    it('takes two lines per row below 760px of container width, whatever the viewport', async () => {
      const { wrapper, resizeTo } = await mountAt(1300)
      await resizeTo(759)
      expect(wrapper.get('[role="table"]').attributes('data-layout')).toBe('compact')
      await resizeTo(760)
      expect(wrapper.get('[role="table"]').attributes('data-layout')).toBe('wide')
      await resizeTo(390)
      const row = rowOf(wrapper, 'scoordinate.x.unit')
      expect(row.attributes('style')).toContain('padding-left: 28px')
      expect(row.find('span.flex-none.self-stretch').exists()).toBe(false)
      expect(headerOf(wrapper).classList.contains('sr-only')).toBe(true)
      expect(rowOf(wrapper, 'scode').findAll('[role="cell"]')[3]!.text()).toBe('Unique station code')
    })

    it('keeps five cells in a compact row, the description cell empty when there is no description', async () => {
      const { wrapper, resize } = await mountAt(390)
      await resize()
      const cells = rowOf(wrapper, 'unknown').findAll('[role="cell"]')
      expect(cells).toHaveLength(5)
      expect(cells[3]!.text()).toBe('')
    })

    it('keeps the field-help button visible and reachable in a compact layout', async () => {
      let notify: (entries: unknown[]) => void = () => {}
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: (entries: unknown[]) => void) {
            notify = callback
          }
          observe() {}
          disconnect() {}
        },
      )
      const wrapper = mount(SchemaTable, { props: { fields }, slots: { 'field-help': '<button>?</button>' } })
      await wrapper.vm.$nextTick()
      notify([{ contentRect: { width: 390, height: 0 } }])
      await wrapper.vm.$nextTick()
      expect(wrapper.get('[role="table"]').attributes('data-layout')).toBe('compact')
      const help = wrapper.get('[role="columnheader"] button')
      expect(help.element.closest('.sr-only')).toBeNull()
      expect(wrapper.findAll('[role="columnheader"]').filter((h) => !h.classes().includes('sr-only') && !h.element.closest('.sr-only'))).toHaveLength(1)
    })

    it('indents the details under the name in both layouts and goes back to wide', async () => {
      const { wrapper, resizeTo } = await mountAt(1300, { open: 'scoordinate.x' })
      await resizeTo(1300)
      expect(wrapper.get('[role="row"] code').element.closest('[role="cell"]')!.getAttribute('style')).toContain('padding-left: 42px')
      await resizeTo(390)
      expect(wrapper.get('[role="row"] code').element.closest('[role="cell"]')!.getAttribute('style')).toContain('padding-left: 20px')
      await resizeTo(1300)
      expect(wrapper.get('[role="table"]').attributes('data-layout')).toBe('wide')
    })
  })
})
