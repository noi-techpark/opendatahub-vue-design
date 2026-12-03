// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import MorePopover from './MorePopover.vue'

const wrappers: VueWrapper[] = []

function setup(): VueWrapper {
  const wrapper = mount(MorePopover, {
    props: { label: 'All providers' },
    slots: { default: '+2', content: '<ul><li>SASA</li><li>STA</li></ul>' },
    attachTo: document.body,
  })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('MorePopover', () => {
  it('is a button whose name is its visible count followed by label, closed at first', () => {
    const wrapper = setup()
    const button = wrapper.get('button')
    expect(button.text()).toMatch(/^\+2\s*All providers$/)
    expect(button.get('.sr-only').text()).toBe('All providers')
    expect(button.attributes('aria-label')).toBeUndefined()
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
  })

  it('opens a named dialog with the whole list, and closes on Escape', async () => {
    const wrapper = setup()
    await wrapper.get('button').trigger('click')
    await flushPromises()
    const dialog = document.body.querySelector('[role="dialog"]')!
    expect(dialog.getAttribute('aria-label')).toBe('All providers')
    expect(dialog.textContent).toContain('SASA')
    expect(dialog.textContent).toContain('STA')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
  })
})
