// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DatasetTable from './DatasetTable.vue'
import type { DatasetRow } from './DatasetTable.vue'

const rows: DatasetRow[] = [
  { id: 'parking', title: 'Parking', href: '/datasets/parking', access: { label: 'Open', tone: 'success' }, distributionCount: 3, formats: ['Content', 'Archive'], category: 'Mobility', knownIssues: 1, timeCoverage: 'Data from 2014', updated: '4 min ago', lifecycle: { label: 'Core / Production' }, bookmarked: true },
  { id: 'old', title: 'Old feed', href: '/datasets/old', access: { label: 'Open', tone: 'success' }, distributionCount: 1, formats: ['Content'], category: 'Mobility', lifecycle: { label: 'Deprecated', tone: 'danger' } },
]

// The table mounts in its wide layout only when the viewport is at least md.
function mountWide(props: Record<string, unknown>) {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
  return mount(DatasetTable, { props: { rows, caption: 'Datasets', ...props } })
}

describe('DatasetTable', () => {
  it('table: one column per field with the dataset linked', () => {
    const wrapper = mountWide({})
    expect(wrapper.findAll('th').map((th) => th.text()).filter(Boolean)).toEqual([
      'Dataset', 'Access', 'Distributions', 'Category', 'Known issues', 'Time coverage', 'Lifecycle', 'Updated', 'Actions',
    ])
    expect(wrapper.get('tbody a').attributes('href')).toBe('/datasets/parking')
  })

  it('table: counts known issues against the distributions and says None otherwise', () => {
    const wrapper = mountWide({})
    const cells = wrapper.findAll('tbody tr')
    expect(cells[0]!.text()).toContain('1 of 3')
    expect(cells[1]!.text()).toContain('None')
  })

  it('table: draws a deprecated lifecycle as a badge and a current one as text', () => {
    const wrapper = mountWide({})
    expect(wrapper.findAll('tbody tr')[1]!.find('span.uppercase').text()).toBe('Deprecated')
    expect(wrapper.findAll('tbody tr')[0]!.text()).toContain('Core / Production')
  })

  it('emits preview and toggle-bookmark with the row id', async () => {
    for (const variant of ['table', 'list']) {
      const wrapper = mountWide({ variant })
      const preview = wrapper.findAll('button').find((b) => b.text() === 'Preview')!
      await preview.trigger('click')
      await wrapper.findAll('button[aria-label="Bookmark"]')[0]!.trigger('click')
      expect(wrapper.emitted('preview')).toEqual([['parking']])
      expect(wrapper.emitted('toggle-bookmark')).toEqual([['parking']])
    }
  })

  it('labels the previewed row and marks the button pressed', () => {
    for (const variant of ['table', 'list']) {
      const wrapper = mountWide({ variant, previewingId: 'parking' })
      const button = wrapper.findAll('button').find((b) => b.text() === 'Previewing')!
      expect(button.attributes('aria-pressed')).toBe('true')
    }
  })

  it('reflects the bookmark state on the button', () => {
    const wrapper = mountWide({ variant: 'list' })
    const pressed = wrapper.findAll('button[aria-label="Bookmark"]').map((b) => b.attributes('aria-pressed'))
    expect(pressed).toEqual(['true', 'false'])
  })

  it('list: shows the formats as tags and the description on the first line', () => {
    const wrapper = mountWide({ variant: 'list', rows: [{ ...rows[0], description: 'Live occupancy.' }] })
    expect(wrapper.text()).toContain('Live occupancy.')
    expect(wrapper.text()).toContain('3 distributions')
    expect(wrapper.text()).toContain('Archive')
  })

  it('stacks the table into a list below md', () => {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia
    const wrapper = mount(DatasetTable, { props: { rows, caption: 'Datasets' } })
    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.find('ul[aria-label="Datasets"]').exists()).toBe(true)
  })
})
