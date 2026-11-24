// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FormField from '../FormField/FormField.vue'
import Select from './Select.vue'

const options = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
]

describe('Select', () => {
  it('updates the v-model from the native select', async () => {
    const updates: (string | undefined)[] = []
    const wrapper = mount(Select, {
      props: { label: 'Language', options, modelValue: 'en', 'onUpdate:modelValue': (value) => updates.push(value) },
    })
    await wrapper.get('select').setValue('de')
    expect(updates).toEqual(['de'])
  })

  it('names the select with the hidden label and lets an id from FormField win', () => {
    const wrapper = mount(Select, { props: { label: 'Language', options }, attrs: { id: 'x' } })
    expect(wrapper.get('label').classes()).toContain('sr-only')
    expect(wrapper.get('label').attributes('for')).toBe('x')
    expect(wrapper.get('select').attributes('id')).toBe('x')
  })

  it('is as tall as a text input and a button of the same size', () => {
    expect(mount(Select, { props: { label: 'L', options } }).classes()).toContain('h-10')
    expect(mount(Select, { props: { label: 'L', options, size: 'lg' } }).classes()).toContain('h-[46px]')
  })

  it('draws the error border for the invalid prop and for the aria-invalid a FormField hands down', async () => {
    const wrapper = mount(Select, { props: { label: 'L', options } })
    expect(wrapper.classes()).toContain('border-line')
    expect(wrapper.get('select').attributes('aria-invalid')).toBeUndefined()
    await wrapper.setProps({ invalid: true })
    expect(wrapper.classes()).toContain('border-danger')
    expect(wrapper.get('select').attributes('aria-invalid')).toBe('true')

    const field = mount({
      components: { FormField, Select },
      setup: () => ({ options }),
      template: '<FormField label="Role" error="Pick one"><template #default="f"><Select v-bind="f" label="Role" :options="options" /></template></FormField>',
    })
    expect(field.get('select').classes()).not.toContain('border-danger')
    expect(field.get('div.relative').classes()).toContain('border-danger')
  })

  it('looks disabled when the select is, wherever the attribute comes from', () => {
    const wrapper = mount(Select, { props: { label: 'L', options }, attrs: { disabled: true } })
    expect(wrapper.get('select').attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('has-[:disabled]:bg-surface-muted')
  })

  it('marks the select for the customised option list', () => {
    expect(mount(Select, { props: { label: 'L', options } }).get('select').classes()).toContain('odh-select')
  })
})
