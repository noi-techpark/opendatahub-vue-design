// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Stepper from './Stepper.vue'

const steps = [
  { label: 'Sent', date: '12.10.2026' },
  { label: 'In review', date: '13.10.2026' },
  { label: 'Answered' },
]

describe('Stepper', () => {
  it('marks only the current step', () => {
    const wrapper = mount(Stepper, { props: { steps, current: 1 } })
    const items = wrapper.findAll('li')
    expect(items.map((li) => li.attributes('aria-current'))).toEqual([undefined, 'step', undefined])
  })

  it('shows dates for reached steps and a placeholder for the rest', () => {
    const wrapper = mount(Stepper, { props: { steps, current: 1 } })
    const texts = wrapper.findAll('li').map((li) => li.text())
    expect(texts[0]).toContain('12.10.2026')
    expect(texts[2]).toContain('—')
  })

  it('draws a connector after every step but the last', () => {
    const wrapper = mount(Stepper, { props: { steps, current: 2 } })
    expect(wrapper.findAll('li').map((li) => li.findAll('span[aria-hidden="true"]').length)).toEqual([2, 2, 1])
  })
})
