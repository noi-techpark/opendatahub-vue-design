// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SegmentedControl from './SegmentedControl.vue'

const options = [
  { value: 'categories', label: 'Categories' },
  { value: 'flat', label: 'Flat' },
]

function setup(props: Record<string, unknown> = {}) {
  const wrapper = mount(SegmentedControl, {
    props: {
      options,
      modelValue: 'categories',
      'onUpdate:modelValue': (value: string | undefined) => wrapper.setProps({ modelValue: value }),
      ...props,
    },
    attachTo: document.body,
  })
  return wrapper
}

describe('SegmentedControl', () => {
  it('updates the model when another option is selected', async () => {
    const wrapper = setup()
    await wrapper.findAll('button')[1]!.trigger('click')
    expect(wrapper.props('modelValue')).toBe('flat')
    wrapper.unmount()
  })

  it('keeps the value when the active option is clicked and allowDeselect is off', async () => {
    const wrapper = setup()
    await wrapper.findAll('button')[0]!.trigger('click')
    expect(wrapper.props('modelValue')).toBe('categories')
    expect(wrapper.findAll('button')[0]!.attributes('data-state')).toBe('on')
    wrapper.unmount()
  })

  it('clears the value when the active option is clicked and allowDeselect is on', async () => {
    const wrapper = setup({ allowDeselect: true })
    await wrapper.findAll('button')[0]!.trigger('click')
    expect(wrapper.props('modelValue')).toBeUndefined()
    wrapper.unmount()
  })
})
