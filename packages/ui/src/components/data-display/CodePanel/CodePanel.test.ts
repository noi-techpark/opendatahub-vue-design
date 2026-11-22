// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CodePanel from './CodePanel.vue'

describe('CodePanel', () => {
  it('numbers every line and keeps the numbers out of the accessibility tree', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Sample record', code: '{\n  "a": 1\n}' } })
    const numbers = wrapper.findAll('li > span[aria-hidden="true"]')
    expect(numbers.map((n) => n.text())).toEqual(['1', '2', '3'])
  })

  it('can drop the line numbers', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Payload', code: 'a\nb', lineNumbers: false } })
    expect(wrapper.findAll('li > span[aria-hidden="true"]')).toHaveLength(0)
  })

  it('makes the scrolling region focusable so it can be read by keyboard', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Sample record', code: 'x' } })
    const region = wrapper.get('[role="region"]')
    expect(region.attributes('tabindex')).toBe('0')
    expect(region.attributes('aria-label')).toBe('Sample record')
  })

  it('switches between tabs and shows the status', async () => {
    const wrapper = mount(CodePanel, {
      props: {
        label: 'Response and code',
        status: '200 OK · 142 ms',
        tabs: [
          { value: 'response', label: 'Response', code: '{}' },
          { value: 'curl', label: 'cURL', code: 'curl -X GET url' },
        ],
      },
    })
    expect(wrapper.text()).toContain('200 OK · 142 ms')
    expect(wrapper.text()).toContain('{}')
    await wrapper.findAll('[role="tab"]')[1]!.trigger('mousedown', { button: 0, ctrlKey: false })
    await wrapper.findAll('[role="tab"]')[1]!.trigger('focus')
    expect(wrapper.get('[role="tabpanel"][data-state="active"]').text()).toContain('curl -X GET url')
  })

  it('hides the label visually without removing it', () => {
    const wrapper = mount(CodePanel, { props: { label: 'Sample payload', code: 'x', hideLabel: true } })
    expect(wrapper.get('p').classes()).toContain('sr-only')
  })
})
