// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SearchBar from './SearchBar.vue'

function setup(query = '', clearLabel: string | null = 'Clear the search') {
  const wrapper = mount(SearchBar, {
    attachTo: document.body,
    props: {
      query,
      clearLabel: clearLabel ?? undefined,
      'onUpdate:query': (value: string) => wrapper.setProps({ query: value }),
    },
  })
  return wrapper
}

const clearButton = (wrapper: ReturnType<typeof setup>, name = 'Clear the search') =>
  wrapper.find(`button[aria-label="${name}"]`)

describe('SearchBar clear', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('is opt-in: without clearLabel there is no button and Escape leaves the text', async () => {
    const wrapper = setup('park', null)
    expect(wrapper.findAll('button')).toHaveLength(1)
    await wrapper.get('input').trigger('keydown', { key: 'Escape' })
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('park')
    expect(wrapper.emitted('clear')).toBeUndefined()
    wrapper.unmount()
  })

  it('has no clear button while the field is empty', () => {
    const wrapper = setup()
    expect(clearButton(wrapper).exists()).toBe(false)
    wrapper.unmount()
  })

  it('shows the button once the field holds text, named by clearLabel, after the field in the tab order', async () => {
    const wrapper = setup('park')
    expect(clearButton(wrapper).exists()).toBe(true)
    const order = wrapper.findAll('input, button').map((node) => node.element.tagName)
    expect(order.slice(0, 2)).toEqual(['INPUT', 'BUTTON'])
    await wrapper.setProps({ clearLabel: 'Suche leeren' })
    expect(clearButton(wrapper, 'Suche leeren').exists()).toBe(true)
    wrapper.unmount()
  })

  it('empties the field, emits clear and keeps the focus in the field', async () => {
    const wrapper = setup('park')
    await clearButton(wrapper).trigger('click')
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(document.activeElement).toBe(wrapper.get('input').element)
    expect(clearButton(wrapper).exists()).toBe(false)
    wrapper.unmount()
  })

  it('clears on Escape and stops the key there, so a dialog around the bar stays open; an empty field passes it on', async () => {
    const seen = vi.fn()
    window.addEventListener('keydown', seen)
    const wrapper = setup('park')
    await wrapper.get('input').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(seen).not.toHaveBeenCalled()
    await wrapper.get('input').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(seen).toHaveBeenCalledTimes(1)
    window.removeEventListener('keydown', seen)
    wrapper.unmount()
  })
})
