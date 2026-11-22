// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import StatusStrip from './StatusStrip.vue'

describe('StatusStrip', () => {
  it('draws one block per slot', () => {
    const wrapper = mount(StatusStrip, { props: { blocks: ['met', 'missed', 'met'], label: 'Last 24 hours' } })
    expect(wrapper.findAll('[role="img"] > span')).toHaveLength(3)
  })

  it('summarises the missed blocks for assistive tech', () => {
    const wrapper = mount(StatusStrip, { props: { blocks: ['met', 'missed', 'missed'], label: 'Last 24 hours' } })
    expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('Last 24 hours (2 of 3)')
  })
})
