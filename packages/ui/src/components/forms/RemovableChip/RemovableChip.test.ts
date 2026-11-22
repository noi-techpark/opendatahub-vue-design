// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import RemovableChip from './RemovableChip.vue'

describe('RemovableChip', () => {
  it('names the remove button after the filter', () => {
    const wrapper = mount(RemovableChip, { props: { label: 'Mobility' } })
    expect(wrapper.get('button').attributes('aria-label')).toBe('Remove filter: Mobility')
  })

  it('emits remove when the button is clicked', async () => {
    const wrapper = mount(RemovableChip, { props: { label: 'Mobility' } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })
})
