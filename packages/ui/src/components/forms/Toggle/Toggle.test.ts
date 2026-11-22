// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Toggle from './Toggle.vue'

describe('Toggle', () => {
  it('is a switch named by its label', () => {
    const wrapper = mount(Toggle, { props: { label: 'Email notifications', modelValue: false } })
    const button = wrapper.get('button')
    expect(button.attributes('role')).toBe('switch')
    expect(button.attributes('aria-label')).toBe('Email notifications')
    expect(button.attributes('aria-checked')).toBe('false')
  })

  it('updates the v-model on click', async () => {
    const wrapper = mount(Toggle, {
      props: {
        label: 'Email',
        modelValue: false,
        'onUpdate:modelValue': (value: boolean) => wrapper.setProps({ modelValue: value }),
      },
    })
    await wrapper.get('button').trigger('click')
    expect(wrapper.props('modelValue')).toBe(true)
    expect(wrapper.get('button').attributes('aria-checked')).toBe('true')
  })

  it('ignores clicks while disabled', async () => {
    const wrapper = mount(Toggle, { props: { label: 'Email', modelValue: false, disabled: true } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
