// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CardButton from './CardButton.vue'

const card = (props: Record<string, unknown> = {}) =>
  mount(CardButton, { props: { title: 'Map', description: 'A map.', ...props } })

describe('CardButton', () => {
  it('has one button, inside the heading, named by the title', () => {
    const wrapper = card()
    expect(wrapper.findAll('button')).toHaveLength(1)
    expect(wrapper.get('h3 button').text()).toBe('Map')
  })

  it('stretches the button over the whole card', () => {
    expect(card().get('button').classes().join(' ')).toContain('after:absolute')
  })

  it('describes the button with the description, and lets a label replace the name', () => {
    const wrapper = card({ label: 'Preview and add Map' })
    const button = wrapper.get('button')
    expect(button.attributes('aria-label')).toBe('Preview and add Map')
    expect(wrapper.get(`#${button.attributes('aria-describedby')}`).text()).toBe('A map.')
  })

  it('emits select on click, and not when disabled', async () => {
    const wrapper = card()
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
    const disabled = card({ disabled: true })
    expect(disabled.get('button').attributes('disabled')).toBeDefined()
  })

  it('hides the visible cue from assistive technology, which hears the name instead', () => {
    const wrapper = card({ cue: 'Preview and add' })
    expect(wrapper.get('[aria-hidden=true]').text()).toBe('Preview and add')
  })
})
