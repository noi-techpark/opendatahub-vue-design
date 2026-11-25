// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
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

  describe('plain', () => {
    it('draws the content alone outside edit mode, with no heading, border or region', () => {
      const wrapper = frame({ variant: 'plain', editing: false })
      expect(wrapper.find('section').exists()).toBe(false)
      expect(wrapper.find('h3').exists()).toBe(false)
      expect(wrapper.find('button').exists()).toBe(false)
      expect(wrapper.attributes('role')).toBeUndefined()
      expect(wrapper.text()).toBe('body')
    })

    it('names the group and every edit control after the widget while editing', () => {
      const wrapper = frame({ variant: 'plain', title: 'Text: Hours' })
      expect(wrapper.attributes('role')).toBe('group')
      expect(wrapper.attributes('aria-label')).toBe('Text: Hours')
      const labels = wrapper.findAll('button').map((button) => button.attributes('aria-label'))
      expect(labels).toEqual(['Move or resize Text: Hours', 'Configure Text: Hours', 'Remove Text: Hours'])
    })

    it('keeps the keyboard handle, and the body inert', async () => {
      const wrapper = frame({ variant: 'plain' })
      await wrapper.get('.widget-handle').trigger('keydown', { key: 'Enter' })
      await wrapper.get('.widget-handle').trigger('keydown', { key: 'ArrowLeft' })
      expect(wrapper.emitted('move')).toEqual([[-1, 0]])
      expect(wrapper.get('p').element.parentElement?.hasAttribute('inert')).toBe(true)
    })

    it('starts the content below the edit controls in a narrow frame only', async () => {
      const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      width.mockReturnValue(160)
      const narrow = frame({ variant: 'plain' })
      await nextTick()
      expect(narrow.get('p').element.parentElement?.classList.contains('pt-11')).toBe(true)
      width.mockReturnValue(600)
      const wide = frame({ variant: 'plain' })
      await nextTick()
      expect(wide.get('p').element.parentElement?.classList.contains('pt-11')).toBe(false)
      width.mockRestore()
    })

    it('makes a plain body that scrolls reachable from the keyboard, and only then', async () => {
      const scroll = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      const client = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      client.mockReturnValue(50)
      scroll.mockReturnValue(120)
      const long = frame({ variant: 'plain', editing: false, title: 'Text: Hours' })
      await nextTick()
      const body = long.get('p').element.parentElement!
      expect(body.getAttribute('tabindex')).toBe('0')
      expect(body.getAttribute('role')).toBe('region')
      expect(body.getAttribute('aria-label')).toBe('Text: Hours')
      scroll.mockReturnValue(50)
      const short = frame({ variant: 'plain', editing: false })
      await nextTick()
      expect(short.get('p').element.parentElement?.hasAttribute('tabindex')).toBe(false)
      scroll.mockRestore()
      client.mockRestore()
    })

    it('measures again when the content grows, by a new render or by a change below the frame', async () => {
      const scroll = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
      const client = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      client.mockReturnValue(50)
      scroll.mockReturnValue(50)
      const text = ref('Open daily')
      const host = defineComponent({
        render: () => h(WidgetFrame, { title: 'Text: Hours', variant: 'plain' }, { default: () => h('p', text.value) }),
      })
      const wrapper = mount(host)
      await nextTick()
      const body = wrapper.get('p').element.parentElement!
      expect(body.hasAttribute('tabindex')).toBe(false)

      scroll.mockReturnValue(120)
      text.value = 'Open daily, with a long note on holidays and closing days'
      await nextTick()
      expect(body.getAttribute('tabindex')).toBe('0')

      scroll.mockReturnValue(50)
      wrapper.get('p').element.append(document.createElement('br'))
      await nextTick()
      await nextTick()
      expect(body.hasAttribute('tabindex')).toBe(false)

      scroll.mockReturnValue(120)
      wrapper.get('p').element.append(document.createElement('br'))
      await new Promise((resolve) => setTimeout(resolve))
      await nextTick()
      expect(body.getAttribute('tabindex')).toBe('0')
      scroll.mockRestore()
      client.mockRestore()
    })
  })

  it('names the controls after a title that holds replacement patterns, as written', () => {
    const labels = frame({ title: "Text: it's $& $1" }).findAll('button').map((button) => button.attributes('aria-label'))
    expect(labels[0]).toBe("Move or resize Text: it's $& $1")
  })
})
