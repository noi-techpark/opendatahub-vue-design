// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import ChoiceChipGroup from './ChoiceChipGroup.vue'

const options = [
  { value: 'read', label: 'Read-only' },
  { value: 'stream', label: 'Real-time streams' },
  { value: 'write', label: 'Read-write', disabled: true },
  { value: 'full', label: 'Full access' },
]

function setup(props: Record<string, unknown> = {}) {
  const wrapper = mount(ChoiceChipGroup, {
    props: {
      options,
      label: 'Presets',
      modelValue: 'read',
      'onUpdate:modelValue': (value: string | undefined) => wrapper.setProps({ modelValue: value }),
      ...props,
    },
    attachTo: document.body,
  })
  return wrapper
}

const radios = (wrapper: ReturnType<typeof setup>) => wrapper.findAll('[role="radio"]')
const settle = () => new Promise((resolve) => setTimeout(resolve, 10))

describe('ChoiceChipGroup', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('is a named radiogroup of radios, checked per the model', () => {
    const wrapper = setup()
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-label')).toBe('Presets')
    expect(radios(wrapper).map((r) => r.attributes('aria-checked'))).toEqual(['true', 'false', 'false', 'false'])
    wrapper.unmount()
  })

  it('can be named by a visible element instead', () => {
    const wrapper = setup({ label: undefined, labelledby: 'presets-heading' })
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-labelledby')).toBe('presets-heading')
    wrapper.unmount()
  })

  it('selects on click and keeps the choice when it is clicked again', async () => {
    const wrapper = setup()
    await radios(wrapper)[1]!.trigger('click')
    expect(wrapper.props('modelValue')).toBe('stream')
    await radios(wrapper)[1]!.trigger('click')
    expect(wrapper.props('modelValue')).toBe('stream')
    wrapper.unmount()
  })

  it('is one tab stop, and focus moves to the chosen pill, or the first while nothing is chosen', async () => {
    const wrapper = setup({ modelValue: 'stream' })
    await wrapper.vm.$nextTick()
    expect(wrapper.get('[role="radiogroup"]').attributes('tabindex')).toBe('0')
    expect(radios(wrapper).every((r) => r.attributes('tabindex') === '-1')).toBe(true)
    wrapper.get<HTMLElement>('[role="radiogroup"]').element.focus()
    await settle()
    expect(document.activeElement).toBe(radios(wrapper)[1]!.element)
    wrapper.unmount()

    const empty = setup({ modelValue: undefined })
    await empty.vm.$nextTick()
    empty.get<HTMLElement>('[role="radiogroup"]').element.focus()
    await settle()
    expect(document.activeElement).toBe(radios(empty)[0]!.element)
    empty.unmount()
  })

  it('moves and selects with the arrow keys, skipping disabled pills and wrapping at the ends', async () => {
    const wrapper = setup({ modelValue: 'stream' })
    const press = async (key: string) => {
      const active = document.activeElement as HTMLElement
      active.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
      await settle()
      active.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }))
    }
    await wrapper.vm.$nextTick()
    const second = radios(wrapper)[1]!.element as HTMLElement
    second.focus()
    await press('ArrowRight')
    expect(wrapper.props('modelValue')).toBe('full')
    await press('ArrowRight')
    expect(wrapper.props('modelValue')).toBe('read')
    await press('ArrowLeft')
    expect(wrapper.props('modelValue')).toBe('full')
    wrapper.unmount()
  })

  it('does not select a disabled pill', async () => {
    const wrapper = setup()
    expect(radios(wrapper)[2]!.attributes('disabled')).toBeDefined()
    await radios(wrapper)[2]!.trigger('click')
    expect(wrapper.props('modelValue')).toBe('read')
    wrapper.unmount()
  })
})
