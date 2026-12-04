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

describe('Select with search', () => {
  const places = [
    { value: 'bz', label: 'Bolzano', description: 'Municipality' },
    { value: 'me', label: 'Merano' },
    { value: 'br', label: 'Bressanone' },
    { value: 'ct', label: 'Città di Castello' },
    { value: 'no', label: 'Nowhere', disabled: true },
  ]

  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  async function settle() {
    await new Promise((resolve) => setTimeout(resolve, 5))
    await flushPromises()
  }

  async function press(key: string) {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    await settle()
  }

  function rows() {
    return [...document.body.querySelectorAll('[role="option"]')].map((el) => el.querySelector('span')?.textContent?.trim())
  }

  function highlighted() {
    return document.body.querySelector('[role="option"][data-highlighted]')?.textContent?.trim()
  }

  function mountSearch(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
    const updates: (string | undefined)[] = []
    const wrapper = mount(Select, {
      props: {
        label: 'Place',
        options: places,
        searchable: true,
        modelValue: 'me',
        'onUpdate:modelValue': (value: string | undefined) => {
          updates.push(value)
          void wrapper.setProps({ modelValue: value })
        },
        ...props,
      },
      attrs,
      attachTo: document.body,
    })
    return { wrapper, updates, input: wrapper.get('input[role="combobox"]') }
  }

  async function type(input: ReturnType<typeof mountSearch>['input'], text: string) {
    await settle()
    ;(input.element as HTMLInputElement).focus()
    await input.setValue(text)
    await settle()
  }

  for (const coarse of [false, true]) {
    it(`is a text field with the chosen label that opens the designed list on ${coarse ? 'a touch screen' : 'a desktop'}`, async () => {
      mockPointer(coarse)
      const { wrapper, input } = mountSearch()
      expect(wrapper.find('select').exists()).toBe(false)
      expect((input.element as HTMLInputElement).value).toBe('Merano')
      expect(input.attributes('aria-autocomplete')).toBe('list')
      expect(input.attributes('aria-expanded')).toBe('false')
      expect(input.attributes('id')).toBe(wrapper.get('label').attributes('for'))
      await input.trigger('click')
      await settle()
      expect(input.attributes('aria-expanded')).toBe('true')
      expect(rows()).toEqual(['Bolzano', 'Merano', 'Bressanone', 'Città di Castello', 'Nowhere'])
      expect(document.body.querySelector('[role="option"][data-value="bz"] .text-ink-muted')?.textContent).toBe('Municipality')
      expect(document.body.querySelector('[role="option"][data-value="no"]')?.hasAttribute('data-disabled')).toBe(true)
      wrapper.unmount()
    })
  }

  describe('on a desktop', () => {
    beforeEach(() => mockPointer(false))

    it('keeps the look of the closed select: size, block, icon padding and the chevron', () => {
      const icon = { render: () => h('svg', { class: 'icon' }) }
      const { wrapper, input } = mountSearch({ size: 'lg', block: true, icon })
      expect(wrapper.classes()).toEqual(expect.arrayContaining(['h-[46px]', 'flex', 'w-full', 'border-line']))
      expect(input.classes()).toContain('pl-10')
      expect(wrapper.findAll('svg').length).toBe(2)
      wrapper.unmount()
    })

    it('narrows the list to the labels that contain the typed text, ignoring case and accents, and marks the match', async () => {
      const { wrapper, input } = mountSearch()
      await type(input, 'CITTA')
      expect(rows()).toEqual(['Città di Castello'])
      expect(document.body.querySelector('[role="option"] mark')?.textContent).toBe('Città')
      await type(input, 'an')
      expect(rows()).toEqual(['Bolzano', 'Merano', 'Bressanone'])
      expect([...document.body.querySelectorAll('[role="option"] mark')].map((m) => m.textContent)).toEqual(['an', 'an', 'an'])
      wrapper.unmount()
    })

    it('highlights the first match, moves with the arrow keys and picks with Enter', async () => {
      const { wrapper, input, updates } = mountSearch()
      await type(input, 'an')
      expect(highlighted()).toContain('Bolzano')
      await press('ArrowDown')
      expect(highlighted()).toBe('Merano')
      await press('ArrowDown')
      await press('Enter')
      expect(updates).toEqual(['br'])
      expect(document.body.querySelector('[role="listbox"]')).toBeNull()
      await settle()
      expect((input.element as HTMLInputElement).value).toBe('Bressanone')
      wrapper.unmount()
    })

    it('matches the description too and marks the match there', async () => {
      const { wrapper, input } = mountSearch()
      await type(input, 'munic')
      expect(rows()).toEqual(['Bolzano'])
      expect(document.body.querySelector('[role="option"] mark')?.textContent).toBe('Munic')
      wrapper.unmount()
    })

    it('lists and highlights first the option whose label is the typed text, written alike before equal once folded', async () => {
      const options = [
        { value: 'sud', label: 'Bolzano Sud' },
        { value: 'lower', label: 'bolzano' },
        { value: 'exact', label: 'Bolzano' },
      ]
      const { wrapper, input, updates } = mountSearch({ options, modelValue: undefined })
      await type(input, 'Bolzano')
      expect(rows()).toEqual(['Bolzano', 'bolzano', 'Bolzano Sud'])
      expect(highlighted()).toBe('Bolzano')
      await type(input, 'BOLZANO')
      expect(rows()).toEqual(['bolzano', 'Bolzano', 'Bolzano Sud'])
      await press('Enter')
      expect(updates).toEqual(['lower'])
      wrapper.unmount()
    })

    it('without allowCustom takes typed text for the label it equals once folded', async () => {
      const { wrapper, input, updates } = mountSearch({ modelValue: undefined })
      await type(input, 'bressanone')
      await press('Enter')
      expect(updates).toEqual(['br'])
      wrapper.unmount()
    })

    it('emits search with the typed text, not with the label it puts back', async () => {
      const searches: string[] = []
      const { wrapper, input } = mountSearch({ onSearch: (text: string) => searches.push(text) })
      await input.trigger('click')
      await settle()
      expect(searches).toEqual([])
      await type(input, 'me ')
      await type(input, '')
      await type(input, 'br')
      await press('Escape')
      await settle()
      expect(searches).toEqual(['me ', '', 'br'])
      wrapper.unmount()
    })

    it('picks a row with a click', async () => {
      const { wrapper, input, updates } = mountSearch()
      await type(input, 'bol')
      const row = document.body.querySelector<HTMLElement>('[role="option"][data-value="bz"]')!
      row.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
      row.click()
      await settle()
      expect(updates).toEqual(['bz'])
      wrapper.unmount()
    })

    it('opens with ArrowDown on the chosen option', async () => {
      const { wrapper, input } = mountSearch()
      ;(input.element as HTMLInputElement).focus()
      await input.trigger('keydown', { key: 'ArrowDown' })
      await settle()
      expect(input.attributes('aria-expanded')).toBe('true')
      expect(document.body.querySelector('[role="option"][aria-selected="true"]')?.getAttribute('data-value')).toBe('me')
      wrapper.unmount()
    })

    it('closes with Escape, keeps the model and puts the chosen label back', async () => {
      const { wrapper, input, updates } = mountSearch()
      await type(input, 'bre')
      await press('Escape')
      await settle()
      expect(document.body.querySelector('[role="listbox"]')).toBeNull()
      expect(updates).toEqual([])
      expect((input.element as HTMLInputElement).value).toBe('Merano')
      wrapper.unmount()
    })

    it('says so when nothing matches, and Enter then changes nothing', async () => {
      const { wrapper, input, updates } = mountSearch({ emptyText: 'Nothing found' })
      await type(input, 'xyz')
      expect(rows()).toEqual([])
      expect(document.body.querySelector('[role="listbox"]')?.textContent).toContain('Nothing found')
      await press('Enter')
      expect(updates).toEqual([])
      wrapper.unmount()
    })

    it('renders at most 100 rows of a long list and says how many more match', async () => {
      const many = Array.from({ length: 1000 }, (_, index) => ({ value: `s${index}`, label: `Station ${index}` }))
      const { wrapper, input } = mountSearch({ options: many, modelValue: undefined, moreLabel: '{count} more' })
      await type(input, 'station')
      expect(rows()).toHaveLength(100)
      expect(document.body.querySelector('[role="listbox"]')?.textContent).toContain('900 more')
      await type(input, 'station 99')
      expect(rows()).toEqual(['Station 99', 'Station 990', 'Station 991', 'Station 992', 'Station 993', 'Station 994', 'Station 995', 'Station 996', 'Station 997', 'Station 998', 'Station 999'])
      wrapper.unmount()
    })

    it('carries an option whose value is the empty string', async () => {
      const { wrapper, input, updates } = mountSearch({ options: [{ value: '', label: 'Any place' }, ...places], modelValue: 'me' })
      await type(input, 'any')
      await press('Enter')
      expect(updates).toEqual([''])
      expect((input.element as HTMLInputElement).value).toBe('Any place')
      wrapper.unmount()
    })

    describe('with allowCustom', () => {
      it('offers the typed text as the first row and keeps it with Enter', async () => {
        const { wrapper, input, updates } = mountSearch({ allowCustom: true, customLabel: 'Add “{text}”' })
        await type(input, 'Bol')
        expect(rows()).toEqual(['Add “Bol”', 'Bolzano'])
        expect(highlighted()).toBe('Add “Bol”')
        await press('Enter')
        expect(updates).toEqual(['Bol'])
        await settle()
        expect((input.element as HTMLInputElement).value).toBe('Bol')
        wrapper.unmount()
      })

      it('offers no custom row for text written exactly like an option label', async () => {
        const { wrapper, input } = mountSearch({ allowCustom: true })
        await type(input, 'Bolzano')
        expect(rows()).toEqual(['Bolzano'])
        wrapper.unmount()
      })

      it('keeps text that differs from a label only in case or accents as its own value', async () => {
        const { wrapper, input, updates } = mountSearch({ allowCustom: true, modelValue: undefined })
        await type(input, 'merano')
        expect(rows()).toEqual(['Use “merano”', 'Merano'])
        expect(highlighted()).toBe('Use “merano”')
        await press('Enter')
        expect(updates).toEqual(['merano'])
        wrapper.unmount()
      })

      it('keeps typed text when the field loses focus, takes an option for its exact label, and clears when emptied', async () => {
        const outside = document.createElement('button')
        document.body.appendChild(outside)
        const { wrapper, input, updates } = mountSearch({ allowCustom: true })
        const leave = async (text: string) => {
          ;(input.element as HTMLInputElement).value = text
          input.element.dispatchEvent(new FocusEvent('blur', { relatedTarget: outside }))
          await settle()
        }
        await leave('Laives')
        await leave('Merano')
        await leave('MERANO')
        await leave('')
        expect(updates).toEqual(['Laives', 'me', 'MERANO', undefined])
        wrapper.unmount()
      })

      it('shows a value that is no option as the text of the field', () => {
        const { wrapper, input } = mountSearch({ allowCustom: true, modelValue: 'Laives' })
        expect((input.element as HTMLInputElement).value).toBe('Laives')
        wrapper.unmount()
      })
    })

    it('without allowCustom drops typed text on blur', async () => {
      const outside = document.createElement('button')
      document.body.appendChild(outside)
      const { wrapper, input, updates } = mountSearch()
      ;(input.element as HTMLInputElement).value = 'Laives'
      input.element.dispatchEvent(new FocusEvent('blur', { relatedTarget: outside }))
      await settle()
      expect(updates).toEqual([])
      wrapper.unmount()
    })

    it('empties the model with the clear button, which appears only while there is a value', async () => {
      const { wrapper, updates } = mountSearch({ clearable: true, clearLabel: 'Remove place' })
      const button = wrapper.get('button[aria-label="Remove place"]')
      await button.trigger('click')
      expect(updates).toEqual([undefined])
      await flushPromises()
      expect(wrapper.find('button[aria-label="Remove place"]').exists()).toBe(false)
      expect(document.activeElement).toBe(wrapper.get('input[role="combobox"]').element)
      wrapper.unmount()
    })

    it('shows no clear button while disabled', () => {
      const { wrapper, input } = mountSearch({ clearable: true }, { disabled: true })
      expect(wrapper.find('button[aria-label="Clear"]').exists()).toBe(false)
      expect(input.attributes('disabled')).toBeDefined()
      expect(wrapper.classes()).toContain('has-[:disabled]:bg-surface-muted')
      wrapper.unmount()
    })

    it('takes the id, the described-by and the error of a FormField', () => {
      const field = mount({
        components: { FormField, Select },
        setup: () => ({ options: places }),
        template: '<FormField label="Place" hint="Where" error="Pick one"><template #default="f"><Select v-bind="f" label="Place" :options="options" searchable /></template></FormField>',
      })
      const input = field.get('input[role="combobox"]')
      expect(input.attributes('aria-invalid')).toBe('true')
      expect(input.attributes('aria-describedby')).toBeDefined()
      expect(field.get('label[for]').attributes('for')).toBe(input.attributes('id'))
      expect(field.get('div.relative').classes()).toContain('border-danger')
    })

    it('opens its list inside the modal dialog that holds it and keeps the dialog open on Escape', async () => {
      const dialog = document.createElement('dialog')
      document.body.appendChild(dialog)
      dialog.showModal()
      const wrapper = mount(Select, { props: { label: 'Place', options: places, searchable: true }, attachTo: dialog })
      const input = wrapper.get('input[role="combobox"]')
      await type(input, 'b')
      expect(document.body.querySelector('[role="listbox"]')?.closest('dialog')).toBe(dialog)
      const cancel = new Event('cancel', { cancelable: true })
      dialog.dispatchEvent(cancel)
      expect(cancel.defaultPrevented).toBe(true)
      wrapper.unmount()
      dialog.remove()
    })

    it('submits the typed custom value under its name', async () => {
      const form = document.createElement('form')
      document.body.appendChild(form)
      const wrapper = mount(Select, {
        props: { label: 'Place', options: places, searchable: true, allowCustom: true, modelValue: 'Laives' },
        attrs: { name: 'place', required: true },
        attachTo: form,
      })
      expect(Object.fromEntries(new FormData(form).entries())).toEqual({ place: 'Laives' })
      expect(wrapper.get('input[role="combobox"]').attributes('aria-required')).toBe('true')
      wrapper.unmount()
    })

    it('keeps typed text when a tap outside closes the list while the field still has focus', async () => {
      const { wrapper, input, updates } = mountSearch({ allowCustom: true })
      await type(input, 'Laives')
      expect(document.body.querySelector('[role="listbox"]')).not.toBeNull()
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }))
      await settle()
      expect(document.body.querySelector('[role="listbox"]')).toBeNull()
      expect(updates).toEqual(['Laives'])
      wrapper.unmount()
    })

    it('never takes a disabled option for typed text: with allowCustom it stays custom, without it Enter picks nothing', async () => {
      const custom = mountSearch({ allowCustom: true })
      await type(custom.input, 'nowhere')
      expect(rows()).toEqual(['Use “nowhere”', 'Nowhere'])
      expect(highlighted()).toBe('Use “nowhere”')
      custom.input.element.dispatchEvent(new FocusEvent('blur'))
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }))
      await settle()
      expect(custom.updates).toEqual(['nowhere'])
      custom.wrapper.unmount()

      const strict = mountSearch()
      await type(strict.input, 'nowhere')
      await press('Enter')
      expect(strict.updates).toEqual([])
      strict.wrapper.unmount()
    })

    it('keeps the focus in the field when a row is pressed and picked', async () => {
      const { wrapper, input, updates } = mountSearch()
      await type(input, 'bre')
      const row = document.body.querySelector<HTMLElement>('[role="option"][data-value="br"]')!
      const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
      row.dispatchEvent(press)
      expect(press.defaultPrevented).toBe(true)
      row.click()
      await settle()
      expect(updates).toEqual(['br'])
      expect(document.activeElement).toBe(input.element)
      wrapper.unmount()
    })

    it('leaves Home and End to the text field, so they move the caret', async () => {
      const { wrapper, input } = mountSearch()
      await type(input, 'an')
      await press('ArrowDown')
      const before = highlighted()
      for (const key of ['Home', 'End']) {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
        input.element.dispatchEvent(event)
        await settle()
        expect(event.defaultPrevented).toBe(false)
        expect(highlighted()).toBe(before)
      }
      wrapper.unmount()
    })

    it('does not submit the form around it on an Enter that has no row to pick', async () => {
      const form = document.createElement('form')
      document.body.appendChild(form)
      const wrapper = mount(Select, { props: { label: 'Place', options: places, searchable: true }, attachTo: form })
      const input = wrapper.get('input[role="combobox"]')
      await type(input, 'xyz')
      const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      input.element.dispatchEvent(enter)
      expect(enter.defaultPrevented).toBe(true)
      wrapper.unmount()
    })

    it('moves the highlight to the first row when the options are replaced under it, and shows changed labels', async () => {
      const { wrapper, input } = mountSearch()
      await type(input, 'b')
      expect(highlighted()).toContain('Bolzano')
      await wrapper.setProps({ options: [{ value: 'me', label: 'Meran' }, { value: 'bx', label: 'Brixen' }] })
      await settle()
      expect(rows()).toEqual(['Brixen'])
      expect(highlighted()).toBe('Brixen')
      await wrapper.setProps({ options: [{ value: 'bx', label: 'Bressanone/Brixen' }] })
      await settle()
      expect(rows()).toEqual(['Bressanone/Brixen'])
      wrapper.unmount()
    })

    it('opens a long list on the chosen option even when it lies past the rows it renders', async () => {
      const many = Array.from({ length: 1000 }, (_, index) => ({ value: `s${index}`, label: `Station ${index}` }))
      const { wrapper, input } = mountSearch({ options: many, modelValue: 's500' })
      await input.trigger('click')
      await settle()
      const first = document.body.querySelector('[role="option"]')!
      expect(first.getAttribute('data-value')).toBe('s500')
      expect(first.getAttribute('aria-selected')).toBe('true')
      expect(rows()).toHaveLength(100)
      wrapper.unmount()
    })

    it('marks an accent written as a separate character together with its letter', async () => {
      const { wrapper, input } = mountSearch({ options: [{ value: 'ct', label: 'Citta\u0300 di Castello' }], modelValue: undefined })
      await type(input, 'citta')
      expect(document.body.querySelector('[role="option"] mark')?.textContent).toBe('Citta\u0300')
      wrapper.unmount()
    })

    it('names its list with the label and announces the empty state and the cap outside the list', async () => {
      const many = Array.from({ length: 150 }, (_, index) => ({ value: `s${index}`, label: `Station ${index}` }))
      const { wrapper, input } = mountSearch({ options: many, modelValue: undefined, moreLabel: '{count} more', emptyText: 'Nothing found' })
      const status = wrapper.get('[role="status"]')
      await type(input, 'station')
      expect(document.body.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe('Place')
      expect(status.text()).toBe('50 more')
      await type(input, 'xyz')
      expect(status.text()).toBe('Nothing found')
      expect(document.body.querySelector('[role="listbox"] [role="status"]')).toBeNull()
      wrapper.unmount()
    })

    it('waits for the end of a composition before filtering and before emitting search', async () => {
      const searches: string[] = []
      const { wrapper, input } = mountSearch({ onSearch: (text: string) => searches.push(text) })
      ;(input.element as HTMLInputElement).focus()
      await input.trigger('click')
      await settle()
      input.element.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      ;(input.element as HTMLInputElement).value = 'mer'
      input.element.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
      await settle()
      expect(rows()).toHaveLength(5)
      expect(searches).toEqual([])
      input.element.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
      await settle()
      expect(rows()).toEqual(['Merano'])
      expect(searches).toEqual(['mer'])
      wrapper.unmount()
    })
  })
})

describe('Select options with a description', () => {
  beforeEach(() => mockPointer(false))
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('shows it muted after the label in the designed list and keeps it out of the closed control', async () => {
    const wrapper = mount(Select, {
      props: { label: 'Subject', options: [{ value: 'a', label: 'Parking', description: 'Dataset' }], modelValue: 'a' },
      attachTo: document.body,
    })
    expect(wrapper.get('[role="combobox"]').text()).toBe('Parking')
    await wrapper.get('[role="combobox"]').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(document.body.querySelector('[role="option"] .text-ink-muted')?.textContent).toBe('Dataset')
    wrapper.unmount()
  })

  it('clears a plain select too', async () => {
    const updates: (string | undefined)[] = []
    const wrapper = mount(Select, {
      props: { label: 'Sort', options: [{ value: 'a', label: 'A' }], modelValue: 'a', clearable: true, 'onUpdate:modelValue': (v: string | undefined) => updates.push(v) },
    })
    await wrapper.get('button[aria-label="Clear"]').trigger('click')
    expect(updates).toEqual([undefined])
  })
})
