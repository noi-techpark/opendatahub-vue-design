// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, ref } from 'vue'
import TextInput from '../TextInput/TextInput.vue'
import FormField from './FormField.vue'
import Select from '../Select/Select.vue'

function mountField(props: Record<string, unknown> = {}, initial = '') {
  return mount(
    defineComponent({
      components: { FormField, TextInput },
      setup: () => ({ value: ref(initial), fieldProps: { label: 'Email', ...props } }),
      template: `
        <FormField v-bind="fieldProps" v-slot="field">
          <TextInput v-bind="field" v-model="value" :invalid="!!fieldProps.error" />
        </FormField>`,
    }),
  )
}

describe('FormField', () => {
  it('points the label at the control', () => {
    const wrapper = mountField()
    const input = wrapper.get('input')
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(wrapper.get('label').text()).toBe('Email')
  })

  it('links hint and error through aria-describedby and flags the control invalid', () => {
    const wrapper = mountField({ hint: 'We never share it', error: 'Enter a valid email' })
    const input = wrapper.get('input')
    const ids = (input.attributes('aria-describedby') ?? '').split(' ')
    expect(ids).toHaveLength(2)
    expect(wrapper.get(`[id="${ids[0]}"]`).text()).toBe('We never share it')
    expect(wrapper.get(`[id="${ids[1]}"]`).text()).toBe('Enter a valid email')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('[role="alert"]').text()).toBe('Enter a valid email')
  })

  it('sets no aria-describedby or aria-invalid on a clean field', () => {
    const input = mountField().get('input')
    expect(input.attributes('aria-describedby')).toBeUndefined()
    expect(input.attributes('aria-invalid')).toBeUndefined()
  })

  it('marks optional fields with an overridable word', () => {
    expect(mountField({ optional: true }).get('label').text()).toBe('Email · optional')
    expect(mountField({ optional: true, optionalLabel: 'optional' }).get('label').text()).toContain('optional')
    expect(mountField({ optional: true, optionalLabel: 'facoltativo' }).get('label').text()).toContain('facoltativo')
  })

  it('renders the action slot opposite the label', () => {
    const wrapper = mount(FormField, {
      props: { label: 'Password' },
      slots: { default: '<input>', action: '<a href="#">Forgot password?</a>' },
    })
    expect(wrapper.get('a').text()).toBe('Forgot password?')
  })

  it('renders a fieldset with a legend in group mode', () => {
    const wrapper = mount(FormField, {
      props: { label: 'Request type', group: true, hint: 'Pick one' },
      slots: { default: '<input type="radio">' },
    })
    expect(wrapper.find('fieldset').exists()).toBe(true)
    expect(wrapper.get('legend').text()).toBe('Request type')
    expect(wrapper.get('fieldset').attributes('aria-describedby')).toBeTruthy()
  })

  it('drives a Select through the same bindings', () => {
    const wrapper = mount({
      components: { FormField, Select },
      template: `
        <FormField label="Intended use" v-slot="field">
          <Select v-bind="field" label="Intended use" :options="[{ value: 'r', label: 'Research' }]" model-value="r" block />
        </FormField>`,
    })
    const select = wrapper.get('[role="combobox"]')
    expect(wrapper.get('label[for]').attributes('for')).toBe(select.attributes('id'))
  })
})
