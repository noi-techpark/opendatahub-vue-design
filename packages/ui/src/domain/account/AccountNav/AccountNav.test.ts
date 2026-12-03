// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AccountNav from './AccountNav.vue'
import type { AccountNavGroup } from './AccountNav.vue'

const groups: AccountNavGroup[] = [
  { id: 'main', items: [{ id: 'overview', label: 'Overview', href: '#overview', current: true }] },
  {
    id: 'tools',
    label: 'My tools',
    items: [{ id: 'db', label: 'Data Browser', href: '#db', external: true, badge: 'DB' }],
  },
  {
    id: 'admin',
    label: 'Account administration',
    items: [
      { id: 'profile', label: 'Profile', href: '#profile' },
      { id: 'bookmarks', label: 'Bookmarks', href: '#bookmarks', later: true },
      { id: 'webhooks', label: 'Webhooks', href: '#webhooks', later: true, current: true, nested: true },
    ],
  },
]

describe('AccountNav', () => {
  it('is a labelled navigation landmark with a heading per group', () => {
    const wrapper = mount(AccountNav, { props: { groups, label: 'Account' } })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Account')
    expect(wrapper.findAll('h2').map((h) => h.text())).toEqual(['My tools', 'Account administration'])
  })

  it('marks the current page', () => {
    const wrapper = mount(AccountNav, { props: { groups } })
    expect(wrapper.get('a[aria-current="page"]').text()).toBe('Overview')
  })

  it('renders later items as disabled text, unless they are the current page', () => {
    const wrapper = mount(AccountNav, { props: { groups } })
    expect(wrapper.find('a[href="#bookmarks"]').exists()).toBe(false)
    const disabled = wrapper.get('[aria-disabled="true"]')
    expect(disabled.text()).toContain('Bookmarks')
    expect(disabled.text()).toContain('Later')
    expect(wrapper.get('a[href="#webhooks"]').attributes('aria-current')).toBe('page')
  })

  it('opens tool links in the same tab, marked with the arrow', () => {
    const wrapper = mount(AccountNav, { props: { groups } })
    const link = wrapper.get('a[href="#db"]')
    expect(link.attributes('target')).toBeUndefined()
    expect(link.text()).toContain('↗')
  })

  it('shows the user and the footer slot', () => {
    const wrapper = mount(AccountNav, {
      props: { groups, user: { name: 'Anna Bauer', initials: 'AB', summary: 'Basic access · Individual' } },
      slots: { footer: '<p data-test="footer">Docs</p>' },
    })
    expect(wrapper.text()).toContain('Anna Bauer')
    expect(wrapper.text()).toContain('Basic access · Individual')
    expect(wrapper.find('[data-test="footer"]').exists()).toBe(true)
  })

  it('draws the identity block last, under the footer', () => {
    const wrapper = mount(AccountNav, {
      props: { groups, user: { name: 'Anna Bauer', initials: 'AB' } },
      slots: { footer: '<p data-test="footer">Docs</p>' },
    })
    const html = wrapper.html()
    expect(html.indexOf('data-test="footer"')).toBeLessThan(html.indexOf('data-identity'))
    expect(html.indexOf('Anna Bauer')).toBeGreaterThan(html.lastIndexOf('<ul'))
  })

  it('draws an item icon before its label', () => {
    const Icon = { template: '<svg data-test="icon" />' }
    const wrapper = mount(AccountNav, {
      props: { groups: [{ id: 'main', items: [{ id: 'home', label: 'Home', href: '#home', icon: Icon }] }] },
    })
    const link = wrapper.get('a[href="#home"]')
    expect(link.find('[data-test="icon"]').exists()).toBe(true)
    expect(link.find('svg').attributes('aria-hidden')).toBe('true')
  })
})
