// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ChoiceChip from './ChoiceChip.vue'

function mountChip(props: Record<string, unknown>) {
  const wrapper = mount(ChoiceChip, {
    props: {
      selected: false,
      'onUpdate:selected': (value: boolean) => wrapper.setProps({ selected: value }),
      ...props,
    },
    slots: { default: 'CC0' },
  })
  return wrapper
}

describe('ChoiceChip', () => {
  it('toggles and reports aria-pressed', async () => {
    const wrapper = mountChip({})
    const button = wrapper.get('button')
    expect(button.attributes('aria-pressed')).toBe('false')
    await button.trigger('click')
    expect(wrapper.props('selected')).toBe(true)
    expect(button.attributes('aria-pressed')).toBe('true')
    await button.trigger('click')
    expect(wrapper.props('selected')).toBe(false)
  })

  it('is a toggle button, not a radio', () => {
    const button = mountChip({}).get('button')
    expect(button.attributes('role')).toBeUndefined()
    expect(button.attributes('aria-checked')).toBeUndefined()
  })
})
