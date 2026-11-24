// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import ActionMenu from './ActionMenu.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

async function open(items: Array<Record<string, unknown>>) {
  const wrapper = mount(ActionMenu, { props: { label: 'Actions', items: items as never }, attachTo: document.body })
  await wrapper.get('button[aria-label="Actions"]').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  return { wrapper, entries: [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')] }
}

describe('ActionMenu', () => {
  it('emits the value of the picked item', async () => {
    const { wrapper, entries } = await open([{ value: 'rename', label: 'Rename' }])
    entries[0]!.click()
    expect(wrapper.emitted('select')).toHaveLength(1)
    expect(wrapper.emitted('select')?.[0]).toEqual(['rename'])
  })

  it('renders an item with an href as a link and still emits select', async () => {
    const { wrapper, entries } = await open([
      { value: 'open', label: 'Open', href: 'https://example.org/open' },
      { value: 'rename', label: 'Rename' },
    ])
    expect(entries.map((entry) => [entry.tagName, entry.getAttribute('href')])).toEqual([
      ['A', 'https://example.org/open'],
      ['DIV', null],
    ])
    entries[0]!.addEventListener('click', (event) => event.preventDefault())
    entries[0]!.click()
    expect(wrapper.emitted('select')).toEqual([['open']])
  })

  it('follows a link item with the keyboard, firing select once', async () => {
    const { wrapper, entries } = await open([{ value: 'open', label: 'Open', href: 'https://example.org/open' }])
    const clicks: Event[] = []
    entries[0]!.addEventListener('click', (event) => {
      event.preventDefault()
      clicks.push(event)
    })
    entries[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(clicks).toHaveLength(1)
    expect(wrapper.emitted('select')).toEqual([['open']])
  })

  it('renders a disabled item with an href as a plain, inert item', async () => {
    const { wrapper, entries } = await open([{ value: 'open', label: 'Open', href: 'https://example.org/open', disabled: true }])
    expect(entries[0]!.tagName).toBe('DIV')
    expect(entries[0]!.hasAttribute('href')).toBe(false)
    expect(document.body.querySelector('[role="menu"] a')).toBeNull()
    entries[0]!.click()
    expect(wrapper.emitted('select')).toBeUndefined()
  })
})
