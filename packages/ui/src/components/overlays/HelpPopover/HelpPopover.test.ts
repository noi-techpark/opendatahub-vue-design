// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import HelpPopover from './HelpPopover.vue'

function setup() {
  return mount(HelpPopover, {
    props: { label: 'About the notation' },
    slots: { default: 'A * is a wildcard.' },
    attachTo: document.body,
  })
}

describe('HelpPopover', () => {
  it('is a named button that starts closed', () => {
    const wrapper = setup()
    const button = wrapper.get('button')
    expect(button.attributes('aria-label')).toBe('About the notation')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(wrapper.text()).not.toContain('wildcard')
  })

  it('opens and closes with the button, which points at the text it reveals', async () => {
    const wrapper = setup()
    const button = wrapper.get('button')
    await button.trigger('click')
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(wrapper.get(`#${button.attributes('aria-controls')}`).text()).toBe('A * is a wildcard.')
    await button.trigger('click')
    expect(wrapper.text()).not.toContain('wildcard')
  })

  it('closes on Escape and returns the focus to the button', async () => {
    const wrapper = setup()
    const button = wrapper.get('button')
    await button.trigger('click')
    await button.trigger('keydown', { key: 'Escape' })
    expect(wrapper.text()).not.toContain('wildcard')
    expect(document.activeElement).toBe(button.element)
  })

  it('closes on a press outside it', async () => {
    const wrapper = setup()
    await wrapper.get('button').trigger('click')
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).not.toContain('wildcard')
  })
})
