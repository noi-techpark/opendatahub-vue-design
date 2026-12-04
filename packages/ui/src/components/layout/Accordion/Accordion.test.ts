// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Accordion from './Accordion.vue'

const items = [
  { value: 'access', label: 'Who can access the data?', meta: '2 answers' },
  { value: 'licence', label: 'Which licence applies?' },
  { value: 'archived', label: 'Archived question', disabled: true },
]
const slots = { access: '<p>Access answer</p>', licence: '<p>Licence answer</p>', archived: '<p>Archived answer</p>' }

const triggers = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('button')
const panelOf = (wrapper: ReturnType<typeof mount>, index: number) =>
  wrapper.get(`#${triggers(wrapper)[index]!.attributes('aria-controls')}`)

describe('Accordion', () => {
  it('renders one button per item, wired to its content by aria-controls and aria-expanded', async () => {
    const wrapper = mount(Accordion, { props: { items, modelValue: 'access' }, slots })
    await flushPromises()
    const [first, second] = triggers(wrapper)
    expect(first!.attributes('aria-expanded')).toBe('true')
    expect(second!.attributes('aria-expanded')).toBe('false')
    expect(panelOf(wrapper, 0).text()).toBe('Access answer')
    expect(panelOf(wrapper, 0).attributes('hidden')).toBeUndefined()
  })

  // happy-dom reflects `hidden="until-found"` as a plain `hidden`; the browser keeps the value.
  it('keeps closed content in the document, hidden', async () => {
    const wrapper = mount(Accordion, { props: { items, modelValue: 'access' }, slots })
    await flushPromises()
    const closed = panelOf(wrapper, 1)
    expect(closed.attributes('hidden')).toBeDefined()
    expect(closed.text()).toBe('Licence answer')
  })

  it('opens one item at a time with type single and reports it through v-model', async () => {
    const wrapper = mount(Accordion, {
      props: { items, modelValue: 'access', 'onUpdate:modelValue': (v: unknown) => wrapper.setProps({ modelValue: v as string }) },
      slots,
    })
    await triggers(wrapper)[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual(['licence'])
    expect(triggers(wrapper)[0]!.attributes('aria-expanded')).toBe('false')
    expect(triggers(wrapper)[1]!.attributes('aria-expanded')).toBe('true')
  })

  it('closes the open item when collapsible, and keeps it open when not', async () => {
    const collapsible = mount(Accordion, { props: { items, modelValue: 'access' }, slots })
    await triggers(collapsible)[0]!.trigger('click')
    expect(collapsible.emitted('update:modelValue')!.at(-1)).toEqual([undefined])

    const fixed = mount(Accordion, { props: { items, modelValue: 'access', collapsible: false }, slots })
    await triggers(fixed)[0]!.trigger('click')
    expect(fixed.emitted('update:modelValue')).toBeUndefined()
    expect(triggers(fixed)[0]!.attributes('aria-expanded')).toBe('true')
  })

  it('keeps several items open with type multiple', async () => {
    const wrapper = mount(Accordion, { props: { items, type: 'multiple', modelValue: ['access'] }, slots })
    await triggers(wrapper)[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')!.at(-1)).toEqual([['access', 'licence']])
  })

  it('does not toggle a disabled item', async () => {
    const wrapper = mount(Accordion, { props: { items }, slots })
    const disabled = triggers(wrapper)[2]!
    expect(disabled.attributes('disabled')).toBeDefined()
    await disabled.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('names the trigger by its label and meta, and draws its chevron for sight only', () => {
    const wrapper = mount(Accordion, { props: { items }, slots })
    const first = triggers(wrapper)[0]!
    expect(first.text()).toBe('Who can access the data? 2 answers')
    expect(first.get('svg').attributes('aria-hidden')).toBe('true')
  })

  it('wraps each trigger in a heading only when a level is given', () => {
    expect(mount(Accordion, { props: { items }, slots }).find('h3').exists()).toBe(false)
    const headed = mount(Accordion, { props: { items, headingLevel: 3 }, slots })
    expect(headed.findAll('h3')).toHaveLength(items.length)
    expect(headed.get('h3 > button').text()).toContain('Who can access the data?')
  })

  it('draws the shared focus ring on every trigger, and a touch target on the small inline one', () => {
    for (const variant of ['bordered', 'inline'] as const) {
      const classes = triggers(mount(Accordion, { props: { items, variant }, slots }))[0]!.classes()
      expect(classes, variant).toContain('focus-visible:outline-focus')
    }
    const inline = triggers(mount(Accordion, { props: { items, variant: 'inline' }, slots }))[0]!.classes()
    expect(inline).toContain('pointer-coarse:before:h-touch')
    const bordered = triggers(mount(Accordion, { props: { items }, slots }))[0]!.classes()
    expect(bordered).toContain('min-h-touch')
  })

  it('animates the height only for people who have not asked for reduced motion', async () => {
    const wrapper = mount(Accordion, { props: { items, modelValue: 'access' }, slots })
    await flushPromises()
    const classes = panelOf(wrapper, 0).classes()
    expect(classes).toContain('motion-safe:data-[state=open]:animate-accordion-open')
    expect(classes).toContain('motion-safe:data-[state=closed]:animate-accordion-close')
    expect(classes.filter((c) => c.includes('animate-') && !c.startsWith('motion-safe:'))).toEqual([])
  })
})
