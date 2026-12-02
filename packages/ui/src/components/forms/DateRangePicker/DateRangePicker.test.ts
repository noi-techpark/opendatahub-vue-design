// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DateRangePicker from './DateRangePicker.vue'
import type { DateRange, DateRangePreset } from './DateRangePicker.vue'

let phone = false

beforeEach(() => {
  phone = false
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 12, 14, 0))
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({
        matches: query.includes('max-width') ? phone : !phone,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
  // Reka's popper measures with ResizeObserver, which happy-dom lacks.
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

const presets: DateRangePreset[] = [
  { id: '24h', label: '24 h', range: (now) => ({ from: new Date(now.getTime() - 86_400_000), to: now }) },
  { id: '3d', label: '3 d', range: (now) => ({ from: new Date(now.getTime() - 3 * 86_400_000), to: now }) },
]

let wrapper: VueWrapper | undefined

function mountPicker(props: Record<string, unknown> = {}) {
  const view: VueWrapper = mount(DateRangePicker, {
    props: {
      locale: 'en-GB',
      'onUpdate:modelValue': (value: DateRange | undefined) => view.setProps({ modelValue: value }),
      'onUpdate:preset': (value: string | undefined) => view.setProps({ preset: value }),
      ...props,
    },
    attachTo: document.body,
  })
  wrapper = view
  return view
}

const trigger = () => document.querySelector<HTMLButtonElement>('[data-picker-trigger]')!
// Intl puts thin and narrow no-break spaces around the range dash.
const fieldText = () => trigger().textContent?.replace(/\s+/g, ' ')
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const day = (iso: string) => document.querySelector<HTMLElement>(`[data-value="${iso}"]:not([data-outside-view])`)!
const buttonByText = (text: string) => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!

async function open() {
  trigger().click()
  await flushPromises()
}

async function press(element: HTMLElement, code: string) {
  element.dispatchEvent(new KeyboardEvent('keydown', { key: code, code, bubbles: true }))
  await flushPromises()
}

async function click(element: HTMLElement) {
  element.click()
  await flushPromises()
}

const lastModel = (view: VueWrapper) => view.emitted<[DateRange]>('update:modelValue')?.at(-1)?.[0]

describe('DateRangePicker', () => {
  it('shows the placeholder, then the range compactly with times', async () => {
    const view = mountPicker({ withTime: true })
    expect(trigger().textContent).toContain('Choose dates')
    await view.setProps({ modelValue: { from: new Date(2026, 11, 10, 14, 0), to: new Date(2026, 11, 12, 14, 0) } })
    expect(fieldText()).toContain('10 Dec 2026, 14:00 – 12 Dec 2026, 14:00')
    expect(trigger().textContent).toContain('Date range:')
  })

  it('opens a labelled dialog from the field and puts the focus on the start of the range', async () => {
    mountPicker({ modelValue: { from: new Date(2026, 11, 3), to: new Date(2026, 11, 5, 23, 59) } })
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    await open()
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    expect(dialog()?.getAttribute('aria-label')).toBe('Choose dates')
    expect(document.activeElement).toBe(day('2026-12-03'))
    expect(day('2026-12-04').hasAttribute('data-selected')).toBe(true)
  })

  it('applies a date-only range when the last day is picked, and closes', async () => {
    const view = mountPicker()
    await open()
    await click(day('2026-12-03'))
    expect(dialog()).not.toBeNull()
    await click(day('2026-12-06'))
    expect(lastModel(view)).toEqual({ from: new Date(2026, 11, 3), to: new Date(2026, 11, 6, 23, 59, 59, 999) })
    expect(view.emitted('apply')?.[0]).toEqual([{ range: lastModel(view), preset: undefined }])
    expect(dialog()).toBeNull()
    expect(view.emitted('cancel')).toBeUndefined()
    expect(fieldText()).toContain('3 – 6 Dec 2026')
  })

  it('previews the range up to the day under the pointer', async () => {
    mountPicker()
    await open()
    await click(day('2026-12-03'))
    day('2026-12-06').dispatchEvent(new MouseEvent('mouseenter'))
    await flushPromises()
    expect(day('2026-12-04').hasAttribute('data-highlighted')).toBe(true)
    expect(day('2026-12-06').hasAttribute('data-highlighted-end')).toBe(true)
    expect(day('2026-12-07').hasAttribute('data-highlighted')).toBe(false)
  })

  it('greys out the days beyond the max span from the picked start, on both sides', async () => {
    mountPicker({ maxSpanDays: 5 })
    await open()
    expect(day('2026-12-20').hasAttribute('data-disabled')).toBe(false)
    await click(day('2026-12-10'))
    expect(day('2026-12-14').hasAttribute('data-disabled')).toBe(false)
    expect(day('2026-12-15').hasAttribute('data-disabled')).toBe(true)
    expect(day('2026-12-06').hasAttribute('data-disabled')).toBe(false)
    expect(day('2026-12-05').hasAttribute('data-disabled')).toBe(true)
  })

  it('with times lets the last day reach the span and refuses a range over it', async () => {
    const view = mountPicker({ withTime: true, maxSpanDays: 5, tooLongLabel: 'At most 5 days' })
    await open()
    await click(day('2026-12-10'))
    expect(day('2026-12-15').hasAttribute('data-disabled')).toBe(false)
    expect(day('2026-12-16').hasAttribute('data-disabled')).toBe(true)
    await click(day('2026-12-15'))
    expect(dialog()).not.toBeNull()
    expect(buttonByText('Apply').disabled).toBe(true)
    expect(document.querySelector('[data-range-problem]')?.textContent).toContain('At most 5 days')
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it('with times applies on Apply and keeps the typed times', async () => {
    const view = mountPicker({ withTime: true, modelValue: { from: new Date(2026, 11, 1, 8, 30), to: new Date(2026, 11, 2, 18, 15) } })
    await open()
    await click(day('2026-12-03'))
    await click(day('2026-12-04'))
    expect(dialog()).not.toBeNull()
    await click(buttonByText('Apply'))
    expect(lastModel(view)).toEqual({ from: new Date(2026, 11, 3, 8, 30), to: new Date(2026, 11, 4, 18, 15) })
    expect(dialog()).toBeNull()
  })

  it('steps a time with the arrow keys', async () => {
    const view = mountPicker({ withTime: true, modelValue: { from: new Date(2026, 11, 1, 8, 30), to: new Date(2026, 11, 2, 18, 15) } })
    await open()
    const hour = document.querySelector<HTMLElement>('[data-time="start"] [aria-label="Hour"]')!
    expect(hour.getAttribute('role')).toBe('spinbutton')
    await press(hour, 'ArrowUp')
    await click(buttonByText('Apply'))
    expect(lastModel(view)?.from).toEqual(new Date(2026, 11, 1, 9, 30))
  })

  it('cancels with Cancel and with Esc, leaving the range as it was', async () => {
    const view = mountPicker({ withTime: true, modelValue: { from: new Date(2026, 11, 1, 8, 30), to: new Date(2026, 11, 2, 18, 15) } })
    await open()
    await click(day('2026-12-05'))
    await click(buttonByText('Cancel'))
    expect(dialog()).toBeNull()
    expect(view.emitted('cancel')).toHaveLength(1)
    expect(document.activeElement).toBe(trigger())

    await open()
    expect(day('2026-12-01').hasAttribute('data-selection-start')).toBe(true)
    await press(document.activeElement as HTMLElement, 'Escape')
    expect(dialog()).toBeNull()
    expect(view.emitted('cancel')).toHaveLength(2)
    expect(view.emitted('update:modelValue')).toBeUndefined()
  })

  it('cancels on a click outside', async () => {
    const view = mountPicker()
    const outside = document.createElement('button')
    document.body.append(outside)
    await open()
    await new Promise((resolve) => setTimeout(resolve, 0))
    outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(dialog()).toBeNull()
    expect(view.emitted('cancel')).toHaveLength(1)
  })

  it('closes when its own field is clicked again', async () => {
    const view = mountPicker()
    await open()
    await new Promise((resolve) => setTimeout(resolve, 0))
    trigger().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await open()
    expect(dialog()).toBeNull()
    expect(view.emitted('cancel')).toHaveLength(1)
  })

  it('moves by day, week, week edge and month with the keyboard and picks with Enter', async () => {
    const view = mountPicker({ modelValue: { from: new Date(2026, 11, 10), to: new Date(2026, 11, 10, 23, 59) } })
    await open()
    expect(document.activeElement).toBe(day('2026-12-10'))
    await press(day('2026-12-10'), 'ArrowRight')
    expect(document.activeElement).toBe(day('2026-12-11'))
    await press(day('2026-12-11'), 'ArrowDown')
    expect(document.activeElement).toBe(day('2026-12-18'))
    await press(day('2026-12-18'), 'Home')
    expect(document.activeElement).toBe(day('2026-12-14'))
    await press(day('2026-12-14'), 'End')
    expect(document.activeElement).toBe(day('2026-12-20'))
    await press(day('2026-12-20'), 'PageUp')
    expect(document.activeElement).toBe(day('2026-11-20'))
    await press(day('2026-11-20'), 'PageDown')
    expect(document.activeElement).toBe(day('2026-12-20'))
    await press(day('2026-12-20'), 'Enter')
    await press(day('2026-12-20'), 'ArrowLeft')
    await press(day('2026-12-19'), 'ArrowLeft')
    await press(day('2026-12-18'), 'Enter')
    expect(lastModel(view)).toEqual({ from: new Date(2026, 11, 18), to: new Date(2026, 11, 20, 23, 59, 59, 999) })
    expect(dialog()).toBeNull()
  })

  it('takes month and weekday names from the locale, Monday first for it and de', async () => {
    const headers = () => [...document.querySelectorAll('th')].map((th) => th.textContent?.trim())
    const reset = () => {
      wrapper?.unmount()
      document.body.innerHTML = ''
    }
    mountPicker({ locale: 'de' })
    await open()
    expect(headers()[0]).toBe('Mo')
    expect(document.body.textContent).toContain('Dezember')
    reset()

    mountPicker({ locale: 'it' })
    await open()
    expect(headers()[0]).toBe('lun')
    expect(document.body.textContent).toContain('dicembre')
    reset()

    mountPicker({ locale: 'en-US' })
    await open()
    expect(headers()[0]).toBe('Sun')
  })

  it('marks today and disables days outside min and max and the ones the predicate names', async () => {
    mountPicker({ min: new Date(2026, 11, 2), max: new Date(2026, 11, 20, 17, 0), isDateDisabled: (d: Date) => d.getDate() === 8 })
    await open()
    expect(day('2026-12-12').hasAttribute('data-today')).toBe(true)
    expect(day('2026-12-01').hasAttribute('data-disabled')).toBe(true)
    expect(day('2026-12-02').hasAttribute('data-disabled')).toBe(false)
    expect(day('2026-12-20').hasAttribute('data-disabled')).toBe(false)
    expect(day('2026-12-21').hasAttribute('data-disabled')).toBe(true)
    expect(day('2026-12-08').hasAttribute('data-disabled')).toBe(true)
  })

  it('applies a preset as the range it produces now, names it in the field and closes', async () => {
    const view = mountPicker({ presets, withTime: true })
    await open()
    expect(document.querySelector('[role="group"][aria-label="Quick ranges"]')).not.toBeNull()
    await click(document.querySelector<HTMLElement>('[data-preset="3d"]')!)
    expect(lastModel(view)).toEqual({ from: new Date(2026, 11, 9, 14, 0), to: new Date(2026, 11, 12, 14, 0) })
    expect(view.emitted('update:preset')?.at(-1)).toEqual(['3d'])
    expect(view.emitted('apply')?.[0]).toEqual([{ range: lastModel(view), preset: '3d' }])
    expect(dialog()).toBeNull()
    expect(trigger().textContent).toContain('3 d')

    await open()
    expect(document.querySelector('[data-preset="3d"]')?.getAttribute('aria-pressed')).toBe('true')
    await click(day('2026-12-01'))
    await click(day('2026-12-02'))
    await click(buttonByText('Apply'))
    expect(view.emitted('update:preset')?.at(-1)).toEqual([undefined])
  })

  it('opens as a bottom sheet on a phone, with one month, and closes once the range is picked', async () => {
    phone = true
    const view = mountPicker()
    await open()
    expect(dialog()?.textContent).toContain('Choose dates')
    expect(document.querySelectorAll('table')).toHaveLength(1)
    await click(day('2026-12-03'))
    await click(day('2026-12-04'))
    expect(lastModel(view)).toEqual({ from: new Date(2026, 11, 3), to: new Date(2026, 11, 4, 23, 59, 59, 999) })
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('passes its attributes to the field', () => {
    mountPicker({ 'data-test': 'range-field', class: 'max-w-full' })
    expect(trigger().getAttribute('data-test')).toBe('range-field')
    expect(trigger().classList).toContain('max-w-full')
  })

  it('shows two months side by side on wide screens', async () => {
    mountPicker()
    await open()
    expect(document.querySelectorAll('table')).toHaveLength(2)
  })
})
