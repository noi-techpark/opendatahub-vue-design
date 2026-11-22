// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { stretchedLink } from '../../../utils/classes'
import DatasetCard from './DatasetCard.vue'

const props = {
  title: 'Bike sharing stations',
  href: '/datasets/bike-sharing',
  category: 'Mobility',
}

describe('DatasetCard', () => {
  it('links the title to the dataset', () => {
    const wrapper = mount(DatasetCard, { props })
    const link = wrapper.get('h3 a')
    expect(link.attributes('href')).toBe('/datasets/bike-sharing')
    expect(link.text()).toBe('Bike sharing stations')
  })

  it('stretches the title link over the card with the shared classes', () => {
    const link = mount(DatasetCard, { props }).get('h3 a')
    for (const cls of stretchedLink.split(' ')) expect(link.classes()).toContain(cls)
  })

  it('emits update:bookmarked when the bookmark is toggled', async () => {
    const wrapper = mount(DatasetCard, { props: { ...props, bookmarked: false } })
    const button = wrapper.get('button[aria-label="Bookmark"]')
    expect(button.attributes('aria-pressed')).toBe('false')
    await button.trigger('click')
    expect(wrapper.emitted('update:bookmarked')).toEqual([[true]])
  })

  it('emits preview from the preview button', async () => {
    const wrapper = mount(DatasetCard, { props })
    await wrapper.get('button:not([aria-label])').trigger('click')
    expect(wrapper.emitted('preview')).toHaveLength(1)
  })

  it('shows the bell only when following', async () => {
    const wrapper = mount(DatasetCard, { props })
    expect(wrapper.find('[aria-label="Following"]').exists()).toBe(false)
    await wrapper.setProps({ following: true })
    expect(wrapper.find('[aria-label="Following"]').exists()).toBe(true)
  })

  it('summarises distributions and known issues', () => {
    const wrapper = mount(DatasetCard, {
      props: { ...props, distributionCount: 3, distributionTypes: ['Content', 'Archive'], knownIssues: 1 },
    })
    expect(wrapper.text()).toContain('3 distributions · Content · Archive')
    expect(wrapper.text()).toContain('1 with a known issue')
  })
})
