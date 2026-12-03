// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CopyButton from './CopyButton.vue'

describe('CopyButton', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('writes the value to the clipboard, emits copy and confirms', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const wrapper = mount(CopyButton, { props: { value: 'secret-1' } })
    expect(wrapper.text()).toBe('Copy')
    await wrapper.get('button').trigger('click')
    await vi.waitFor(() => expect(wrapper.text()).toBe('Copied'))
    expect(writeText).toHaveBeenCalledWith('secret-1')
    expect(wrapper.emitted('copy')?.[0]).toEqual(['secret-1'])
  })

  it('shows a failure and emits copy-failed, never copy, when the clipboard is unavailable', async () => {
    vi.stubGlobal('navigator', {})
    const wrapper = mount(CopyButton, { props: { value: 'x', label: 'Kopieren', copiedLabel: 'Kopiert', failedLabel: 'Fehlgeschlagen' } })
    await wrapper.get('button').trigger('click')
    await vi.waitFor(() => expect(wrapper.text()).toBe('Fehlgeschlagen'))
    expect(wrapper.emitted('copy-failed')?.[0]).toEqual(['x'])
    expect(wrapper.emitted('copy')).toBeUndefined()
  })

  it('shows a failure when the clipboard write is rejected', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new DOMException('denied', 'NotAllowedError')) } })
    const wrapper = mount(CopyButton, { props: { value: 'x' } })
    await wrapper.get('button').trigger('click')
    await vi.waitFor(() => expect(wrapper.text()).toBe('Copy failed'))
    expect(wrapper.text()).not.toContain('Copied')
    expect(wrapper.emitted('copy')).toBeUndefined()
    expect(wrapper.emitted('copy-failed')).toHaveLength(1)
  })

  it('returns to the label after the status has been shown', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('navigator', {})
    const wrapper = mount(CopyButton, { props: { value: 'x' } })
    await wrapper.get('button').trigger('click')
    await vi.advanceTimersByTimeAsync(0)
    expect(wrapper.text()).toBe('Copy failed')
    await vi.advanceTimersByTimeAsync(2000)
    expect(wrapper.text()).toBe('Copy')
    vi.useRealTimers()
  })

  describe('iconOnly', () => {
    it('is an icon button named and given a tooltip by label, with no visible text', () => {
      const wrapper = mount(CopyButton, { props: { value: 'x', label: 'Copy URL', iconOnly: true } })
      const button = wrapper.get('button')
      expect(button.attributes('aria-label')).toBe('Copy URL')
      expect(button.attributes('title')).toBe('Copy URL')
      expect(button.text()).toBe('')
      expect(button.find('svg').exists()).toBe(true)
    })

    it('copies, swaps the icon for a check and announces Copied, politely', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined)
      vi.stubGlobal('navigator', { clipboard: { writeText } })
      const wrapper = mount(CopyButton, { props: { value: 'v', iconOnly: true, label: 'Copy URL', copiedLabel: 'URL copied' } })
      const before = wrapper.get('button svg').classes().join(' ')
      await wrapper.get('button').trigger('click')
      await vi.waitFor(() => expect(wrapper.get('[role="status"]').text()).toBe('URL copied'))
      expect(writeText).toHaveBeenCalledWith('v')
      expect(wrapper.get('[role="status"]').attributes('aria-live')).toBe('polite')
      expect(wrapper.emitted('copy')?.[0]).toEqual(['v'])
      expect(wrapper.get('button').attributes('aria-label')).toBe('Copy URL')
      expect(wrapper.get('button svg').html()).not.toBe(before)
    })

    it('announces a failure and emits copy-failed', async () => {
      vi.stubGlobal('navigator', {})
      const wrapper = mount(CopyButton, { props: { value: 'x', iconOnly: true, failedLabel: 'Copy failed' } })
      await wrapper.get('button').trigger('click')
      await vi.waitFor(() => expect(wrapper.get('[role="status"]').text()).toBe('Copy failed'))
      expect(wrapper.emitted('copy-failed')).toHaveLength(1)
    })
  })
})
