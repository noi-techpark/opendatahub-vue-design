// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import LanguagePicker from './LanguagePicker.vue'

const options = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
  { value: 'it', label: 'Italiano', short: 'IT' },
]

function mockPointer(coarse: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: coarse && query.includes('pointer: coarse'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

async function press(key: string) {
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await new Promise((resolve) => setTimeout(resolve, 5))
  await flushPromises()
}

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('LanguagePicker with a mouse', () => {
  beforeEach(() => mockPointer(false))

  it('is a combobox named by its label, showing the code of the chosen language', () => {
    const wrapper = mount(LanguagePicker, { props: { label: 'Language', options, modelValue: 'de' } })
    const trigger = wrapper.get('[role="combobox"]')
    expect(wrapper.get('label').text()).toBe('Language')
    expect(trigger.find('[aria-hidden="true"]').text()).toBe('DE')
    expect(trigger.find('.sr-only').text()).toBe('Deutsch')
    expect(trigger.attributes('data-value')).toBe('de')
  })

  it('draws a globe before the code', () => {
    const wrapper = mount(LanguagePicker, { props: { label: 'Language', options, modelValue: 'en' } })
    expect(wrapper.find('svg[aria-hidden="true"]').exists()).toBe(true)
  })

  it('lists the language names and emits the value of the one picked', async () => {
    const updates: (string | undefined)[] = []
    const wrapper = mount(LanguagePicker, {
      props: { label: 'Language', options, modelValue: 'en', 'onUpdate:modelValue': (value) => updates.push(value) },
      attachTo: document.body,
    })
    await wrapper.get('[role="combobox"]').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    const entries = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')]
    expect(entries.map((entry) => entry.textContent?.trim())).toEqual(['English', 'Deutsch', 'Italiano'])
    await press('ArrowDown')
    await press('Enter')
    expect(updates).toEqual(['de'])
  })

  it('fills its container with block', () => {
    const wrapper = mount(LanguagePicker, { props: { label: 'Language', options, modelValue: 'en', block: true } })
    expect(wrapper.classes()).toContain('w-full')
  })
})

describe('LanguagePicker on a touch screen', () => {
  beforeEach(() => mockPointer(true))

  it('keeps the system picker, listing the language names', () => {
    const wrapper = mount(LanguagePicker, { props: { label: 'Language', options, modelValue: 'de' } })
    expect(wrapper.findAll('option').map((option) => option.text())).toEqual(['English', 'Deutsch', 'Italiano'])
    expect((wrapper.get('select').element as HTMLSelectElement).value).toBe('de')
  })

  it('emits the value of the language picked', async () => {
    const wrapper = mount(LanguagePicker, { props: { label: 'Language', options, modelValue: 'en' } })
    await wrapper.get('select').setValue('de')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['de'])
  })
})
