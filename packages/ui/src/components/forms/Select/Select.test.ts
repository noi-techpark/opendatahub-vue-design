// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import FormField from '../FormField/FormField.vue'
import Select from './Select.vue'

const options = [
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
]

function mockPointer(coarse: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: coarse && query.includes('pointer: coarse'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

describe('Select on a touch screen', () => {
  beforeEach(() => mockPointer(true))
  afterEach(() => vi.unstubAllGlobals())

  it('updates the v-model from the native select', async () => {
    const updates: (string | undefined)[] = []
    const wrapper = mount(Select, {
      props: { label: 'Language', options, modelValue: 'en', 'onUpdate:modelValue': (value) => updates.push(value) },
    })
    await wrapper.get('select').setValue('de')
    expect(updates).toEqual(['de'])
  })

  it('names the select with the hidden label and lets an id from FormField win', () => {
    const wrapper = mount(Select, { props: { label: 'Language', options }, attrs: { id: 'x' } })
    expect(wrapper.get('label').classes()).toContain('sr-only')
    expect(wrapper.get('label').attributes('for')).toBe('x')
    expect(wrapper.get('select').attributes('id')).toBe('x')
  })

  it('is as tall as a text input and a button of the same size', () => {
    expect(mount(Select, { props: { label: 'L', options } }).classes()).toContain('h-10')
    expect(mount(Select, { props: { label: 'L', options, size: 'lg' } }).classes()).toContain('h-[46px]')
  })

  it('draws the error border for the invalid prop and for the aria-invalid a FormField hands down', async () => {
    const wrapper = mount(Select, { props: { label: 'L', options } })
    expect(wrapper.classes()).toContain('border-line')
    expect(wrapper.get('select').attributes('aria-invalid')).toBeUndefined()
    await wrapper.setProps({ invalid: true })
    expect(wrapper.classes()).toContain('border-danger')
    expect(wrapper.get('select').attributes('aria-invalid')).toBe('true')

    const field = mount({
      components: { FormField, Select },
      setup: () => ({ options }),
      template: '<FormField label="Role" error="Pick one"><template #default="f"><Select v-bind="f" label="Role" :options="options" /></template></FormField>',
    })
    expect(field.get('select').classes()).not.toContain('border-danger')
    expect(field.get('div.relative').classes()).toContain('border-danger')
  })

  it('looks disabled when the select is, wherever the attribute comes from', () => {
    const wrapper = mount(Select, { props: { label: 'L', options }, attrs: { disabled: true } })
    expect(wrapper.get('select').attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('has-[:disabled]:bg-surface-muted')
  })

  it('renders no custom list and no listbox', () => {
    const wrapper = mount(Select, { props: { label: 'L', options } })
    expect(wrapper.find('[role="combobox"]').exists()).toBe(false)
  })
})

describe('Select with a mouse or keyboard', () => {
  const sortOptions = [
    { value: 'recent', label: 'Recently updated' },
    { value: 'name', label: 'Name' },
    { value: 'old', label: 'Oldest', disabled: true },
    { value: 'size', label: 'Size' },
  ]

  beforeEach(() => mockPointer(false))
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  async function press(key: string) {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    await new Promise((resolve) => setTimeout(resolve, 5))
    await flushPromises()
  }

  function listbox() {
    return document.body.querySelector<HTMLElement>('[role="listbox"]')
  }

  function optionLabels() {
    return [...document.body.querySelectorAll('[role="option"]')].map((el) => el.textContent?.trim())
  }

  async function openSelect(props: Record<string, unknown> = {}) {
    const updates: (string | undefined)[] = []
    const wrapper = mount(Select, {
      props: {
        label: 'Sort by',
        options: sortOptions,
        modelValue: 'recent',
        'onUpdate:modelValue': (value: string | undefined) => updates.push(value),
        ...props,
      },
      attachTo: document.body,
    })
    await wrapper.get('[role="combobox"]').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    return { wrapper, updates }
  }

  it('draws a combobox named by the hidden label, showing the chosen option', () => {
    const wrapper = mount(Select, { props: { label: 'Sort by', options: sortOptions, modelValue: 'name' }, attachTo: document.body })
    const trigger = wrapper.get('[role="combobox"]')
    expect(wrapper.find('select').exists()).toBe(false)
    expect(trigger.text()).toBe('Name')
    expect(trigger.attributes('id')).toBe(wrapper.get('label').attributes('for'))
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-autocomplete')).toBe('none')
    wrapper.unmount()
  })

  it('opens a listbox with an option per entry, the chosen one selected and the disabled one marked', async () => {
    const { wrapper } = await openSelect()
    expect(wrapper.get('[role="combobox"]').attributes('aria-expanded')).toBe('true')
    expect(optionLabels()).toEqual(['Recently updated', 'Name', 'Oldest', 'Size'])
    const options = [...document.body.querySelectorAll('[role="option"]')]
    expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false'])
    expect(options[2]!.getAttribute('aria-disabled')).toBe('true')
    wrapper.unmount()
  })

  it('moves with the arrow keys, Home and End, skipping disabled options, and picks with Enter', async () => {
    const { wrapper, updates } = await openSelect()
    const active = () => document.activeElement?.textContent?.trim()
    expect(active()).toBe('Recently updated')
    await press('ArrowDown')
    expect(active()).toBe('Name')
    await press('ArrowDown')
    expect(active()).toBe('Size')
    await press('Home')
    expect(active()).toBe('Recently updated')
    await press('End')
    expect(active()).toBe('Size')
    await press('Enter')
    expect(updates).toEqual(['size'])
    expect(listbox()).toBeNull()
    wrapper.unmount()
  })

  it('jumps to the option that starts with the typed letters', async () => {
    const { wrapper } = await openSelect()
    await press('S')
    expect(document.activeElement?.textContent?.trim()).toBe('Size')
    wrapper.unmount()
  })

  it('closes with Escape without changing the model and hands focus back', async () => {
    const { wrapper, updates } = await openSelect()
    await press('Escape')
    expect(listbox()).toBeNull()
    expect(updates).toEqual([])
    expect(document.activeElement).toBe(wrapper.get('[role="combobox"]').element)
    wrapper.unmount()
  })

  it('carries an option whose value is the empty string, which the primitive reserves', async () => {
    const options = [
      { value: '', label: 'Add a field' },
      { value: 'a', label: 'Alpha' },
    ]
    const { wrapper, updates } = await openSelect({ options, modelValue: 'a' })
    await press('Home')
    await press('Enter')
    expect(updates).toEqual([''])
    await wrapper.setProps({ modelValue: '' })
    expect(wrapper.get('[role="combobox"]').text()).toBe('Add a field')
    wrapper.unmount()
  })

  it('exposes the value of the chosen option and of every option as data-value, the stable hook for browser tests', async () => {
    const { wrapper } = await openSelect({ modelValue: 'name' })
    expect(wrapper.get('[role="combobox"]').attributes('data-value')).toBe('name')
    expect([...document.body.querySelectorAll('[role="option"]')].map((o) => o.getAttribute('data-value'))).toEqual([
      'recent',
      'name',
      'old',
      'size',
    ])
    wrapper.unmount()
  })

  it('puts the prefix inside the control, hidden from assistive technology, so the list lines up with the whole control', () => {
    const wrapper = mount(Select, { props: { label: 'Sort by', prefix: 'Sort:', options: sortOptions, modelValue: 'name' } })
    const prefix = wrapper.get('[role="combobox"] [aria-hidden="true"]')
    expect(prefix.text()).toBe('Sort:')
  })

  it('opens its list inside the modal dialog that holds it, else in the body', async () => {
    const dialog = document.createElement('dialog')
    document.body.appendChild(dialog)
    dialog.showModal()
    const inside = mount(Select, { props: { label: 'Sort by', options: sortOptions, modelValue: 'recent' }, attachTo: dialog })
    await inside.get('[role="combobox"]').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(listbox()?.closest('dialog')).toBe(dialog)
    inside.unmount()
    dialog.remove()
    const { wrapper } = await openSelect()
    expect(listbox()?.closest('dialog')).toBeNull()
    wrapper.unmount()
  })

  it('keeps the modal dialog around it open while its list is open, and lets it close again after', async () => {
    vi.useFakeTimers()
    const dialog = document.createElement('dialog')
    document.body.appendChild(dialog)
    dialog.showModal()
    const inside = mount(Select, { props: { label: 'Sort by', options: sortOptions, modelValue: 'recent' }, attachTo: dialog })
    const closedByApp = vi.fn()
    dialog.addEventListener('cancel', closedByApp)
    const cancel = () => {
      const event = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(event)
      return event.defaultPrevented
    }
    await inside.get('[role="combobox"]').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(cancel()).toBe(true)
    inside.findComponent({ name: 'SelectRoot' }).vm.$emit('update:open', false)
    await flushPromises()
    expect(cancel()).toBe(true)
    expect(closedByApp).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(cancel()).toBe(false)
    expect(closedByApp).toHaveBeenCalledTimes(1)
    inside.unmount()
    dialog.remove()
    vi.useRealTimers()
  })

  it('attaches its list to the element given with `to`', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const { wrapper } = await openSelect({ to: host })
    expect(listbox()?.closest('div')?.parentElement ?? listbox()?.parentElement).not.toBeNull()
    expect(host.contains(listbox())).toBe(true)
    wrapper.unmount()
  })

  describe('in a form', () => {
    function submitted(form: HTMLFormElement) {
      return Object.fromEntries(new FormData(form).entries())
    }

    it('submits the chosen value under its name, and an empty-string option as empty, never the stand-in', async () => {
      const form = document.createElement('form')
      document.body.appendChild(form)
      const wrapper = mount(Select, {
        props: { label: 'Order', options: [{ value: '', label: 'Any' }, { value: 'a', label: 'Alpha' }], modelValue: '' },
        attrs: { name: 'order' },
        attachTo: form,
      })
      expect(submitted(form)).toEqual({ order: '' })
      await wrapper.setProps({ modelValue: 'a' })
      expect(submitted(form)).toEqual({ order: 'a' })
      wrapper.unmount()
    })

    it('blocks a submit while a required select has no value, and says so to assistive technology', async () => {
      const form = document.createElement('form')
      document.body.appendChild(form)
      const wrapper = mount(Select, {
        props: { label: 'Order', options: [{ value: '', label: 'Choose' }, { value: 'a', label: 'Alpha' }], modelValue: '' },
        attrs: { name: 'order', required: true },
        attachTo: form,
      })
      expect(form.checkValidity()).toBe(false)
      expect(wrapper.get('[role="combobox"]').attributes('aria-required')).toBe('true')
      await wrapper.setProps({ modelValue: 'a' })
      expect(form.checkValidity()).toBe(true)
      wrapper.unmount()
    })

    it('adds no field when it has neither a name nor required', () => {
      const wrapper = mount(Select, { props: { label: 'Order', options: sortOptions, modelValue: 'recent' } })
      expect(wrapper.find('input').exists()).toBe(false)
    })
  })

  it('shows the short text of the chosen option and keeps the full label for screen readers', () => {
    const wrapper = mount(Select, {
      props: { label: 'Language', options: [{ value: 'de', label: 'Deutsch', short: 'DE' }], modelValue: 'de' },
    })
    const trigger = wrapper.get('[role="combobox"]')
    expect(trigger.find('[aria-hidden="true"]').text()).toBe('DE')
    expect(trigger.find('.sr-only').text()).toBe('Deutsch')
  })

  it('draws the icon before the value and hides it from screen readers', () => {
    const icon = { render: () => h('svg', { class: 'icon' }) }
    const wrapper = mount(Select, { props: { label: 'L', options: sortOptions, modelValue: 'name', icon } })
    expect(wrapper.get('svg.icon').attributes('aria-hidden')).toBe('true')
    expect(wrapper.get('[role="combobox"]').classes()).toContain('pl-9')
  })

  it('shows blank while the model matches no option', () => {
    const wrapper = mount(Select, { props: { label: 'L', options: sortOptions, modelValue: 'nope' } })
    expect(wrapper.get('[role="combobox"]').text()).toBe('')
  })

  it('is disabled and invalid like the native control, wherever the attributes come from', async () => {
    const wrapper = mount(Select, { props: { label: 'L', options: sortOptions, invalid: true }, attrs: { disabled: true } })
    const trigger = wrapper.get('[role="combobox"]')
    expect(trigger.attributes('disabled')).toBeDefined()
    expect(trigger.attributes('aria-invalid')).toBe('true')
    expect(wrapper.classes()).toContain('border-danger')
    await trigger.trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(listbox()).toBeNull()
  })

  it('takes the id and the described-by of a FormField', () => {
    const field = mount({
      components: { FormField, Select },
      setup: () => ({ options: sortOptions }),
      template: '<FormField label="Order" hint="How to sort" error="Pick one"><template #default="f"><Select v-bind="f" label="Order" :options="options" /></template></FormField>',
    })
    const trigger = field.get('[role="combobox"]')
    expect(trigger.attributes('aria-invalid')).toBe('true')
    expect(trigger.attributes('aria-describedby')).toBeDefined()
    expect(field.get('label[for]').attributes('for')).toBe(trigger.attributes('id'))
  })
})
