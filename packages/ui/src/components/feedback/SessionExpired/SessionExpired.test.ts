// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SessionExpired from './SessionExpired.vue'

const props = {
  open: true,
  title: 'Your session ended',
  message: 'Sign in again to continue.',
  signInAgainLabel: 'Sign in again',
  signOutLabel: 'Sign out',
  closeLabel: 'Close',
}

const dialog = () => document.body.querySelector<HTMLElement>('[role="dialog"]')
const banner = () => document.body.querySelector<HTMLElement>('[data-testid="session-expired"]')
const button = (root: ParentNode, name: string) =>
  [...root.querySelectorAll('button')].find((candidate) => candidate.textContent?.trim() === name)

function mountOpen(extra: Record<string, unknown> = {}) {
  return mount(SessionExpired, { props: { ...props, ...extra }, attachTo: document.body })
}

function pressEscape() {
  dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
}

describe('SessionExpired', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('shows neither dialog nor banner while closed', async () => {
    mountOpen({ open: false })
    await flushPromises()
    expect(dialog()).toBeNull()
    expect(banner()).toBeNull()
  })

  it('opens a dialog named by its title and described by its message', async () => {
    mountOpen()
    await flushPromises()
    const open = dialog()!
    expect(document.getElementById(open.getAttribute('aria-labelledby')!)?.textContent).toContain('Your session ended')
    expect(document.getElementById(open.getAttribute('aria-describedby')!)?.textContent).toContain('Sign in again to continue.')
  })

  it('emits signInAgain and signOut from the dialog', async () => {
    const wrapper = mountOpen()
    await flushPromises()
    button(dialog()!, 'Sign in again')!.click()
    button(dialog()!, 'Sign out')!.click()
    expect(wrapper.emitted('signInAgain')).toHaveLength(1)
    expect(wrapper.emitted('signOut')).toHaveLength(1)
  })

  it('shows why the last attempt failed', async () => {
    mountOpen({ failure: 'The sign-in window was closed.' })
    await flushPromises()
    expect(dialog()!.querySelector('[role="alert"]')?.textContent).toContain('The sign-in window was closed.')
  })

  it.each([
    ['Escape', () => pressEscape()],
    ['the close button', () => document.body.querySelector<HTMLElement>('button[aria-label="Close"]')!.click()],
  ])('keeps asking on the page as a banner when dismissed with %s', async (_how, dismiss) => {
    const wrapper = mountOpen()
    await flushPromises()
    dismiss()
    await flushPromises()
    expect(dialog()).toBeNull()
    expect(banner()!.textContent).toContain('Your session ended')
    button(banner()!, 'Sign in again')!.click()
    button(banner()!, 'Sign out')!.click()
    expect(wrapper.emitted('signInAgain')).toHaveLength(1)
    expect(wrapper.emitted('signOut')).toHaveLength(1)
  })

  it('shows neither once the parent closes it, and opens the dialog again for the next expiry', async () => {
    const wrapper = mountOpen()
    await flushPromises()
    pressEscape()
    await flushPromises()
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(banner()).toBeNull()
    expect(dialog()).toBeNull()
    await wrapper.setProps({ open: true })
    await flushPromises()
    expect(dialog()).not.toBeNull()
    expect(banner()).toBeNull()
  })
})
