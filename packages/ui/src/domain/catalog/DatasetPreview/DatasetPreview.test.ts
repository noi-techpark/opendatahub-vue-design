// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DatasetPreview from './DatasetPreview.vue'

const props = {
  title: 'E-charging stations',
  category: 'Mobility',
  href: '/datasets/e-charging',
  position: 3,
  total: 243,
  facts: [{ label: 'Licence', value: 'CC0 1.0' }],
  distributions: [
    { id: 'a', name: 'Stations', format: 'Content' },
    { id: 'c', name: 'Plug status', format: 'Time series', issue: 'Outage in Merano' },
  ],
}

function button(wrapper: ReturnType<typeof mount>, text: string) {
  return wrapper.findAll('button').find((b) => b.text().includes(text))!
}

describe('DatasetPreview', () => {
  it('is a region named by the dataset title', () => {
    const wrapper = mount(DatasetPreview, { props })
    const section = wrapper.get('section')
    expect(wrapper.get(`#${section.attributes('aria-labelledby')}`).text()).toBe('E-charging stations')
  })

  it('shows the position among the results', () => {
    expect(mount(DatasetPreview, { props }).text()).toContain('3 of 243')
  })

  it('emits previous, next and close', async () => {
    const wrapper = mount(DatasetPreview, { props })
    await button(wrapper, 'Previous').trigger('click')
    await button(wrapper, 'Next').trigger('click')
    await button(wrapper, 'Close').trigger('click')
    expect(wrapper.emitted('previous')).toHaveLength(1)
    expect(wrapper.emitted('next')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('disables previous on the first result and next on the last', () => {
    const first = mount(DatasetPreview, { props: { ...props, hasPrevious: false } })
    expect(button(first, 'Previous').attributes('disabled')).toBeDefined()
    expect(button(first, 'Next').attributes('disabled')).toBeUndefined()
    const last = mount(DatasetPreview, { props: { ...props, hasNext: false } })
    expect(button(last, 'Next').attributes('disabled')).toBeDefined()
  })

  it('writes a known issue in words and counts it', () => {
    const wrapper = mount(DatasetPreview, { props })
    expect(wrapper.text()).toContain('Outage in Merano')
    expect(wrapper.text()).toContain('1 with a known issue')
    expect(wrapper.text()).toContain('2 distributions')
  })

  it('says "No quality rule" for a distribution without an issue', () => {
    expect(mount(DatasetPreview, { props }).text()).toContain('No quality rule')
  })

  it('links "Open dataset" to the dataset page', () => {
    const wrapper = mount(DatasetPreview, { props })
    const link = wrapper.get('a')
    expect(link.text()).toBe('Open dataset')
    expect(link.attributes('href')).toBe('/datasets/e-charging')
  })
})
