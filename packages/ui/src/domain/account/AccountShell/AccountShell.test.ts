// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AccountShell from './AccountShell.vue'

function mockViewport(desktop: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({
        matches: desktop,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
}

const props = {
  productName: 'Data / Platform',
  user: { name: 'Anna Bauer', initials: 'AB' },
  userSummary: 'Basic access · Individual',
  currentLabel: 'Profile',
  groups: [
    { id: 'admin', label: 'Account administration', items: [{ id: 'profile', label: 'Profile', href: '#profile', current: true }] },
  ],
}

describe('AccountShell', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('renders the sidebar next to the content at lg and above', () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, { props, slots: { default: '<p data-test="page">Page</p>' } })
    expect(wrapper.find('aside nav[aria-label="Account"]').exists()).toBe(true)
    expect(wrapper.find('main [data-test="page"]').exists()).toBe(true)
    expect(wrapper.findAll('button').some((b) => b.text().includes('Profile'))).toBe(false)
  })

  it('keeps the sidebar flush left and lets the content fill the rest of the width', () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, { props, slots: { default: '<p>Page</p>' } })
    expect(wrapper.find('aside').element.parentElement!.className).not.toMatch(/max-w-|mx-auto/)
    expect(wrapper.find('main > *').element.className).not.toMatch(/max-w-/)
  })

  it('pins the header and keeps the sidebar in view under it, scrolling on its own when it is taller', () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, { props })
    expect(wrapper.get('header').classes()).toEqual(expect.arrayContaining(['sticky', 'top-0']))
    expect(wrapper.get('aside').classes()).toEqual(
      expect.arrayContaining(['sticky', 'top-[var(--odh-header-height,65px)]', 'self-stretch', 'overflow-y-auto']),
    )
  })

  it('replaces the sidebar with a section button below lg', () => {
    mockViewport(false)
    const wrapper = mount(AccountShell, { props })
    expect(wrapper.find('aside').exists()).toBe(false)
    const trigger = wrapper.findAll('button').find((b) => b.text().includes('Profile'))!
    expect(trigger.attributes('aria-expanded')).toBe('false')
  })

  it('opens the sidebar in a drawer and closes it when a link is followed', async () => {
    mockViewport(false)
    const wrapper = mount(AccountShell, { props, attachTo: document.body })
    await wrapper.findAll('button').find((b) => b.text().includes('Profile'))!.trigger('click')
    const link = document.body.querySelector<HTMLAnchorElement>('[role="dialog"] a[href="#profile"]')
    expect(link).not.toBeNull()
    link!.addEventListener('click', (e) => e.preventDefault())
    link!.click()
    await vi.waitFor(() => expect(document.body.querySelector('[role="dialog"]')).toBeNull())
    wrapper.unmount()
  })

  it('shows the signed-in header controls', () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, { props: { ...props, notificationCount: 2 }, slots: { notifications: '<p>List</p>' } })
    expect(wrapper.find('a[href="/account"]').text()).toContain('Account: Anna Bauer')
    expect(wrapper.find('button[aria-label="Notifications, 2 unread"]').exists()).toBe(true)
  })

  it('draws the environment slot beside the wordmark, inside the header', () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, { props, slots: { environment: '<span data-testid="env">LOCAL</span>' } })
    expect(wrapper.get('header [data-testid="env"]').text()).toBe('LOCAL')
  })

  it('draws no environment without the slot', () => {
    mockViewport(true)
    expect(mount(AccountShell, { props }).find('[data-testid="env"]').exists()).toBe(false)
  })

  it('has a skip link to the main region, and notices between the header and the sidebar', () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, {
      props: { ...props, skipLabel: 'Zum Inhalt' },
      slots: { notices: '<p data-testid="notice">Heads up</p>', default: 'Page' },
    })
    expect(wrapper.get('a[href="#main"]').text()).toBe('Zum Inhalt')
    expect(wrapper.get('main#main').text()).toBe('Page')
    const order = [...wrapper.element.children].map((child) => child.tagName + (child.getAttribute('data-testid') ?? ''))
    expect(order).toEqual(['A', 'HEADER', 'Pnotice', 'DIV'])
  })

  it('passes the later label to the sidebar', () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, {
      props: {
        ...props,
        laterLabel: 'Bald',
        groups: [{ id: 'a', items: [{ id: 'x', label: 'Webhooks', href: '#x', later: true }] }],
      },
    })
    expect(wrapper.get('aside').text()).toContain('Bald')
  })

  it('names the close icon of the sidebar drawer from closeLabel', async () => {
    mockViewport(false)
    const wrapper = mount(AccountShell, { props: { ...props, closeLabel: 'Schließen' }, attachTo: document.body })
    await wrapper.findAll('button').find((b) => b.text().includes('Profile'))!.trigger('click')
    expect(document.body.querySelector('[role="dialog"] button[aria-label="Schließen"]')).not.toBeNull()
    wrapper.unmount()
  })

  it('turns the avatar into an account menu with a sign-out entry and forwards signOut', async () => {
    mockViewport(true)
    const wrapper = mount(AccountShell, { props: { ...props, signOutLabel: 'Abmelden', profileLabel: 'Profil' }, attachTo: document.body })
    await wrapper.get('button[aria-haspopup="menu"]').trigger('keydown', { key: 'Enter' })
    await vi.waitFor(() => expect(document.body.querySelector('[role="menuitem"]')).not.toBeNull())
    const items = [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Profil', 'Abmelden'])
    items[1]!.click()
    expect(wrapper.emitted('signOut')).toHaveLength(1)
    wrapper.unmount()
  })
})
