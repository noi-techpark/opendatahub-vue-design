// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SiteShell from './SiteShell.vue'

const props = {
  productName: 'Data / Platform',
  navItems: [{ label: 'Datasets', href: '#datasets' }],
  requestLink: { label: 'Send a request', href: '#request' },
  signInLink: { label: 'Log in', href: '#login' },
  registerLink: { label: 'Register', href: '#register' },
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('SiteShell', () => {
  it('draws the links of the site header and, for a visitor, Log in and Register', () => {
    const wrapper = mount(SiteShell, { props })
    const header = wrapper.get('header')
    expect(header.get('a[href="#request"]').text()).toBe('Send a request')
    expect(header.get('a[href="#login"]').text()).toBe('Log in')
    expect(header.get('a[href="#register"]').text()).toBe('Register')
  })

  it('shows the avatar as the account link instead of Log in and Register once signed in', () => {
    const wrapper = mount(SiteShell, {
      props: { ...props, user: { name: 'Anna Bauer', initials: 'AB' }, accountHref: '#profile', accountLabel: 'Account' },
    })
    expect(wrapper.find('a[href="#profile"]').text()).toContain('Account: Anna Bauer')
    expect(wrapper.find('a[href="#login"]').exists()).toBe(false)
    expect(wrapper.find('a[href="#register"]').exists()).toBe(false)
    expect(wrapper.find('a[href="#request"]').exists()).toBe(true)
  })

  it('draws a bell only when the notifications slot is given', () => {
    const user = { name: 'Anna Bauer', initials: 'AB' }
    expect(mount(SiteShell, { props: { ...props, user } }).find('button[aria-label^="Notifications"]').exists()).toBe(false)
    const wrapper = mount(SiteShell, {
      props: { ...props, user, notificationCount: 2 },
      slots: { notifications: '<p>List</p>' },
    })
    expect(wrapper.find('button[aria-label="Notifications, 2 unread"]').exists()).toBe(true)
  })

  it('emits for a Log in and a Register without a destination', async () => {
    const wrapper = mount(SiteShell, {
      props: { ...props, signInLink: { label: 'Log in' }, registerLink: { label: 'Register' } },
    })
    const buttons = wrapper.findAll('header button').filter((b) => ['Log in', 'Register'].includes(b.text()))
    await buttons.find((b) => b.text() === 'Log in')!.trigger('click')
    await buttons.find((b) => b.text() === 'Register')!.trigger('click')
    expect(wrapper.emitted('signIn')).toHaveLength(1)
    expect(wrapper.emitted('register')).toHaveLength(1)
  })

  it('puts the header actions before the standard ones, in the bar and in the menu', async () => {
    const wrapper = mount(SiteShell, {
      props,
      attachTo: document.body,
      slots: { 'header-actions': '<span data-testid="extra">Language</span>' },
    })
    const bar = wrapper.get('header').element.querySelector('[data-testid="extra"]')!
    expect(bar.nextElementSibling?.getAttribute('href')).toBe('#request')
    await wrapper.get('button[aria-haspopup="dialog"]').trigger('click')
    await flushPromises()
    expect(document.body.querySelector('[role="dialog"] [data-testid="extra"]')).not.toBeNull()
    expect(document.body.querySelector('[role="dialog"] a[href="#register"]')).not.toBeNull()
    wrapper.unmount()
  })

  it('draws the environment beside the wordmark and leaves the page full width', () => {
    const wrapper = mount(SiteShell, {
      props,
      slots: { environment: '<span data-testid="env">LOCAL</span>', default: '<p>Page</p>' },
    })
    expect(wrapper.get('header [data-testid="env"]').text()).toBe('LOCAL')
    expect(wrapper.get('main#main').element.className).not.toMatch(/max-w-|container|mx-auto/)
    expect(wrapper.get('main > p').text()).toBe('Page')
  })

  it('has no link to the organisation site beside the buttons; the logo carries it', () => {
    const wrapper = mount(SiteShell, { props: { ...props, logoHref: 'https://opendatahub.com' } })
    const links = wrapper.findAll('header a[href="https://opendatahub.com"]')
    expect(links).toHaveLength(1)
    expect(links[0]!.find('img').exists()).toBe(true)
  })

  it('pins the header to the top of the page', () => {
    const wrapper = mount(SiteShell, { props })
    expect(wrapper.get('header').classes()).toEqual(expect.arrayContaining(['sticky', 'top-0', 'z-30']))
  })

  it('passes fill to its frame', () => {
    const wrapper = mount(SiteShell, { props: { ...props, fill: true } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['h-dvh', 'overflow-clip']))
    expect(wrapper.get('main#main').classes()).toContain('min-h-0')
  })
})
