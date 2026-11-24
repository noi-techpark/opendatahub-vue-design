// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ErrorPage from './ErrorPage.vue'

const props = { title: 'Something went wrong', retryLabel: 'Try again', homeLabel: 'Go to the start page' }

describe('ErrorPage', () => {
  it('announces the failure under the page heading', () => {
    const wrapper = mount(ErrorPage, { props })
    expect(wrapper.get('[role="alert"] h1').text()).toBe('Something went wrong')
  })

  it('emits retry from the button', async () => {
    const wrapper = mount(ErrorPage, { props })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('links back to the given start page', () => {
    const wrapper = mount(ErrorPage, { props: { ...props, homeHref: '/start' } })
    expect(wrapper.get('a').attributes('href')).toBe('/start')
    expect(wrapper.get('a').text()).toBe('Go to the start page')
  })
})
