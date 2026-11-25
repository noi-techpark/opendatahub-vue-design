// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import WidgetFrame from './WidgetFrame.vue'

const frame = (props: Record<string, unknown> = {}) => mount(WidgetFrame, { props: { title: 'Map', editing: true, ...props }, slots: { default: '<p>body</p>' } })

describe('WidgetFrame', () => {
  it('shows the title as a heading and no edit chrome outside edit mode', () => {
    const wrapper = frame({ editing: false })
    expect(wrapper.get('h3').text()).toBe('Map')
    expect(wrapper.find('.widget-handle').exists()).toBe(false)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('names every edit control after the widget', () => {
    const labels = frame().findAll('button').map((button) => button.attributes('aria-label'))
    expect(labels).toEqual(['Move or resize Map', 'Configure Map', 'Remove Map'])
  })

  it('makes the body inert while editing so a widget cannot take clicks meant for the grid', () => {
    expect(frame().get('p').element.parentElement?.hasAttribute('inert')).toBe(true)
    expect(frame({ editing: false }).get('p').element.parentElement?.hasAttribute('inert')).toBe(false)
  })

  it('hides configure for a widget without options', () => {
    expect(frame({ configurable: false }).findAll('button')).toHaveLength(2)
  })

  it('moves with arrow keys only after the handle is picked up', async () => {
    const wrapper = frame()
    const handle = wrapper.get('.widget-handle')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('move')).toBeUndefined()
    await handle.trigger('keydown', { key: 'Enter' })
    expect(handle.attributes('aria-pressed')).toBe('true')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    await handle.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('move')).toEqual([[1, 0], [0, -1]])
  })

  it('resizes with Shift and arrows, unless the widget is fixed', async () => {
    const wrapper = frame()
    const handle = wrapper.get('.widget-handle')
    await handle.trigger('keydown', { key: ' ' })
    await handle.trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    expect(wrapper.emitted('resize')).toEqual([[0, 1]])

    const fixed = frame({ resizable: false })
    await fixed.get('.widget-handle').trigger('keydown', { key: 'Enter' })
    await fixed.get('.widget-handle').trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    expect(fixed.emitted('resize')).toBeUndefined()
    expect(fixed.emitted('move')).toBeUndefined()
  })

  it('drops on Escape, Enter or blur and announces the position the parent reports', async () => {
    const wrapper = frame({ announcement: 'Column 2, row 1' })
    const handle = wrapper.get('.widget-handle')
    await handle.trigger('keydown', { key: 'Enter' })
    expect(wrapper.get('[role=status]').text()).toBe('Column 2, row 1')
    await handle.trigger('keydown', { key: 'Escape' })
    expect(handle.attributes('aria-pressed')).toBe('false')
    expect(wrapper.get('[role=status]').text()).toBe('Dropped.')
    await handle.trigger('keydown', { key: 'Enter' })
    await handle.trigger('blur')
    expect(handle.attributes('aria-pressed')).toBe('false')
  })

  it('emits configure and remove', async () => {
    const wrapper = frame()
    const [, configure, remove] = wrapper.findAll('button')
    await configure!.trigger('click')
    await remove!.trigger('click')
    expect(wrapper.emitted('configure')).toHaveLength(1)
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })
})
