// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DateRangePicker from './DateRangePicker.vue'
import type { DateRangeValue } from './DateRangePicker.vue'

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    (query: string): MediaQueryList =>
      ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList,
  )
  // Reka's popper measures with ResizeObserver, which happy-dom lacks.
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

const base = { max: '2026-05-14', min: '2025-01-01', locale: 'en' }

function mountPicker(modelValue?: DateRangeValue) {
  return mount(DateRangePicker, {
    props: { ...base, modelValue, 'onUpdate:modelValue': (value: DateRangeValue | undefined) => wrapper.setProps({ modelValue: value }) },
    attachTo: document.body,
  })
}
let wrapper: ReturnType<typeof mountPicker>

const segment = (label: string) => wrapper.findAll('[role="radio"], button').find((b) => b.text() === label)!
const trigger = () => wrapper.find('button[aria-haspopup="dialog"]')
const body = () => document.body

async function openPicker() {
  await trigger().trigger('click')
  await flushPromises()
}

const dayButton = (iso: string) => body().querySelector<HTMLElement>(`[data-value="${iso}"]:not([data-outside-view])`)!
const buttonByText = (text: string) => [...body().querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!

describe('DateRangePicker', () => {
  it('writes an ISO range for a preset, ending on max', async () => {
    wrapper = mountPicker()
    await segment('Week').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ start: '2026-05-08', end: '2026-05-14' }])
  })

  it('computes month presets as calendar months and clamps them to min', async () => {
    wrapper = mountPicker()
    await segment('Month').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ start: '2026-04-15', end: '2026-05-14' }])
    wrapper.unmount()

    wrapper = mount(DateRangePicker, { props: { ...base, min: '2026-01-10' }, attachTo: document.body })
    await segment('6 months').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ start: '2026-01-10', end: '2026-05-14' }])
  })

  it('marks the preset that matches the model and shows the range text for a custom one', async () => {
    wrapper = mountPicker({ start: '2026-05-08', end: '2026-05-14' })
    expect(segment('Week').attributes('aria-checked') ?? segment('Week').attributes('data-state')).toBeTruthy()
    expect(trigger().text()).toBe('Custom')
    wrapper.unmount()

    wrapper = mountPicker({ start: '2026-03-02', end: '2026-04-19' })
    expect(trigger().text()).toContain('Mar 2')
    expect(trigger().text()).toContain('Apr 19, 2026')
    expect(trigger().classes()).toContain('bg-ink')
  })

  it('accepts custom presets and none at all', async () => {
    wrapper = mount(DateRangePicker, { props: { ...base, presets: [{ id: 'fortnight', label: 'Fortnight', days: 14 }] }, attachTo: document.body })
    await segment('Fortnight').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ start: '2026-05-01', end: '2026-05-14' }])
    wrapper.unmount()
    wrapper = mount(DateRangePicker, { props: { ...base, presets: [] }, attachTo: document.body })
    expect(wrapper.find('[role="radiogroup"], [role="group"][data-orientation]').exists()).toBe(false)
  })

  it('opens a calendar from the trigger, with the model as the draft', async () => {
    wrapper = mountPicker({ start: '2026-05-04', end: '2026-05-06' })
    await openPicker()
    expect(dayButton('2026-05-04').hasAttribute('data-selection-start')).toBe(true)
    expect(dayButton('2026-05-06').hasAttribute('data-selection-end')).toBe(true)
    expect(dayButton('2026-05-05').hasAttribute('data-selected')).toBe(true)
  })

  it('applies the draft only on Save, converting it to ISO dates', async () => {
    wrapper = mountPicker({ start: '2026-05-08', end: '2026-05-14' })
    await openPicker()
    dayButton('2026-05-11').click()
    await flushPromises()
    dayButton('2026-05-13').click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    buttonByText('Save').click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([{ start: '2026-05-11', end: '2026-05-13' }])
    expect(wrapper.emitted('save')?.[0]).toEqual([{ start: '2026-05-11', end: '2026-05-13' }])
    expect(body().querySelector('[data-value]')).toBeNull()
  })

  it('discards the draft on Cancel and starts the next time from the model', async () => {
    wrapper = mountPicker({ start: '2026-05-08', end: '2026-05-14' })
    await openPicker()
    dayButton('2026-05-02').click()
    await flushPromises()
    buttonByText('Cancel').click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('save')).toBeUndefined()

    await openPicker()
    expect(dayButton('2026-05-08').hasAttribute('data-selection-start')).toBe(true)
    expect(dayButton('2026-05-14').hasAttribute('data-selection-end')).toBe(true)
  })

  it('keeps Save disabled until both ends are picked', async () => {
    wrapper = mountPicker()
    await openPicker()
    expect(buttonByText('Save').disabled).toBe(true)
    dayButton('2026-05-04').click()
    await flushPromises()
    expect(buttonByText('Save').disabled).toBe(true)
    dayButton('2026-05-06').click()
    await flushPromises()
    expect(buttonByText('Save').disabled).toBe(false)
  })

  it('does not offer days outside min and max', async () => {
    wrapper = mountPicker({ start: '2026-05-08', end: '2026-05-14' })
    await openPicker()
    expect(dayButton('2026-05-15').hasAttribute('data-disabled')).toBe(true)
    expect(dayButton('2026-05-14').hasAttribute('data-disabled')).toBe(false)
  })

  it('names the group and the calendar, and every string is a prop', async () => {
    wrapper = mount(DateRangePicker, {
      props: { ...base, label: 'Zeitraum', cancelLabel: 'Abbrechen', saveLabel: 'Speichern', customLabel: 'Eigener', calendarLabel: 'Datum wählen' },
      attachTo: document.body,
    })
    expect(wrapper.attributes('aria-label')).toBe('Zeitraum')
    expect(trigger().text()).toBe('Eigener')
    await openPicker()
    expect(buttonByText('Abbrechen')).toBeTruthy()
    expect(buttonByText('Speichern')).toBeTruthy()
    expect(body().querySelector('[aria-label="Datum wählen"]')).toBeTruthy()
  })
})
