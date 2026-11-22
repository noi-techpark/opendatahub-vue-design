// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Drawer from './Drawer.vue'

const dialog = () => document.body.querySelector<HTMLElement>('[role="dialog"]')!

async function open(props: Record<string, unknown>) {
  const wrapper = mount(Drawer, { props: { open: true, title: 'Preview', ...props }, slots: { default: '<p>Body</p>' }, attachTo: document.body })
  await wrapper.vm.$nextTick()
  return wrapper
}

describe('Drawer', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('keeps its default 360px side width and a visible header with the close button', async () => {
    const wrapper = await open({})
    expect(dialog().className).toContain('w-[min(100%,360px)]')
    expect(dialog().querySelector('button[aria-label="Close"]')).not.toBeNull()
    wrapper.unmount()
  })

  it('is 520px wide with size lg', async () => {
    const wrapper = await open({ size: 'lg' })
    expect(dialog().className).toContain('w-[min(100%,520px)]')
    wrapper.unmount()
  })

  it('rises from the bottom edge as a sheet', async () => {
    const wrapper = await open({ side: 'bottom' })
    expect(dialog().className).toContain('bottom-0')
    expect(dialog().className).toContain('inset-x-0')
    wrapper.unmount()
  })

  it('headerless: no close button of its own, the title stays for assistive technology', async () => {
    const wrapper = await open({ headerless: true })
    expect(dialog().querySelector('button[aria-label="Close"]')).toBeNull()
    expect(document.getElementById(dialog().getAttribute('aria-labelledby')!)?.className).toContain('sr-only')
    wrapper.unmount()
  })

  it('closes on Escape', async () => {
    const wrapper = await open({})
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    wrapper.unmount()
  })
})
