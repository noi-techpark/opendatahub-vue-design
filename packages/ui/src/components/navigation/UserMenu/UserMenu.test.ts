// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import UserMenu from './UserMenu.vue'

const user = { name: 'Edda Editor', initials: 'EE' }
const tools = [
  { id: 'catalog', label: 'Catalog backoffice', url: 'https://backoffice.example/catalog' },
  { id: 'plain', label: 'Plain http', url: 'http://tool.example' },
]
const accountHref = 'https://account.example'

afterEach(() => {
  document.body.innerHTML = ''
})

async function openMenu(wrapper: ReturnType<typeof mount>) {
  await wrapper.get('button[aria-label="User menu"]').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  return [...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]')]
}

describe('UserMenu for an anonymous visitor', () => {
  it.each(['bar', 'menu'] as const)('offers sign-in in the %s and emits signIn', async (placement) => {
    const wrapper = mount(UserMenu, { props: { placement, signInLabel: 'Accedi' } })
    expect(wrapper.find('[data-testid="user-name"]').exists()).toBe(false)
    expect(wrapper.get('button').text()).toBe('Accedi')
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('signIn')).toHaveLength(1)
  })
})

describe('UserMenu in the bar', () => {
  const mountBar = (extra: Record<string, unknown> = {}) =>
    mount(UserMenu, { props: { placement: 'bar', user, tools, accountHref, ...extra }, attachTo: document.body })

  it('shows the name beside the avatar', () => {
    const wrapper = mountBar()
    expect(wrapper.get('[data-testid="user-name"]').text()).toBe('Edda Editor')
    expect(wrapper.text()).toContain('EE')
  })

  it('lists the tools and the account as links, then sign-out', async () => {
    const items = await openMenu(mountBar())
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Catalog backoffice', 'Plain http', 'Account', 'Sign out'])
    expect(items.slice(0, 3).map((item) => [item.tagName, item.getAttribute('href')])).toEqual([
      ['A', 'https://backoffice.example/catalog'],
      ['A', 'http://tool.example'],
      ['A', accountHref],
    ])
  })

  it('emits signOut when sign-out is picked', async () => {
    const wrapper = mountBar()
    const items = await openMenu(wrapper)
    items.at(-1)!.click()
    expect(wrapper.emitted('signOut')).toHaveLength(1)
  })

  it('follows a tool link with the keyboard without emitting signOut', async () => {
    const wrapper = mountBar()
    const items = await openMenu(wrapper)
    const clicks: Event[] = []
    items[0]!.addEventListener('click', (event) => {
      event.preventDefault()
      clicks.push(event)
    })
    items[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(clicks).toHaveLength(1)
    expect(wrapper.emitted('signOut')).toBeUndefined()
  })

  it('drops an account link that is not a web link', async () => {
    const items = await openMenu(mountBar({ accountHref: 'javascript:alert(1)' }))
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Catalog backoffice', 'Plain http', 'Sign out'])
  })

  it('leaves out the account when it has no target', async () => {
    const items = await openMenu(mountBar({ accountHref: undefined }))
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Catalog backoffice', 'Plain http', 'Sign out'])
  })

  it('drops tools that are not web links', async () => {
    const bad = [
      ...tools,
      { id: 'js', label: 'Script', url: 'javascript:alert(1)' },
      { id: 'data', label: 'Data', url: 'data:text/html,x' },
      { id: 'rel', label: 'Relative', url: '/internal' },
    ]
    const items = await openMenu(mountBar({ tools: bad }))
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Catalog backoffice', 'Plain http', 'Account', 'Sign out'])
  })
})

describe('UserMenu in the small-screen menu', () => {
  const mountMenu = (extra: Record<string, unknown> = {}) =>
    mount(UserMenu, { props: { placement: 'menu', user, tools, accountHref, ...extra } })

  it('names the person, lists the tools and the account as links and ends with sign-out', async () => {
    const wrapper = mountMenu({ signedInLabel: 'Signed in as Edda Editor' })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('User menu')
    expect(wrapper.get('[data-testid="user-name"]').text()).toBe('Signed in as Edda Editor')
    expect(wrapper.findAll('a').map((link) => [link.text(), link.attributes('href')])).toEqual([
      ['Catalog backoffice', 'https://backoffice.example/catalog'],
      ['Plain http', 'http://tool.example'],
      ['Account', accountHref],
    ])
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('signOut')).toHaveLength(1)
  })

  it('drops an account link that is not a web link', () => {
    const wrapper = mountMenu({ accountHref: 'data:text/html,x' })
    expect(wrapper.findAll('a').map((link) => link.text())).toEqual(['Catalog backoffice', 'Plain http'])
  })

  it('drops tools that are not web links, and the tools heading with them', () => {
    const wrapper = mountMenu({ tools: [{ id: 'js', label: 'Script', url: 'javascript:alert(1)' }] })
    expect(wrapper.findAll('a').map((link) => link.text())).toEqual(['Account'])
    expect(wrapper.text()).not.toContain('Tools')
  })
})
