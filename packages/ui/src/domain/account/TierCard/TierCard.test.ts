// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TierCard from './TierCard.vue'

const rows = [
  { label: 'Historical data', value: '1.000 days' },
  { label: 'Change notifications', value: true },
  { label: 'Intermediation', value: false },
  { label: 'Support', value: true, suffix: '+ SLA' },
]

describe('TierCard', () => {
  it('shows name, price and rows', () => {
    const wrapper = mount(TierCard, { props: { name: 'Basic', price: 'free', rows } })
    expect(wrapper.get('h3').text()).toBe('Basic (free)')
    expect(wrapper.text()).toContain('1.000 days')
    expect(wrapper.text()).toContain('+ SLA')
  })

  it('gives booleans a text alternative', () => {
    const wrapper = mount(TierCard, { props: { name: 'Basic', rows } })
    const texts = wrapper.findAll('.sr-only').map((el) => el.text())
    expect(texts.filter((t) => t === 'Included')).toHaveLength(2)
    expect(texts.filter((t) => t === 'Not included')).toHaveLength(1)
  })

  it('marks the current level with a tag and aria-current', () => {
    const wrapper = mount(TierCard, { props: { name: 'Basic', rows, current: true } })
    expect(wrapper.get('section').attributes('aria-current')).toBe('true')
    expect(wrapper.text()).toContain('Your level')
  })

  it('has no marker when it is not the current level', () => {
    const wrapper = mount(TierCard, { props: { name: 'Premium', rows } })
    expect(wrapper.get('section').attributes('aria-current')).toBeUndefined()
    expect(wrapper.text()).not.toContain('Your level')
  })

  it('overrides the current-level text', () => {
    const wrapper = mount(TierCard, { props: { name: 'Basic', rows, current: true, currentLabel: 'Ihre Stufe' } })
    expect(wrapper.text()).toContain('Ihre Stufe')
  })

  it('translates the text alternatives of the check and cross marks', () => {
    const wrapper = mount(TierCard, { props: { name: 'Basic', rows, includedLabel: 'Inbegriffen', notIncludedLabel: 'Nicht inbegriffen' } })
    const texts = wrapper.findAll('.sr-only').map((el) => el.text())
    expect(texts.filter((t) => t === 'Inbegriffen')).toHaveLength(2)
    expect(texts).toContain('Nicht inbegriffen')
    expect(texts).not.toContain('Included')
  })
})
