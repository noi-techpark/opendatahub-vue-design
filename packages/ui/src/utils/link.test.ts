// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { provideLinkComponent } from './link'
import AccountNav from '../domain/account/AccountNav/AccountNav.vue'
import AppHeader from '../components/navigation/AppHeader/AppHeader.vue'
import Breadcrumb from '../components/navigation/Breadcrumb/Breadcrumb.vue'
import SectionNav from '../components/navigation/SectionNav/SectionNav.vue'
import TabNav from '../components/navigation/TabNav/TabNav.vue'
import DatasetHeader from '../domain/dataset/DatasetHeader/DatasetHeader.vue'
import DistributionHeader from '../domain/dataset/DistributionHeader/DistributionHeader.vue'
import NotificationChooser from '../domain/dataset/NotificationChooser/NotificationChooser.vue'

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

const tabs = [
  { label: 'Overview', href: '/datasets/parking', current: true },
  { label: 'API & download', href: '/datasets/parking/api' },
  { label: 'Map', href: '?tab=map' },
]

// Stands in for RouterLink: it takes the click over, so the browser does not load the document.
function navigatingLink(visited: string[]) {
  return defineComponent({
    props: { to: { type: String, required: true } },
    setup(props, { slots }) {
      return () =>
        h(
          'a',
          {
            href: props.to,
            onClick: (event: MouseEvent) => {
              event.preventDefault()
              visited.push(props.to)
            },
          },
          slots.default?.(),
        )
    },
  })
}

function click(anchor: Element) {
  const event = new MouseEvent('click', { bubbles: true, cancelable: true })
  anchor.dispatchEvent(event)
  return event.defaultPrevented
}

const linkingComponents: Array<{ name: string; component: unknown; props: Record<string, unknown>; links: string[]; open?: (root: Element) => Promise<void> }> = [
  { name: 'TabNav', component: TabNav, props: { items: tabs, label: 'Sections' }, links: ['/datasets/parking', '/datasets/parking/api', '?tab=map'] },
  { name: 'DatasetHeader', component: DatasetHeader, props: { title: 'Parking', tabs }, links: ['/datasets/parking', '/datasets/parking/api', '?tab=map'] },
  { name: 'SectionNav', component: SectionNav, props: { label: 'Sections', items: [{ label: 'Texts', href: '/edit/texts' }] }, links: ['/edit/texts'] },
  { name: 'Breadcrumb', component: Breadcrumb, props: { items: [{ label: 'Datasets', href: '/datasets' }, { label: 'Parking' }] }, links: ['/datasets'] },
  {
    name: 'NotificationChooser',
    component: NotificationChooser,
    props: { choices: [], selected: [], manageHref: '/account/notifications' },
    links: ['/account/notifications'],
  },
  {
    name: 'DistributionHeader',
    component: DistributionHeader,
    props: {
      title: 'Stations',
      datasetTitle: 'Parking',
      datasetHref: '/datasets/parking',
      siblingsLabel: '2 distributions',
      siblings: [{ label: 'History', href: '/datasets/parking/history' }],
      tabs,
    },
    links: ['/datasets/parking', '/datasets/parking', '/datasets/parking/api', '?tab=map', '/datasets/parking/history'],
    open: async (root) => {
      root.querySelector('button[aria-haspopup="menu"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      await flushPromises()
    },
  },
]

describe('a click on an internal link with a provided link component', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it.each(linkingComponents)('$name hands the navigation to the link component and loads no document', async ({ component, props, links, open }) => {
    const visited: string[] = []
    const Link = navigatingLink(visited)
    const wrapper = mount(
      defineComponent({
        setup() {
          provideLinkComponent(Link)
          return () => h(component as never, props)
        },
      }),
      { attachTo: document.body },
    )
    await open?.(wrapper.element)
    const anchors = [...document.body.querySelectorAll('a[href]')]
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual(links)
    for (const anchor of anchors) expect(click(anchor)).toBe(true)
    expect(visited).toEqual(links)
    wrapper.unmount()
  })

  it('TabNav keeps aria-current on the current tab and leaves an external tab a plain anchor', () => {
    const visited: string[] = []
    const Link = navigatingLink(visited)
    const wrapper = mount(
      defineComponent({
        setup() {
          provideLinkComponent(Link)
          return () => h(TabNav, { label: 'Sections', items: [...tabs, { label: 'Docs', href: 'https://docs.example.org' }] })
        },
      }),
      { attachTo: document.body },
    )
    const anchors = wrapper.findAll('a')
    expect(anchors.map((a) => a.attributes('aria-current'))).toEqual(['page', undefined, undefined, undefined])
    expect(click(anchors[3]!.element)).toBe(false)
    expect(visited).toEqual([])
    wrapper.unmount()
  })
})
