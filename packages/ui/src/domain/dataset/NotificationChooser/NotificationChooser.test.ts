// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import NotificationChooser from './NotificationChooser.vue'

const choices = [
  { id: 'schema', label: 'Schema change', description: 'Fields added, removed or retyped' },
  { id: 'outage', label: 'Data outage', description: 'No new data', disabled: true, disabledReason: 'Not available on an archived dataset' },
]

describe('NotificationChooser', () => {
  it('lists every type with its description as a checkbox', () => {
    const wrapper = mount(NotificationChooser, { props: { choices, selected: ['schema'] } })
    const boxes = wrapper.findAll('input[type="checkbox"]')
    expect(boxes).toHaveLength(2)
    expect((boxes[0]!.element as HTMLInputElement).checked).toBe(true)
    expect(wrapper.text()).toContain('Fields added, removed or retyped')
  })

  it('adds and removes a type from the selection', async () => {
    const wrapper = mount(NotificationChooser, {
      props: { choices: [choices[0]!], selected: [], 'onUpdate:selected': (v: string[]) => wrapper.setProps({ selected: v }) },
    })
    await wrapper.get('input').setValue(true)
    expect(wrapper.props('selected')).toEqual(['schema'])
    await wrapper.get('input').setValue(false)
    expect(wrapper.props('selected')).toEqual([])
  })

  it('disables a type that cannot fire and says why', () => {
    const wrapper = mount(NotificationChooser, { props: { choices, selected: ['outage'] } })
    const box = wrapper.findAll('input')[1]!
    expect(box.attributes('disabled')).toBeDefined()
    expect((box.element as HTMLInputElement).checked).toBe(false)
    expect(wrapper.text()).toContain('Not available on an archived dataset')
  })

  it('draws the extra input of a selected type only', () => {
    const wrapper = mount(NotificationChooser, {
      props: { choices: [choices[0]!], selected: [] },
      slots: { 'detail-schema': '<span data-test="detail">30 min</span>' },
    })
    expect(wrapper.find('[data-test="detail"]').exists()).toBe(true)
  })

  it('emits save and links to the account settings', async () => {
    const wrapper = mount(NotificationChooser, { props: { choices } })
    await wrapper.findAll('button').find((b) => b.text() === 'Save notifications')!.trigger('click')
    expect(wrapper.emitted('save')).toHaveLength(1)
    expect(wrapper.get('a').attributes('href')).toBe('/account/notifications?tab=settings')
  })

  it('toggles delivery channels independently', async () => {
    const wrapper = mount(NotificationChooser, {
      props: {
        choices,
        deliveries: [{ id: 'in-app', label: 'In-app' }, { id: 'email', label: 'Email' }],
        delivery: ['in-app'],
        'onUpdate:delivery': (v: string[]) => wrapper.setProps({ delivery: v }),
      },
    })
    await wrapper.findAll('button').find((b) => b.text() === 'Email')!.trigger('click')
    expect(wrapper.props('delivery')).toEqual(['in-app', 'email'])
  })
})
