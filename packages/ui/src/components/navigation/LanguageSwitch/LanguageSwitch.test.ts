// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import LanguageSwitch from './LanguageSwitch.vue'

const options = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
]

describe('LanguageSwitch on a touch screen', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('pointer: coarse'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('is named by its label and lists the options', () => {
    const wrapper = mount(LanguageSwitch, { props: { label: 'Language', options, modelValue: 'en' } })
    expect(wrapper.get('label').text()).toBe('Language')
    expect(wrapper.findAll('option').map((option) => option.text())).toEqual(['English', 'Deutsch'])
  })

  it('shows the chosen language', () => {
    const wrapper = mount(LanguageSwitch, { props: { label: 'Language', options, modelValue: 'de' } })
    expect((wrapper.get('select').element as HTMLSelectElement).value).toBe('de')
  })

  it('emits the value of the language picked', async () => {
    const wrapper = mount(LanguageSwitch, { props: { label: 'Language', options, modelValue: 'en' } })
    await wrapper.get('select').setValue('de')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['de'])
  })
})

describe('LanguageSwitch with a mouse', () => {
  it('is a combobox named by its label, showing the chosen language', () => {
    const wrapper = mount(LanguageSwitch, { props: { label: 'Language', options, modelValue: 'de' } })
    expect(wrapper.get('[role="combobox"]').text()).toBe('Deutsch')
    expect(wrapper.get('label').text()).toBe('Language')
  })
})
