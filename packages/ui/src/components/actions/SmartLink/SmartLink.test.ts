// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { provideLinkComponent } from '../../../utils/link'
import ActionList from '../../navigation/ActionList/ActionList.vue'
import Button from '../Button/Button.vue'
import DatasetCard from '../../../domain/catalog/DatasetCard/DatasetCard.vue'
import InlineNotice from '../../feedback/InlineNotice/InlineNotice.vue'
import SmartLink from './SmartLink.vue'
import SsoButton from '../SsoButton/SsoButton.vue'

const RouterLinkStub = defineComponent({
  props: { to: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('a', { 'data-routed': props.to, href: props.to }, slots.default?.())
  },
})

// Provides the link component the way an app root does.
function withRouter<T>(component: T, props: Record<string, unknown>, slot = 'Label') {
  const Root = defineComponent({
    setup() {
      provideLinkComponent(RouterLinkStub)
      return () => h(component as never, props, () => slot)
    },
  })
  return mount(Root)
}

describe('SmartLink', () => {
  it('renders a plain anchor when no link component is provided', () => {
    const wrapper = mount(SmartLink, { props: { href: '/datasets' }, slots: { default: 'Datasets' } })
    expect(wrapper.get('a').attributes('href')).toBe('/datasets')
    expect(wrapper.attributes('data-routed')).toBeUndefined()
  })

  it('renders the provided component with `to` for an internal path', () => {
    const wrapper = withRouter(SmartLink, { href: '/datasets?q=park' })
    expect(wrapper.get('a').attributes('data-routed')).toBe('/datasets?q=park')
  })

  it.each(['https://opendatahub.com', 'mailto:help@opendatahub.com', '//cdn.example.org/x', 'tel:+39'])(
    'keeps %s as a plain anchor',
    (href) => {
      const wrapper = withRouter(SmartLink, { href })
      expect(wrapper.get('a').attributes('data-routed')).toBeUndefined()
      expect(wrapper.get('a').attributes('href')).toBe(href)
    },
  )

  it('keeps a hash-only link as a plain anchor', () => {
    const wrapper = withRouter(SmartLink, { href: '#lifecycle' })
    expect(wrapper.get('a').attributes('data-routed')).toBeUndefined()
  })

  it('adds rel="noopener noreferrer" when a link opens a new tab, including for an internal path', () => {
    const wrapper = withRouter(SmartLink, { href: '/datasets', target: '_blank' })
    const anchor = wrapper.get('a')
    expect(anchor.attributes('data-routed')).toBeUndefined()
    expect(anchor.attributes('target')).toBe('_blank')
    expect(anchor.attributes('rel')).toBe('noopener noreferrer')
  })

  it('does not route a download', () => {
    const wrapper = withRouter(SmartLink, { href: '/files/x.csv', download: '' })
    expect(wrapper.get('a').attributes('data-routed')).toBeUndefined()
  })

  it('forwards class and listeners to the anchor', async () => {
    const clicks: number[] = []
    const wrapper = mount(SmartLink, {
      props: { href: 'https://example.org' },
      attrs: { class: 'x', onClick: () => clicks.push(1) },
    })
    await wrapper.get('a').trigger('click')
    expect(wrapper.get('a').classes()).toContain('x')
    expect(clicks).toHaveLength(1)
  })
})

describe('components that take an href', () => {
  it('Button routes internal paths and not external ones', () => {
    expect(withRouter(Button, { href: '/request' }).get('a').attributes('data-routed')).toBe('/request')
    expect(withRouter(Button, { href: 'https://example.org' }).get('a').attributes('data-routed')).toBeUndefined()
  })

  it('Button falls back to a button when disabled', () => {
    expect(withRouter(Button, { href: '/request', disabled: true }).find('a').exists()).toBe(false)
  })

  it('SsoButton routes internal paths', () => {
    expect(withRouter(SsoButton, { href: '/login' }).get('a').attributes('data-routed')).toBe('/login')
  })

  it('DatasetCard routes the title link', () => {
    const wrapper = withRouter(DatasetCard, { title: 'Parking', href: '/datasets/parking', category: 'Mobility' })
    expect(wrapper.get('h3 a').attributes('data-routed')).toBe('/datasets/parking')
  })

  it('InlineNotice routes the action link', () => {
    const wrapper = withRouter(InlineNotice, { actionLabel: 'More', actionHref: '/help' })
    expect(wrapper.get('a').attributes('data-routed')).toBe('/help')
  })

  it('ActionList routes items with an href and renders buttons for the others', () => {
    const wrapper = withRouter(ActionList, { items: [{ title: 'Go', href: '/go' }, { title: 'Act' }] })
    expect(wrapper.get('a').attributes('data-routed')).toBe('/go')
    expect(wrapper.findAll('button')).toHaveLength(1)
  })
})
