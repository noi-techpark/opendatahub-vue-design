// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TextBlock from './TextBlock.vue'

describe('TextBlock', () => {
  it('renders the text in one paragraph and keeps line breaks', () => {
    const wrapper = mount(TextBlock, { props: { text: 'one\ntwo' } })
    expect(wrapper.element.tagName).toBe('P')
    expect(wrapper.text()).toBe('one\ntwo')
    expect(wrapper.classes()).toContain('whitespace-pre-line')
  })

  it('never reads markup', () => {
    const wrapper = mount(TextBlock, { props: { text: '<b>bold</b><img src=x onerror=alert(1)>' } })
    expect(wrapper.find('b').exists()).toBe(false)
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toBe('<b>bold</b><img src=x onerror=alert(1)>')
  })

  it('has a muted tone', () => {
    expect(mount(TextBlock, { props: { text: 'x', tone: 'muted' } }).classes()).toContain('text-ink-muted')
  })
})
