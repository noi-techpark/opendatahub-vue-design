// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import AppHeader from './AppHeader.vue'

const user = { name: 'Anna Bauer', initials: 'AB' }

describe('AppHeader logo and position', () => {
  it('links the logo to the given destination in the same tab, named by its alt text', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', logoAlt: 'Open Data Hub', logoHref: 'https://example.org' } })
    const link = wrapper.get('a[href="https://example.org"]')
    expect(link.get('img').attributes('alt')).toBe('Open Data Hub')
    expect(link.attributes('target')).toBeUndefined()
  })

  it('carries no production host: without logoHref the logo is an image, not a link', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', logoAlt: 'Open Data Hub' } })
    expect(wrapper.html()).not.toContain('opendatahub.com')
    const logo = wrapper.get('img[alt="Open Data Hub"]')
    expect(logo.element.closest('a')).toBeNull()
  })

  it('is pinned to the top, above the page and below overlays', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform' } })
    expect(wrapper.get('header').classes()).toEqual(expect.arrayContaining(['sticky', 'top-0', 'z-30']))
    expect(wrapper.get('header').attributes('data-odh-header')).toBeDefined()
  })
})

describe('AppHeader signed-in state', () => {
  it('stays unchanged without a user', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform' } })
    expect(wrapper.find('a[aria-label^="Account"]').exists()).toBe(false)
    expect(wrapper.find('button[aria-label^="Notifications"]').exists()).toBe(false)
  })

  it('shows the avatar as the account link', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', user, accountHref: '/me' } })
    const link = wrapper.get('a[href="/me"]')
    expect(link.text()).toContain('AB')
    expect(link.text()).toContain('Account: Anna Bauer')
  })

  it('draws the bell with an unread count only when notifications are provided', () => {
    const wrapper = mount(AppHeader, {
      props: { productName: 'Data / Platform', user, notificationCount: 2 },
      slots: { notifications: '<p>List</p>' },
    })
    const bell = wrapper.get('button[aria-label="Notifications, 2 unread"]')
    expect(bell.text()).toBe('2')
    expect(bell.attributes('aria-haspopup')).toBe('dialog')
  })

  it('draws the environment beside the wordmark and outside its link', () => {
    const wrapper = mount(AppHeader, {
      props: { productName: 'Data / Platform', homeHref: '/' },
      slots: { environment: '<span data-testid="env">TEST</span>' },
    })
    const wordmark = wrapper.get('a[href="/"]')
    const env = wrapper.get('[data-testid="env"]')
    expect(wordmark.element.contains(env.element)).toBe(false)
    expect(wordmark.element.nextElementSibling).toBe(env.element)
  })

  it('omits the badge at zero', () => {
    const wrapper = mount(AppHeader, {
      props: { productName: 'Data / Platform', user, notificationCount: 0 },
      slots: { notifications: '<p>List</p>' },
    })
    expect(wrapper.get('button[aria-label="Notifications"]').text()).toBe('')
  })
})

describe('AppHeader link component', () => {
  const Link = { props: ['to'], template: '<a data-router :href="to"><slot /></a>' }

  it('renders `to` items and the wordmark through linkAs, `href` items as plain anchors', () => {
    const wrapper = mount(AppHeader, {
      props: {
        productName: 'Data / Platform',
        linkAs: Link,
        homeTo: '/',
        navItems: [
          { label: 'Datasets', to: '/datasets' },
          { label: 'About', href: 'https://example.com' },
        ],
      },
    })
    const nav = wrapper.get('nav')
    expect(nav.get('a[href="/datasets"]').attributes('data-router')).toBeDefined()
    expect(nav.get('a[href="https://example.com"]').attributes('data-router')).toBeUndefined()
    expect(wrapper.get('a[href="/"]').attributes('data-router')).toBeDefined()
  })
})

describe('AppHeader frame', () => {
  it('spans the full width with page gutters, so the logo stays at the left edge on wide screens', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform' } })
    const inner = wrapper.get('header > div').classes()
    expect(inner).not.toContain('max-w-container')
    expect(inner).toContain('w-full')
    expect(inner).toContain('lg:px-10')
  })
})

describe('AppHeader navigation items', () => {
  const navItems = [
    { label: 'Datasets', href: '/datasets', current: true },
    { label: 'About', href: '/about' },
  ]

  it('stretches the links over the bar, so the label is centred and the underline takes no room from it', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', navItems } })
    const nav = wrapper.get('nav')
    expect(nav.classes()).toContain('self-stretch')
    const link = nav.get('a[href="/datasets"]')
    expect(link.classes()).toContain('items-center')
    expect(link.classes()).toContain('after:absolute')
    expect(link.classes()).toContain('after:bottom-0')
    expect(link.classes().some((c) => /^(p[tby]|border-b)/.test(c))).toBe(false)
  })

  it('marks the current page with the accent underline and gives the others a hover underline', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', navItems } })
    const nav = wrapper.get('nav')
    const current = nav.get('a[href="/datasets"]')
    expect(current.attributes('aria-current')).toBe('page')
    expect(current.classes()).toContain('after:bg-accent')
    expect(nav.get('a[href="/about"]').classes()).toContain('hover:after:bg-line-strong')
  })
})

describe('AppHeader account menu', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  async function open(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
    const wrapper = mount(AppHeader, {
      props: { productName: 'Data / Platform', user, signOutLabel: 'Sign out', accountHref: '/me', ...props },
      attrs,
      attachTo: document.body,
    })
    await wrapper.get('button[aria-haspopup="menu"]').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    return wrapper
  }

  it('keeps the plain avatar link without a sign-out label', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', user, accountHref: '/me' } })
    expect(wrapper.get('a[href="/me"]').text()).toContain('Account: Anna Bauer')
    expect(wrapper.find('button[aria-haspopup="menu"]').exists()).toBe(false)
  })

  it('turns the avatar into a menu trigger when a sign-out label is given', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', user, signOutLabel: 'Sign out' } })
    const trigger = wrapper.get('button[aria-haspopup="menu"]')
    expect(trigger.text()).toContain('Account: Anna Bauer')
    expect(wrapper.find('a[href="/me"]').exists()).toBe(false)
  })

  it('lists the person, a profile link and the sign-out entry', async () => {
    const wrapper = await open({ profileLabel: 'Mein Profil' })
    const items = [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Mein Profil', 'Sign out'])
    expect(items[0]!.tagName).toBe('A')
    expect(items[0]!.getAttribute('href')).toBe('/me')
    expect(document.body.querySelector('[role="menu"]')?.textContent).toContain('Anna Bauer')
    wrapper.unmount()
  })

  it('emits signOut when the entry is picked', async () => {
    const wrapper = await open()
    const items = [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    items[1]!.click()
    expect(wrapper.emitted('signOut')).toHaveLength(1)
    wrapper.unmount()
  })

  it('routes the profile link through linkAs when accountTo is set', async () => {
    const Link = { props: ['to'], template: '<a data-router :href="to"><slot /></a>' }
    const wrapper = await open({ accountTo: '/account', linkAs: Link })
    const link = document.body.querySelector<HTMLElement>('[role="menuitem"]')!
    expect(link.getAttribute('data-router')).not.toBeNull()
    expect(link.getAttribute('href')).toBe('/account')
    wrapper.unmount()
  })
})

describe('AppHeader texts', () => {
  it('names the close icon of the menu drawer from the closeLabel prop', async () => {
    const wrapper = mount(AppHeader, {
      props: { productName: 'Data / Platform', closeLabel: 'Schließen' },
      attachTo: document.body,
    })
    await wrapper.get('button[aria-label="Menu"]').trigger('click')
    await flushPromises()
    expect(document.body.querySelector('button[aria-label="Schließen"]')).not.toBeNull()
    wrapper.unmount()
    document.body.innerHTML = ''
  })
})

describe('AppHeader in a host that underlines links', () => {
  it('draws the wordmark and the navigation, in the bar and in the drawer, without an underline', async () => {
    const wrapper = mount(AppHeader, {
      props: { productName: 'Data / Platform', navItems: [{ label: 'Datasets', href: '#datasets' }] },
      attachTo: document.body,
    })
    expect(wrapper.get('a[href="/"]').classes()).toContain('no-underline')
    expect(wrapper.get('nav a').classes()).toContain('no-underline')
    await wrapper.get('button[aria-label="Menu"]').trigger('click')
    await flushPromises()
    expect(document.body.querySelector('[role="dialog"] nav a')!.classList).toContain('no-underline')
    wrapper.unmount()
    document.body.innerHTML = ''
  })
})

describe('AppHeader accessible names', () => {
  it('names the wordmark link by its visible lines, with no aria-label that could disagree with them', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Open Data Hub / Console' } })
    const wordmark = wrapper.get('a[href="/"]')
    expect(wordmark.attributes('aria-label')).toBeUndefined()
    expect(wordmark.findAll('span.block').map((line) => [line.text(), line.attributes('aria-hidden')])).toEqual([
      ['Open Data Hub', undefined],
      ['Console', undefined],
    ])
  })

  it('names the avatar by hidden text after the visible initials instead of an aria-label', () => {
    const wrapper = mount(AppHeader, { props: { productName: 'Data / Platform', user, accountHref: '/me' } })
    const link = wrapper.get('a[href="/me"]')
    expect(link.attributes('aria-label')).toBeUndefined()
    expect(link.get('.sr-only').text()).toBe('Account: Anna Bauer')
  })

  it('opens the avatar menu without hiding the rest of the page from assistive technology', async () => {
    const wrapper = mount(AppHeader, {
      props: { productName: 'Data / Platform', user, signOutLabel: 'Sign out' },
      attachTo: document.body,
    })
    await wrapper.get('button[aria-haspopup="menu"]').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(document.body.querySelector('[role="menu"]')).not.toBeNull()
    expect(wrapper.element.getAttribute('aria-hidden')).toBeNull()
    expect(document.body.querySelector('[data-aria-hidden]')).toBeNull()
    wrapper.unmount()
    document.body.innerHTML = ''
  })
})
