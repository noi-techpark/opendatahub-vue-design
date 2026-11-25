// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SiteFooter from './SiteFooter.vue'

describe('SiteFooter', () => {
  it('SiteFooter opens external links in a new tab and marks them with an arrow', () => {
    const wrapper = mount(SiteFooter, {
      props: { groups: [{ title: 'Tools', links: [{ label: 'Analytics', href: 'https://analytics.opendatahub.com', external: true }, { label: 'Datasets', href: '/datasets' }] }] },
    })
    const [external, internal] = wrapper.findAll('a')
    expect(external!.attributes('target')).toBe('_blank')
    expect(external!.attributes('rel')).toBe('noopener noreferrer')
    expect(external!.text()).toContain('↗')
    expect(internal!.attributes('target')).toBeUndefined()
    expect(wrapper.findAll('nav')).toHaveLength(1)
  })
})
