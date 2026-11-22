// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import QualityScore from './QualityScore.vue'

const figures = [{ value: '28 s', label: 'median interval, 24 h' }]

describe('QualityScore', () => {
  it('lists figures as a description list', () => {
    const wrapper = mount(QualityScore, { props: { figures } })
    expect(wrapper.get('dt').text()).toBe('median interval, 24 h')
    expect(wrapper.get('dd').text()).toBe('28 s')
  })

  it('draws no status when no rule applies', () => {
    const wrapper = mount(QualityScore, { props: { figures } })
    expect(wrapper.text()).not.toMatch(/rule/i)
  })

  it('draws the outcome of the rule and a note under it', () => {
    const met = mount(QualityScore, { props: { figures, state: 'met', stateNote: 'checked 1 min ago' } })
    expect(met.text()).toContain('Meets the rule')
    expect(met.text()).toContain('checked 1 min ago')
    const missed = mount(QualityScore, { props: { figures, state: 'missed' } })
    expect(missed.text()).toContain('Rule not met')
  })

  it('names the status block from stateLabel', () => {
    const named = mount(QualityScore, { props: { figures, state: 'met', stateLabel: 'Stato' } })
    expect(named.findAll('dt').map((dt) => dt.text())).toContain('Stato')
    const fallback = mount(QualityScore, { props: { figures, state: 'met' } })
    expect(fallback.findAll('dt').map((dt) => dt.text())).toContain('Status')
  })
})
