// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { Lock } from '@lucide/vue'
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

  it('hides the preview and bookmark buttons when the page has neither', () => {
    const wrapper = mount(DatasetCard, { props: { ...props, previewable: false, bookmarkable: false } })
    expect(wrapper.findAll('button')).toHaveLength(0)
    expect(wrapper.get('h3 a').text()).toBe('Bike sharing stations')
  })

  it('hides one of the two and keeps the other', () => {
    const noPreview = mount(DatasetCard, { props: { ...props, previewable: false } })
    expect(noPreview.findAll('button').map((b) => b.attributes('aria-label'))).toEqual(['Bookmark'])
    const noBookmark = mount(DatasetCard, { props: { ...props, bookmarkable: false } })
    expect(noBookmark.findAll('button')).toHaveLength(1)
    expect(noBookmark.find('[aria-label="Bookmark"]').exists()).toBe(false)
  })

  it('keeps the bell when only following is set and the buttons are hidden', () => {
    const wrapper = mount(DatasetCard, { props: { ...props, previewable: false, bookmarkable: false, following: true } })
    expect(wrapper.find('[aria-label="Following"]').exists()).toBe(true)
  })

  it('writes the distribution and known-issue lines with the functions it is given', () => {
    const wrapper = mount(DatasetCard, {
      props: {
        ...props,
        distributionCount: 2,
        knownIssues: 3,
        distributionsLabel: (count: number) => `${count} Distributionen`,
        knownIssuesLabel: (count: number) => `${count} mit bekannten Problemen`,
      },
    })
    expect(wrapper.text()).toContain('2 Distributionen')
    expect(wrapper.text()).toContain('3 mit bekannten Problemen')
    expect(wrapper.text()).not.toContain('distributions')
  })

  it('says one distribution and one issue in the singular by default', () => {
    const wrapper = mount(DatasetCard, { props: { ...props, distributionCount: 1, knownIssues: 1 } })
    expect(wrapper.text()).toContain('1 distribution')
    expect(wrapper.text()).not.toContain('1 distributions')
  })

  it('puts the language of the text on the title and the description only', () => {
    const wrapper = mount(DatasetCard, {
      props: { ...props, description: 'Autos', titleLang: 'de', descriptionLang: 'it', distributionCount: 1 },
    })
    expect(wrapper.get('h3').attributes('lang')).toBe('de')
    expect(wrapper.get('p.text-ink-muted').attributes('lang')).toBe('it')
    expect(wrapper.get('article').attributes('lang')).toBeUndefined()
    expect(wrapper.get('button').attributes('lang')).toBeUndefined()
  })

  it('draws a tag icon before its label, hidden from assistive tech', () => {
    const wrapper = mount(DatasetCard, {
      props: { ...props, tags: [{ label: 'On request', tone: 'warning', icon: Lock }] },
    })
    const tag = wrapper.get('ul li span')
    expect(tag.get('svg').attributes('aria-hidden')).toBe('true')
    expect(tag.text()).toBe('On request')
  })

  it('draws the distribution types as chips, one per type, when typeChips is set', async () => {
    const chips = { ...props, distributionCount: 2, distributionTypes: ['Content', 'GTFS'] }
    const wrapper = mount(DatasetCard, { props: chips })
    expect(wrapper.text()).toContain('2 distributions · Content · GTFS')
    await wrapper.setProps({ typeChips: true })
    expect(wrapper.text()).not.toContain('2 distributions ·')
    expect(wrapper.findAll('ul li').map((item) => item.text())).toEqual(['Content', 'GTFS'])
  })
})
