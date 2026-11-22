// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PasswordInput from './PasswordInput.vue'

describe('PasswordInput', () => {
  it('hides the value until the toggle is used', async () => {
    const wrapper = mount(PasswordInput, { props: { modelValue: 'secret' } })
    expect(wrapper.get('input').attributes('type')).toBe('password')
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('input').attributes('type')).toBe('text')
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('input').attributes('type')).toBe('password')
  })

  it('names the toggle after the action it performs', async () => {
    const wrapper = mount(PasswordInput, { props: { modelValue: '' } })
    expect(wrapper.get('button').attributes('aria-label')).toBe('Show password')
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').attributes('aria-label')).toBe('Hide password')
  })

  it('takes the toggle labels as props', () => {
    const wrapper = mount(PasswordInput, { props: { modelValue: '', showLabel: 'Mostra password' } })
    expect(wrapper.get('button').attributes('aria-label')).toBe('Mostra password')
  })

  it('keeps the toggle out of form submission', () => {
    expect(mount(PasswordInput, { props: { modelValue: '' } }).get('button').attributes('type')).toBe('button')
  })

  it('updates the v-model and forwards attributes to the input', async () => {
    const wrapper = mount(PasswordInput, {
      props: {
        modelValue: '',
        invalid: true,
        'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }),
      },
      attrs: { id: 'pw', autocomplete: 'current-password', 'aria-describedby': 'pw-error' },
    })
    const input = wrapper.get('input')
    await input.setValue('hunter2')
    expect(wrapper.props('modelValue')).toBe('hunter2')
    expect(input.attributes('id')).toBe('pw')
    expect(input.attributes('autocomplete')).toBe('current-password')
    expect(input.attributes('aria-describedby')).toBe('pw-error')
    expect(input.attributes('aria-invalid')).toBe('true')
  })
})
