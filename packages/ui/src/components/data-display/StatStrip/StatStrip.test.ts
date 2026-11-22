// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatStrip from './StatStrip.vue'

describe('StatStrip', () => {
  it('StatStrip is a labelled region with a term and a figure per stat', () => {
    const wrapper = mount(StatStrip, { props: { title: 'The platform\nin numbers', stats: [{ value: '240+', label: 'datasets' }, { value: '5', label: 'dataspaces' }] } })
    expect(wrapper.get('section').attributes('aria-label')).toContain('The platform')
    expect(wrapper.findAll('dt').map((n) => n.text())).toEqual(['datasets', 'dataspaces'])
    expect(wrapper.findAll('dd').map((n) => n.text())).toEqual(['240+', '5'])
  })
})
