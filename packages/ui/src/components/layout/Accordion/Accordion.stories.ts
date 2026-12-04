// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Tag from '../../data-display/Tag/Tag.vue'
import FactList from '../../data-display/FactList/FactList.vue'
import FormField from '../../forms/FormField/FormField.vue'
import TextInput from '../../forms/TextInput/TextInput.vue'
import Toggle from '../../forms/Toggle/Toggle.vue'
import Accordion from './Accordion.vue'

const faq = [
  { value: 'access', label: 'Who can use the data?', meta: 'Licences' },
  { value: 'update', label: 'How often is a dataset updated?' },
  { value: 'formats', label: 'Which formats can I download?', meta: '6 formats' },
  { value: 'support', label: 'Where do I report a wrong value?' },
]

const faqTemplate = `
  <Accordion v-bind="args" v-model="open">
    <template #access><p class="max-w-measure">Open datasets are published under CC0 or CC BY 4.0 and can be reused without asking. Closed providers need an agreement first; the dataset page says which apply.</p></template>
    <template #update><p class="max-w-measure">Realtime distributions are refreshed every few minutes; static ones when their provider publishes a new version, checked daily.</p></template>
    <template #formats><p class="max-w-measure">JSON from the APIs, and GTFS, NeTEx, SIRI, GBFS or GeoJSON files where a distribution offers them.</p></template>
    <template #support><p class="max-w-measure">Use the feedback link on the dataset page; it reaches the team that maintains the provider's integration.</p></template>
  </Accordion>`

const meta = {
  title: 'Components/Layout/Accordion',
  component: Accordion,
  args: { items: faq, headingLevel: 3 },
  render: (args) => ({
    components: { Accordion },
    setup: () => ({ args, open: ref('formats') }),
    template: `<div class="max-w-form">${faqTemplate}</div>`,
  }),
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

/** Stacked items between rules, one open at a time; each trigger is an `h3`, so the questions are in the page outline. */
export const Bordered: Story = {}

/** `type="multiple"`: opening one item leaves the others as they are. */
export const Multiple: Story = {
  args: { type: 'multiple' },
  render: (args) => ({
    components: { Accordion },
    setup: () => ({ args, open: ref(['access', 'formats']) }),
    template: `<div class="max-w-form">${faqTemplate}</div>`,
  }),
}

const changes = [
  {
    tag: 'Added',
    tone: 'success',
    title: 'Parking occupancy for Merano',
    when: '28 Nov 2026 · Parking stations',
    body: 'A new distribution for the Merano garages, refreshed every five minutes.',
    fields: [
      { label: 'Distribution', value: 'parking-stations.merano', mono: true },
      { label: 'Standard', value: 'opendatahub-timeseries' },
    ],
  },
  {
    tag: 'Changed',
    tone: 'outline',
    title: 'Weather stations report wind gusts',
    when: '21 Nov 2026 · Weather',
    body: 'Two fields were added to every measurement; the older ones are unchanged.',
    fields: [
      { label: 'New fields', value: 'wind-gust, wind-gust-direction', mono: true },
      { label: 'Affects', value: '42 stations' },
    ],
  },
  {
    tag: 'Deprecated',
    tone: 'warning',
    title: 'Old e-charging endpoint',
    when: '14 Nov 2026 · E-charging',
    body: 'The v1 endpoint stays online until March 2027; move to the distribution listed below.',
    fields: [{ label: 'Replacement', value: 'echarging-stations.inventory', mono: true }],
  },
]

/** A compact "Details" toggle inside each row of a dense list, where a native `details` element sits today. */
export const Inline: Story = {
  args: { variant: 'inline', items: [{ value: 'details', label: 'Details' }], headingLevel: undefined },
  render: (args) => ({
    components: { Accordion, Tag, FactList },
    setup: () => ({ args, changes }),
    template: `
      <ul class="max-w-form divide-y divide-line">
        <li v-for="change in changes" :key="change.title" class="py-3">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Tag :tone="change.tone">{{ change.tag }}</Tag>
            <span class="text-ui font-semibold">{{ change.title }}</span>
          </div>
          <p class="mt-1 text-body-sm text-ink-muted">{{ change.when }}</p>
          <div class="mt-1">
            <Accordion v-bind="args">
              <template #details>
                <p class="mb-2 max-w-measure text-ink">{{ change.body }}</p>
                <FactList :items="change.fields" />
              </template>
            </Accordion>
          </div>
        </li>
      </ul>`,
  }),
}

/** A form's rarely changed fields, folded into one "Advanced" item under the fields everyone fills in. */
export const AdvancedSettings: Story = {
  args: { items: [{ value: 'advanced', label: 'Advanced', meta: '3 settings' }], headingLevel: undefined },
  render: (args) => ({
    components: { Accordion, FormField, TextInput, Toggle },
    setup: () => ({ args, open: ref<string>(), refresh: ref(true) }),
    template: `
      <form class="max-w-form space-y-4" @submit.prevent>
        <FormField label="Widget title" v-slot="field">
          <TextInput v-bind="field" model-value="Parking in Bolzano" />
        </FormField>
        <FormField label="Dataset" v-slot="field">
          <TextInput v-bind="field" model-value="parking-stations" />
        </FormField>
        <Accordion v-bind="args" v-model="open">
          <template #advanced>
            <div class="space-y-4">
              <div class="flex items-center justify-between gap-4">
                <span class="text-body">Refresh automatically</span>
                <Toggle v-model="refresh" label="Refresh automatically" />
              </div>
              <FormField label="Refresh interval (seconds)" hint="At least 60." v-slot="field">
                <TextInput v-bind="field" model-value="300" />
              </FormField>
              <FormField label="Time zone" v-slot="field">
                <TextInput v-bind="field" model-value="Europe/Rome" />
              </FormField>
            </div>
          </template>
        </Accordion>
      </form>`,
  }),
}

/** At 390px a long label wraps beside the chevron and its meta stays on the right. */
export const PhoneWidth: Story = {
  args: {
    items: [
      { value: 'access', label: 'Who can use the data, and do I need to ask the provider first?', meta: 'Licences' },
      ...faq.slice(1),
    ],
  },
  globals: { viewport: { value: 'mobile', isRotated: false } },
  render: (args) => ({
    components: { Accordion },
    setup: () => ({ args, open: ref('access') }),
    template: `<div class="w-[390px] max-w-full">${faqTemplate}</div>`,
  }),
}
