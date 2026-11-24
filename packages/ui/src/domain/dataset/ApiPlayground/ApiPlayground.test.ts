// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ApiPlayground from './ApiPlayground.vue'

const props = {
  endpoints: [{ value: '/v2/flat/ParkingStation', label: 'GET /v2/flat/ParkingStation' }],
  parameters: ['limit', 'where'],
  values: { limit: '10', where: 'sorigin.eq.skidata' },
  embedCode: '<iframe></iframe>',
  status: '200 OK · 142 ms',
  outputs: [
    { value: 'response', label: 'Response', code: '{}' },
    { value: 'curl', label: 'cURL', code: 'curl' },
  ],
}

describe('ApiPlayground', () => {
  it('shows the request form with an input per parameter and the response beside it', () => {
    const wrapper = mount(ApiPlayground, { props })
    expect(wrapper.findAll('input[type="text"]')).toHaveLength(2)
    expect(wrapper.text()).toContain('200 OK · 142 ms')
    expect(wrapper.findAll('[role="tab"]').map((t) => t.text())).toEqual(['Response', 'cURL'])
  })

  it('emits send from the form', async () => {
    const wrapper = mount(ApiPlayground, { props })
    await wrapper.get('form').trigger('submit')
    expect(wrapper.emitted('send')).toHaveLength(1)
  })

  it('writes an edited parameter back into the values', async () => {
    const wrapper = mount(ApiPlayground, { props: { ...props, 'onUpdate:values': (v: Record<string, string>) => wrapper.setProps({ values: v }) } })
    await wrapper.get('input[id]').setValue('25')
    expect((wrapper.props('values') as Record<string, string>).limit).toBe('25')
  })

  it('replaces the request panel with the locked state on request datasets', () => {
    const wrapper = mount(ApiPlayground, { props: { ...props, disabled: true }, slots: { locked: '<button>Request access</button>' } })
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.text()).toContain('This dataset is available on request')
    expect(wrapper.text()).toContain('Request access')
  })

  it('shows the embed code on the Embed tab', () => {
    const wrapper = mount(ApiPlayground, { props: { ...props, mode: 'embed' } })
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.text()).toContain('<iframe></iframe>')
  })

  it('takes the names of the mode switch and the panels from props', () => {
    const wrapper = mount(ApiPlayground, { props: { ...props, modeLabel: 'Modus', outputLabel: 'Antwort und Code' } })
    expect(wrapper.find('[aria-label="Modus"]').exists()).toBe(true)
    expect(wrapper.find('[aria-label="Playground mode"]').exists()).toBe(false)
    expect(wrapper.find('[aria-label="Antwort und Code"]').exists()).toBe(true)
  })
})
