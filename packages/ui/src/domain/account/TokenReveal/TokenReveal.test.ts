// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TokenReveal from './TokenReveal.vue'

const props = {
  open: true,
  value: 'odh_fg_8sKq2LmTzW4rNcY0pQx',
  name: 'Parking dashboard (staging)',
  permission: 'Fine-grained',
  expires: '05.11.2027',
}

describe('TokenReveal', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('shows the value once with its metadata and the warning', async () => {
    const wrapper = mount(TokenReveal, { props, attachTo: document.body })
    await wrapper.vm.$nextTick()
    const dialog = document.body.querySelector('[role="dialog"]')!
    expect(dialog.textContent).toContain('odh_fg_8sKq2LmTzW4rNcY0pQx')
    expect(dialog.textContent).toContain('Parking dashboard (staging)')
    expect(dialog.textContent).toContain('Fine-grained')
    expect(dialog.textContent).toContain('05.11.2027')
    expect(dialog.textContent).toContain('This is the only time it is shown.')
    wrapper.unmount()
  })

  it('closes and emits done from the Done button', async () => {
    const wrapper = mount(TokenReveal, { props, attachTo: document.body })
    await wrapper.vm.$nextTick()
    const done = [...document.body.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Done')!
    done.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    expect(wrapper.emitted('done')).toHaveLength(1)
    wrapper.unmount()
  })

  it('forwards the copy event', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
    const wrapper = mount(TokenReveal, { props, attachTo: document.body })
    await wrapper.vm.$nextTick()
    const copy = [...document.body.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Copy')!
    copy.click()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(wrapper.emitted('copy')?.[0]).toEqual(['odh_fg_8sKq2LmTzW4rNcY0pQx'])
    wrapper.unmount()
  })

  it('forwards copy-failed and not copy when the clipboard is unavailable', async () => {
    vi.stubGlobal('navigator', {})
    const wrapper = mount(TokenReveal, { props, attachTo: document.body })
    await wrapper.vm.$nextTick()
    const copy = [...document.body.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Copy')!
    copy.click()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(wrapper.emitted('copy-failed')?.[0]).toEqual(['odh_fg_8sKq2LmTzW4rNcY0pQx'])
    expect(wrapper.emitted('copy')).toBeUndefined()
    wrapper.unmount()
  })

  it('names the close icon from closeLabel', async () => {
    const wrapper = mount(TokenReveal, { props: { ...props, closeLabel: 'Schließen' }, attachTo: document.body })
    await wrapper.vm.$nextTick()
    expect(document.body.querySelector('[role="dialog"] button[aria-label="Schließen"]')).not.toBeNull()
    wrapper.unmount()
  })
})
