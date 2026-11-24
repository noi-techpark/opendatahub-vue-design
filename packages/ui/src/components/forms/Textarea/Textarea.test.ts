// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Textarea from './Textarea.vue'

describe('Textarea', () => {
  it('updates the v-model', async () => {
    const wrapper = mount(Textarea, {
      props: {
        label: 'Message',
        modelValue: '',
        'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }),
      },
    })
    await wrapper.get('textarea').setValue('Hello')
    expect(wrapper.props('modelValue')).toBe('Hello')
  })

  it('links the label, lets an id from FormField win and can hide the label', async () => {
    const wrapper = mount(Textarea, { props: { label: 'Message' }, attrs: { id: 'x' } })
    expect(wrapper.get('label').attributes('for')).toBe('x')
    expect(wrapper.get('textarea').attributes('id')).toBe('x')
    await wrapper.setProps({ hideLabel: true })
    expect(wrapper.get('label').classes()).toContain('sr-only')
  })

  it('shows the given number of rows', () => {
    const wrapper = mount(Textarea, { props: { rows: 6 } })
    expect(wrapper.get('textarea').attributes('rows')).toBe('6')
  })

  it('draws the error border for the invalid prop and for an incoming aria-invalid', async () => {
    const wrapper = mount(Textarea, { props: { modelValue: '' } })
    expect(wrapper.get('textarea').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.get('textarea').classes()).toContain('border-line')
    await wrapper.setProps({ invalid: true })
    expect(wrapper.get('textarea').attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('textarea').classes()).toContain('border-danger')

    const flagged = mount(Textarea, { attrs: { 'aria-invalid': true } })
    expect(flagged.get('textarea').classes()).toContain('border-danger')
  })

  it('uses the monospace face on request', () => {
    const wrapper = mount(Textarea, { props: { mono: true } })
    expect(wrapper.get('textarea').classes()).toContain('font-mono')
  })
})
