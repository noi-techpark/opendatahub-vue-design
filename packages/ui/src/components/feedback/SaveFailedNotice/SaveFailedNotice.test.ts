// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SaveFailedNotice from './SaveFailedNotice.vue'

const props = { message: 'Could not be saved.', retryLabel: 'Try again' }

describe('SaveFailedNotice', () => {
  it('says what failed', () => {
    expect(mount(SaveFailedNotice, { props }).text()).toContain('Could not be saved.')
  })

  it('emits retry when the button is used', async () => {
    const wrapper = mount(SaveFailedNotice, { props })
    const button = wrapper.get('button')
    expect(button.text()).toBe('Try again')
    await button.trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})
