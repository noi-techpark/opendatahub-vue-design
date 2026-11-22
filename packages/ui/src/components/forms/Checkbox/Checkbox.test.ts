// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Checkbox from './Checkbox.vue'

describe('Checkbox', () => {
  it('toggles the v-model on click', async () => {
    const wrapper = mount(Checkbox, {
      props: {
        label: 'Mobility',
        modelValue: false,
        'onUpdate:modelValue': (value: boolean) => wrapper.setProps({ modelValue: value }),
      },
    })
    const input = wrapper.get('input')
    await input.setValue(true)
    expect(wrapper.props('modelValue')).toBe(true)
    expect((input.element as HTMLInputElement).checked).toBe(true)
    await input.setValue(false)
    expect(wrapper.props('modelValue')).toBe(false)
  })

  it('bolds the label when checked', async () => {
    const wrapper = mount(Checkbox, { props: { label: 'Mobility', modelValue: true } })
    expect(wrapper.find('.font-bold').text()).toBe('Mobility')
  })

  it('keeps the label regular when emphasizeChecked is off', () => {
    const wrapper = mount(Checkbox, { props: { label: 'Mobility', modelValue: true, emphasizeChecked: false } })
    expect(wrapper.find('.font-bold').exists()).toBe(false)
  })

  it('renders rich labels from the default slot', () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false, emphasizeChecked: false },
      slots: { default: 'I accept the <a href="#terms">terms</a>' },
    })
    expect(wrapper.get('a').text()).toBe('terms')
  })

  it('links the description to the input', () => {
    const wrapper = mount(Checkbox, { props: { label: 'A', description: 'About A' } })
    const describedBy = wrapper.get('input').attributes('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(wrapper.get(`[id="${describedBy}"]`).text()).toBe('About A')
  })
})
