// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ChoiceCard from './ChoiceCard.vue'

const group = {
  components: { ChoiceCard },
  data: () => ({ type: 'dataset' }),
  template: `
    <div>
      <ChoiceCard v-model="type" name="type" value="dataset" title="Dataset access" description="Get access" />
      <ChoiceCard v-model="type" name="type" value="support" title="Support" />
    </div>`,
}

describe('ChoiceCard', () => {
  it('reflects the model on the radios', () => {
    const inputs = mount(group).findAll('input')
    expect((inputs[0]!.element as HTMLInputElement).checked).toBe(true)
    expect((inputs[1]!.element as HTMLInputElement).checked).toBe(false)
  })

  it('selects one card at a time through v-model', async () => {
    const wrapper = mount(group)
    const inputs = wrapper.findAll('input')
    await inputs[1]!.setValue(true)
    expect((wrapper.vm as unknown as { type: string }).type).toBe('support')
    expect((inputs[0]!.element as HTMLInputElement).checked).toBe(false)
  })

  it('shares the radio name and links the description', () => {
    const inputs = mount(group).findAll('input')
    expect(inputs.map((input) => input.attributes('name'))).toEqual(['type', 'type'])
    const describedBy = inputs[0]!.attributes('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(inputs[1]!.attributes('aria-describedby')).toBeUndefined()
  })

  it('does not select when disabled', () => {
    const wrapper = mount(ChoiceCard, { props: { name: 'n', value: 'a', title: 'A', disabled: true } })
    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
  })
})
