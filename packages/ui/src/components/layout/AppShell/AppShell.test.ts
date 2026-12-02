// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import AppShell from './AppShell.vue'

const props = { productName: 'Data / Console' }

describe('AppShell', () => {
  it('has a header, a main region and a skip link to it', () => {
    const wrapper = mount(AppShell, { props, slots: { default: 'Page' } })
    expect(wrapper.find('header').exists()).toBe(true)
    expect(wrapper.get('main#main').text()).toBe('Page')
    expect(wrapper.get('a[href="#main"]').text()).toBe('Skip to content')
  })

  it('takes the skip link text and the wordmark from its props', () => {
    const wrapper = mount(AppShell, { props: { ...props, skipLabel: 'Zum Inhalt' } })
    expect(wrapper.get('a[href="#main"]').text()).toBe('Zum Inhalt')
    expect(wrapper.get('header a').text()).toBe('DataConsole')
  })

  it('draws the environment slot beside the wordmark, inside the header', () => {
    const wrapper = mount(AppShell, { props, slots: { environment: '<span data-testid="env">LOCAL</span>' } })
    expect(wrapper.get('header [data-testid="env"]').text()).toBe('LOCAL')
  })

  it('draws no environment without the slot', () => {
    expect(mount(AppShell, { props }).find('[data-testid="env"]').exists()).toBe(false)
  })

  it('renders the actions for the bar and, once opened, for the small-screen menu', async () => {
    const placements: string[] = []
    const wrapper = mount(AppShell, {
      props,
      attachTo: document.body,
      slots: {
        actions: (scope: { placement: string }) => {
          placements.push(scope.placement)
          return h('span', { 'data-testid': `action-${scope.placement}` }, 'x')
        },
      },
    })
    expect(wrapper.find('[data-testid="action-bar"]').exists()).toBe(true)
    expect(document.body.querySelector('[data-testid="action-menu"]')).toBeNull()
    await wrapper.get('button[aria-haspopup="dialog"]').trigger('click')
    await flushPromises()
    expect(document.body.querySelector('[role="dialog"] [data-testid="action-menu"]')).not.toBeNull()
    expect(placements).toContain('menu')
    wrapper.unmount()
    document.body.innerHTML = ''
  })

  it('places notices between the header and the main region, and the footer after it', () => {
    const wrapper = mount(AppShell, {
      props,
      slots: { notices: '<p data-testid="notice">Heads up</p>', default: 'Page', footer: '<footer data-testid="footer">Foot</footer>' },
    })
    const order = [...wrapper.element.children].map((child) => child.tagName + (child.getAttribute('data-testid') ?? ''))
    expect(order).toEqual(['A', 'HEADER', 'Pnotice', 'MAIN', 'FOOTERfooter'])
  })

  it('shows the avatar as the account link and the bell only with a notifications slot', () => {
    const user = { name: 'Anna Bauer', initials: 'AB' }
    const plain = mount(AppShell, { props: { ...props, user, accountHref: '#profile', accountLabel: 'Account' } })
    expect(plain.get('a[href="#profile"]').text()).toContain('Account: Anna Bauer')
    expect(plain.find('button[aria-label^="Notifications"]').exists()).toBe(false)
    const bell = mount(AppShell, {
      props: { ...props, user, notificationCount: 3 },
      slots: { notifications: '<p>List</p>' },
    })
    expect(bell.find('button[aria-label="Notifications, 3 unread"]').exists()).toBe(true)
  })

  it('draws no avatar for an anonymous visitor', () => {
    expect(mount(AppShell, { props }).find('a[aria-label^="Account"]').exists()).toBe(false)
  })

  it('grows with the page and lets the window scroll by default', () => {
    const wrapper = mount(AppShell, { props })
    expect(wrapper.classes()).toContain('min-h-screen')
    expect(wrapper.classes()).not.toContain('h-dvh')
    expect(wrapper.classes()).not.toContain('overflow-clip')
    expect(wrapper.get('main').classes()).not.toContain('min-h-0')
  })

  it('with fill is the window high, gives the page a flex column below the header and never scrolls', () => {
    const wrapper = mount(AppShell, { props: { ...props, fill: true }, slots: { default: 'Page' } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['h-dvh', 'overflow-clip', 'relative']))
    expect(wrapper.classes().filter((name) => /^overflow-(y-)?(auto|scroll|hidden)$/.test(name))).toEqual([])
    expect(wrapper.classes()).not.toContain('min-h-screen')
    expect(wrapper.get('main#main').classes()).toEqual(expect.arrayContaining(['flex', 'flex-col', 'flex-1', 'min-h-0']))
  })
})
