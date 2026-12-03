// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TextInput from './TextInput.vue'

describe('TextInput', () => {
  it('updates the v-model', async () => {
    const wrapper = mount(TextInput, {
      props: {
        label: 'Email',
        modelValue: '',
        'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }),
      },
    })
    await wrapper.get('input').setValue('anna@example.com')
    expect(wrapper.props('modelValue')).toBe('anna@example.com')
  })

  it('links the label to the input and can hide it visually', async () => {
    const wrapper = mount(TextInput, { props: { label: 'Email' } })
    expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('input').attributes('id'))
    await wrapper.setProps({ hideLabel: true })
    expect(wrapper.get('label').classes()).toContain('sr-only')
  })

  it('renders no label without one', () => {
    const wrapper = mount(TextInput, { attrs: { 'aria-label': 'Email' } })
    expect(wrapper.find('label').exists()).toBe(false)
    expect(wrapper.get('input').attributes('aria-label')).toBe('Email')
  })

  it('exposes aria-invalid only when invalid', async () => {
    const wrapper = mount(TextInput, { props: { modelValue: '' } })
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
    await wrapper.setProps({ invalid: true })
    expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('input').classes()).toContain('border-danger')
  })

  it('passes native attributes through and lets an id from FormField win', () => {
    const wrapper = mount(TextInput, {
      props: { label: 'Email' },
      attrs: { type: 'email', autocomplete: 'email', id: 'x' },
    })
    const input = wrapper.get('input')
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('autocomplete')).toBe('email')
    expect(input.attributes('id')).toBe('x')
    expect(wrapper.get('label').attributes('for')).toBe('x')
  })

  it('draws the error border for the aria-invalid a FormField hands down', () => {
    const wrapper = mount(TextInput, { attrs: { 'aria-invalid': true } })
    expect(wrapper.get('input').classes()).toContain('border-danger')
    expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
  })

  it('is as tall as a Select and a Button of the same size', async () => {
    const wrapper = mount(TextInput, { props: { modelValue: '' } })
    expect(wrapper.get('input').classes()).toContain('h-10')
    await wrapper.setProps({ size: 'lg' })
    expect(wrapper.get('input').classes()).toContain('h-[46px]')
  })

  it('shades a read-only input like a disabled one', () => {
    const wrapper = mount(TextInput, { attrs: { readonly: true } })
    expect(wrapper.get('input').classes()).toContain('read-only:bg-surface-muted')
  })

  it('keeps the text clear of a trailing control, which stays interactive', () => {
    const wrapper = mount(TextInput, {
      props: { modelValue: '' },
      slots: { trailing: '<button type="button">x</button>' },
    })
    expect(wrapper.get('input').classes()).toContain('pr-10')
    expect(wrapper.get('button').element.closest('[aria-hidden="true"]')).toBeNull()
  })
})
