// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FilterLayout from './FilterLayout.vue'

function mockViewport(desktop: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({
        matches: desktop,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
}

const slots = { filters: '<p data-test="filters">Filter controls</p>', default: '<p>Results</p>' }

describe('FilterLayout', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('shows the filter count in the trigger below lg', () => {
    mockViewport(false)
    const wrapper = mount(FilterLayout, { props: { filterCount: 3 }, slots })
    expect(wrapper.get('button').text()).toBe('Filters (3)')
    expect(wrapper.find('[data-test="filters"]').exists()).toBe(false)
  })

  it('opens a drawer with the filters and closes it from the footer button', async () => {
    mockViewport(false)
    const wrapper = mount(FilterLayout, { props: { filterCount: 2 }, slots, attachTo: document.body })
    await wrapper.get('button').trigger('click')
    expect(document.body.querySelector('[role="dialog"] [data-test="filters"]')).not.toBeNull()

    const apply = [...document.body.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Show results')
    expect(apply).toBeDefined()
    apply!.click()
    await vi.waitFor(() => expect(document.body.querySelector('[role="dialog"]')).toBeNull())
    wrapper.unmount()
  })

  it('renders the filters inline without a trigger at lg and above', () => {
    mockViewport(true)
    const wrapper = mount(FilterLayout, { props: { filterCount: 3 }, slots })
    expect(wrapper.find('aside [data-test="filters"]').exists()).toBe(true)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('names the close icon of the drawer from closeLabel', async () => {
    mockViewport(false)
    const wrapper = mount(FilterLayout, { props: { closeLabel: 'Schließen' }, slots, attachTo: document.body })
    await wrapper.get('button').trigger('click')
    expect(document.body.querySelector('[role="dialog"] button[aria-label="Schließen"]')).not.toBeNull()
    wrapper.unmount()
  })
})
