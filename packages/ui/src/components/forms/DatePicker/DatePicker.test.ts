// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DatePicker from './DatePicker.vue'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 12, 14, 0))
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({ matches: !query.includes('max-width'), media: query, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList,
  )
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

let wrapper: VueWrapper | undefined

function mountPicker(props: Record<string, unknown> = {}) {
  const view: VueWrapper = mount(DatePicker, {
    props: { locale: 'en-GB', 'onUpdate:modelValue': (value: Date | undefined) => view.setProps({ modelValue: value }), ...props },
    attachTo: document.body,
  })
  wrapper = view
  return view
}

const trigger = () => document.querySelector<HTMLButtonElement>('[data-picker-trigger]')!
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const day = (iso: string) => document.querySelector<HTMLElement>(`[data-value="${iso}"]:not([data-outside-view])`)!
const buttonByText = (text: string) => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!

async function click(element: HTMLElement) {
  element.click()
  await flushPromises()
}

const lastModel = (view: VueWrapper) => view.emitted<[Date]>('update:modelValue')?.at(-1)?.[0]

describe('DatePicker', () => {
  it('applies the picked day at the start of the local day and closes', async () => {
    const view = mountPicker()
    expect(trigger().textContent).toContain('Choose a date')
    await click(trigger())
    expect(document.activeElement).toBe(day('2026-12-12'))
    await click(day('2026-12-03'))
    expect(lastModel(view)).toEqual(new Date(2026, 11, 3))
    expect(view.emitted('apply')?.[0]).toEqual([new Date(2026, 11, 3)])
    expect(dialog()).toBeNull()
    expect(trigger().textContent).toContain('3 Dec 2026')
  })

  it('closes when the picked day is picked again', async () => {
    const view = mountPicker({ modelValue: new Date(2026, 11, 3) })
    await click(trigger())
    await click(day('2026-12-03'))
    expect(dialog()).toBeNull()
    expect(lastModel(view)).toEqual(new Date(2026, 11, 3))
  })

  it('with a time applies on Apply and cancels with Escape', async () => {
    const view = mountPicker({ withTime: true, modelValue: new Date(2026, 11, 3, 9, 45) })
    expect(trigger().textContent).toContain('3 Dec 2026, 09:45')
    await click(trigger())
    await click(day('2026-12-05'))
    expect(dialog()).not.toBeNull()
    await click(buttonByText('Apply'))
    expect(lastModel(view)).toEqual(new Date(2026, 11, 5, 9, 45))

    await click(trigger())
    day('2026-12-05').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }))
    await flushPromises()
    expect(dialog()).toBeNull()
    expect(view.emitted('cancel')).toHaveLength(1)
  })

  it('names the dialog and the months in the locale', async () => {
    mountPicker({ locale: 'de', dialogLabel: 'Datum wählen' })
    await click(trigger())
    expect(dialog()?.getAttribute('aria-label')).toBe('Datum wählen')
    expect(document.querySelector('th')?.textContent?.trim()).toBe('Mo')
    expect(document.body.textContent).toContain('Dezember 2026')
  })
})
