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

  describe('non-modal', () => {
    const tab = () => document.body.querySelector<HTMLButtonElement>('[data-drawer-tab]')

    it('floats below the header without an overlay, and a click on the page leaves it open', async () => {
      const wrapper = await open({ modal: false })
      expect(dialog().className).toContain('top-[var(--odh-header-height,65px)]')
      expect(document.body.querySelector('.bg-ink\\/40')).toBeNull()
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('update:open')).toBeUndefined()
      wrapper.unmount()
    })

    it('leaves Esc pressed on the page to the page, and closes on Esc pressed inside', async () => {
      const wrapper = await open({ modal: false })
      const outside = document.createElement('input')
      document.body.append(outside)
      outside.focus()
      outside.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('update:open')).toBeUndefined()
      dialog().querySelector<HTMLButtonElement>('button[aria-label="Close"]')!.focus()
      dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
      wrapper.unmount()
    })

    it('lets the consumer keep it open on Esc', async () => {
      const wrapper = await open({ modal: false, onEscapeKeyDown: (event: KeyboardEvent) => event.preventDefault() })
      dialog().querySelector<HTMLButtonElement>('button[aria-label="Close"]')!.focus()
      dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('escapeKeyDown')).toHaveLength(1)
      expect(wrapper.emitted('update:open')).toBeUndefined()
      wrapper.unmount()
    })

    it('folds into a tab that keeps the content and restores it', async () => {
      const wrapper = await open({ modal: false, minimizable: true, minimizeLabel: 'Minimize' })
      dialog().querySelector<HTMLButtonElement>('button[aria-label="Minimize"]')!.click()
      await wrapper.vm.$nextTick()
      expect(wrapper.emitted('update:minimized')?.[0]).toEqual([true])
      await wrapper.setProps({ minimized: true })
      expect(dialog().className).toContain('hidden')
      expect(dialog().textContent).toContain('Body')
      expect(tab()?.textContent).toContain('Preview')
      expect(tab()!.className).toContain('fixed')
      expect(tab()!.className).not.toMatch(/(^|\s)(relative|absolute|static)(\s|$)/)
      tab()!.click()
      expect(wrapper.emitted('update:minimized')?.[1]).toEqual([false])
      wrapper.unmount()
    })

    it('has no minimize button and no tab while modal', async () => {
      const wrapper = await open({ minimizable: true, minimized: true })
      expect(dialog().querySelector('[data-drawer-minimize]')).toBeNull()
      expect(dialog().className).not.toContain('hidden')
      expect(tab()).toBeNull()
      wrapper.unmount()
    })
  })
})
