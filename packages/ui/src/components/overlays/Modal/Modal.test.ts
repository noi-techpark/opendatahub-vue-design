// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Modal from './Modal.vue'

const dialog = () => document.body.querySelector<HTMLElement>('[role="dialog"]')

describe('Modal', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('renders nothing while closed', () => {
    const wrapper = mount(Modal, { props: { open: false, title: 'Save' }, attachTo: document.body })
    expect(dialog()).toBeNull()
    wrapper.unmount()
  })

  it('names the dialog by its title and describes it by the description', async () => {
    const wrapper = mount(Modal, {
      props: { open: true, title: 'Remove bookmark?', description: 'Also turns off notifications.' },
      attachTo: document.body,
    })
    await wrapper.vm.$nextTick()
    const el = dialog()!
    const title = document.getElementById(el.getAttribute('aria-labelledby')!)
    const description = document.getElementById(el.getAttribute('aria-describedby')!)
    expect(title?.textContent?.trim()).toBe('Remove bookmark?')
    expect(description?.textContent?.trim()).toBe('Also turns off notifications.')
    wrapper.unmount()
  })

  it('omits aria-describedby without a description', async () => {
    const wrapper = mount(Modal, { props: { open: true, title: 'Save' }, attachTo: document.body })
    await wrapper.vm.$nextTick()
    expect(dialog()!.hasAttribute('aria-describedby')).toBe(false)
    wrapper.unmount()
  })

  it('renders the default and footer slots', async () => {
    const wrapper = mount(Modal, {
      props: { open: true, title: 'Save' },
      slots: { default: '<p data-test="body">Body</p>', footer: '<button data-test="done">Done</button>' },
      attachTo: document.body,
    })
    await wrapper.vm.$nextTick()
    expect(dialog()!.querySelector('[data-test="body"]')).not.toBeNull()
    expect(dialog()!.querySelector('[data-test="done"]')).not.toBeNull()
    wrapper.unmount()
  })

  it('emits update:open when the close button is used', async () => {
    const wrapper = mount(Modal, { props: { open: true, title: 'Save', closeLabel: 'Close dialog' }, attachTo: document.body })
    await wrapper.vm.$nextTick()
    document.body.querySelector<HTMLButtonElement>('button[aria-label="Close dialog"]')!.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    wrapper.unmount()
  })

  it('moves focus into the dialog when it opens', async () => {
    const wrapper = mount(Modal, { props: { open: true, title: 'Save' }, attachTo: document.body })
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dialog()!.contains(document.activeElement)).toBe(true)
    wrapper.unmount()
  })

  it('closes on Escape', async () => {
    const wrapper = mount(Modal, { props: { open: true, title: 'Save' }, attachTo: document.body })
    await wrapper.vm.$nextTick()
    dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    wrapper.unmount()
  })
})
