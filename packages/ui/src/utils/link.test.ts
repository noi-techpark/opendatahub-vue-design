// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { provideLinkComponent } from './link'
import AccountNav from '../domain/account/AccountNav/AccountNav.vue'
import AppHeader from '../components/navigation/AppHeader/AppHeader.vue'

const RouterLinkStub = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  setup(props, { slots }) {
    return () => h('a', { 'data-routed': String(props.to) }, slots.default?.())
  },
})

function withProvider(component: unknown, props: Record<string, unknown>) {
  return mount(
    defineComponent({
      setup() {
        provideLinkComponent(RouterLinkStub)
        return () => h(component as never, props)
      },
    }),
  )
}

describe('provided link component', () => {
  const navItems = [
    { label: 'Datasets', to: '/datasets' },
    { label: 'Docs', href: 'https://docs.opendatahub.com' },
    { label: 'Help', href: '/help' },
  ]

  it('AppHeader renders `to` items through the provided component without linkAs', () => {
    const wrapper = withProvider(AppHeader, { productName: 'Data / Platform', navItems, homeTo: '/' })
    const nav = wrapper.get('nav')
    const links = nav.findAll('a')
    expect(links[0]!.attributes('data-routed')).toBe('/datasets')
    expect(links[1]!.attributes('data-routed')).toBeUndefined()
    expect(links[1]!.attributes('href')).toBe('https://docs.opendatahub.com')
    expect(links[2]!.attributes('data-routed')).toBe('/help')
    expect(wrapper.get('header a').attributes('data-routed')).toBe('/')
  })

  it('AppHeader: an explicit linkAs wins over the provided component', () => {
    const Other = defineComponent({ props: { to: { type: String, default: '' } }, setup: (p, { slots }) => () => h('a', { 'data-other': p.to }, slots.default?.()) })
    const wrapper = withProvider(AppHeader, { productName: 'X', navItems: [{ label: 'D', to: '/d' }], linkAs: Other })
    expect(wrapper.get('nav a').attributes('data-other')).toBe('/d')
  })

  it('AccountNav routes `to` and internal href items, not external ones', () => {
    const groups = [
      {
        id: 'g',
        items: [
          { id: 'a', label: 'Profile', to: '/account/profile' },
          { id: 'b', label: 'Requests', href: '/account/requests' },
          { id: 'c', label: 'Docs', href: 'https://docs.opendatahub.com', external: true },
        ],
      },
    ]
    const wrapper = withProvider(AccountNav, { groups })
    const links = wrapper.findAll('a')
    expect(links.map((a) => a.attributes('data-routed'))).toEqual(['/account/profile', '/account/requests', undefined])
    expect(links[2]!.attributes('rel')).toBe('noopener noreferrer')
  })
})
