// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import HelpPopover from './HelpPopover.vue'

const wrappers: VueWrapper[] = []

function setup(): VueWrapper {
  const wrapper = mount(HelpPopover, {
    props: { label: 'About the notation' },
    slots: { default: 'A * is a wildcard.' },
    attachTo: document.body,
  })
  wrappers.push(wrapper)
  return wrapper
}

const content = () => document.body.querySelector('[role="dialog"]')

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('HelpPopover', () => {
  it('is a named button that starts closed', () => {
    const wrapper = setup()
    const button = wrapper.get('button')
    expect(button.attributes('aria-label')).toBe('About the notation')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(content()).toBeNull()
  })

  it('opens and closes with the button, drawing a named dialog with the text', async () => {
    const wrapper = setup()
    const button = wrapper.get('button')
    await button.trigger('click')
    await flushPromises()
    expect(button.attributes('aria-expanded')).toBe('true')
    expect(content()?.textContent).toContain('A * is a wildcard.')
    expect(content()?.getAttribute('aria-label')).toBe('About the notation')
    await button.trigger('click')
    await flushPromises()
    expect(content()).toBeNull()
  })

  it('closes on Escape', async () => {
    const wrapper = setup()
    await wrapper.get('button').trigger('click')
    await flushPromises()
    content()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(content()).toBeNull()
  })

  it('closes when the focus leaves it', async () => {
    const wrapper = setup()
    const outside = document.createElement('button')
    document.body.append(outside)
    await wrapper.get('button').trigger('click')
    await flushPromises()
    outside.focus()
    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    await flushPromises()
    expect(content()).toBeNull()
    outside.remove()
  })
})
