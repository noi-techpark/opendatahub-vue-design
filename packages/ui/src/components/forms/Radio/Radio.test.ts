// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Radio from './Radio.vue'

describe('Radio', () => {
  it('writes its value to the model when picked', async () => {
    const updates: (string | undefined)[] = []
    const wrapper = mount(Radio, {
      props: {
        name: 'refresh',
        value: 'daily',
        label: 'Every day',
        modelValue: 'hourly',
        'onUpdate:modelValue': (value) => updates.push(value),
      },
    })
    const input = wrapper.get('input')
    expect((input.element as HTMLInputElement).checked).toBe(false)
    await input.setValue(true)
    expect(updates).toEqual(['daily'])
  })

  it('carries the group name so arrow keys move between radios', () => {
    const wrapper = mount(Radio, { props: { name: 'refresh', value: 'daily', label: 'Every day' } })
    expect(wrapper.get('input').attributes('name')).toBe('refresh')
  })

  it('bolds the label of the selected radio only', async () => {
    const wrapper = mount(Radio, { props: { name: 'r', value: 'a', label: 'A', modelValue: 'a' } })
    expect(wrapper.find('.font-bold').text()).toBe('A')
    await wrapper.setProps({ modelValue: 'b' })
    expect(wrapper.find('.font-bold').exists()).toBe(false)
  })

  it('renders rich labels from the default slot and links the description', () => {
    const wrapper = mount(Radio, {
      props: { name: 'r', value: 'a', description: 'About A' },
      slots: { default: 'I accept the <a href="#terms">terms</a>' },
    })
    expect(wrapper.get('a').text()).toBe('terms')
    const describedBy = wrapper.get('input').attributes('aria-describedby')
    expect(wrapper.get(`[id="${describedBy}"]`).text()).toBe('About A')
  })

  it('blocks interaction when disabled', () => {
    const wrapper = mount(Radio, { props: { name: 'r', value: 'a', label: 'A', disabled: true } })
    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
  })
})
