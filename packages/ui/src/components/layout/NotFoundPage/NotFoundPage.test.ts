// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import NotFoundPage from './NotFoundPage.vue'

const props = { title: 'Page not found', description: 'It has moved.', homeLabel: 'Go to the start page' }

describe('NotFoundPage', () => {
  it('has the page heading and a way back to the root', () => {
    const wrapper = mount(NotFoundPage, { props })
    expect(wrapper.get('h1').text()).toBe('Page not found')
    expect(wrapper.text()).toContain('It has moved.')
    expect(wrapper.get('a').attributes('href')).toBe('/')
    expect(wrapper.get('a').text()).toBe('Go to the start page')
  })

  it('links to the given start page', () => {
    const wrapper = mount(NotFoundPage, { props: { ...props, homeHref: '/start' } })
    expect(wrapper.get('a').attributes('href')).toBe('/start')
  })
})
