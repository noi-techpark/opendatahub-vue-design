// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import TimeField from './TimeField.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

function mountField(modelValue: string) {
  const wrapper = mount(TimeField, {
    props: { label: 'Start time', modelValue, 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) },
    attachTo: document.body,
  })
  return wrapper
}

async function press(element: Element, code: string) {
  element.dispatchEvent(new KeyboardEvent('keydown', { key: code, code, bubbles: true }))
  await flushPromises()
}

describe('TimeField', () => {
  it('is a named group of an hour and a minute spinbutton on a 24-hour clock', () => {
    const wrapper = mountField('14:05')
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.attributes('aria-label')).toBe('Start time')
    const parts = wrapper.findAll('[role="spinbutton"]')
    expect(parts.map((p) => p.attributes('aria-label'))).toEqual(['Hour', 'Minute'])
    expect(parts.map((p) => p.text())).toEqual(['14', '05'])
  })

  it('steps each part with the arrow keys and writes HH:mm', async () => {
    const wrapper = mountField('23:59')
    const [hour, minute] = wrapper.findAll('[role="spinbutton"]').map((part) => part.element)
    await press(minute!, 'ArrowUp')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['23:00'])
    await press(hour!, 'ArrowUp')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['00:00'])
    await press(hour!, 'ArrowDown')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['23:00'])
  })

  it('takes typed digits', async () => {
    const wrapper = mountField('08:00')
    const hour = wrapper.findAll('[role="spinbutton"]')[0]!.element
    for (const digit of ['1', '7']) {
      hour.dispatchEvent(new KeyboardEvent('keydown', { key: digit, code: `Digit${digit}`, bubbles: true }))
      await flushPromises()
    }
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['17:00'])
  })

  it('translates the names of its parts and flags an invalid value', () => {
    const wrapper = mount(TimeField, { props: { label: 'Ora di inizio', hourLabel: 'Ora', minuteLabel: 'Minuti', invalid: true, modelValue: '10:00' } })
    const parts = wrapper.findAll('[role="spinbutton"]')
    expect(parts.map((p) => p.attributes('aria-label'))).toEqual(['Ora', 'Minuti'])
    expect(parts.every((p) => p.attributes('aria-invalid') === 'true')).toBe(true)
    expect(wrapper.classes()).toContain('border-danger')
  })
})
