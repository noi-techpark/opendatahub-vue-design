// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, ref } from 'vue'
import TextInput from '../../../components/forms/TextInput/TextInput.vue'
import SchemaTable from './SchemaTable.vue'
import type { SchemaField } from './SchemaTable.vue'
import { contentSchema, timeseriesSchema } from './SchemaTable.fake'

const meta = {
  title: 'Domain/Dataset/SchemaTable',
  component: SchemaTable,
  args: {
    fields: [
      { id: 'scode', name: 'scode', description: 'Unique station code', type: 'string', nullPercent: 0, distinct: 184 },
      { id: 'sorigin', name: 'sorigin', description: 'Data provider', type: 'string', nullPercent: 0, distinct: 2 },
      { id: 'scoordinate', name: 'scoordinate', description: 'WGS84 position of the station', type: 'object', group: 'object', nullPercent: 0 },
      { id: 'scoordinate.x', name: 'x', description: 'Longitude', type: 'number', subtype: 'float64', parent: 'scoordinate', nullPercent: 2, distinct: 182 },
      { id: 'smetadata.paymentmethods', name: 'smetadata.paymentmethods', description: 'Accepted payment methods', type: 'list of strings', group: 'array', nullPercent: 38 },
      { id: 'smetadata.paymentmethods[]', name: '[]', type: 'string', parent: 'smetadata.paymentmethods', nullPercent: 38, distinct: 5 },
      { id: 'sactive', name: 'sactive', description: 'Whether the station is in use', type: 'string', nullPercent: 100 },
      { id: 'free', name: 'free', description: 'Free places; use the measurement instead', type: 'number', nullPercent: 0, distinct: 541, deprecated: true },
    ],
  },
} satisfies Meta<typeof SchemaTable>

export default meta
type Story = StoryObj<typeof meta>

/** Every field is drawn, expanded: indentation and a thin guide line show the hierarchy. A field without data is muted, a deprecated one struck through and labelled. The (i) button at the end of a row, or a click on the row, opens its details. */
export const Default: Story = {}

/** A content distribution of about 190 fields with nested objects, lists and keyed maps. The page passes `fields` whole; nothing folds and there is no row cap, so the page scrolls, not the table. */
export const ContentDistribution: Story = {
  args: { fields: contentSchema, locale: 'en' },
  parameters: { showcase: { viewports: [1280, 375] } },
}

/** A timeseries distribution: a flat list of fields, several of them without data. */
export const Timeseries: Story = {
  args: { fields: timeseriesSchema, locale: 'en' },
}

/** Details: the full path, Copy path, Copy link (when the page passes `linkFor`), the distinct count and the five most frequent values, expandable to every kept value. The page owns `open`, so a link can open a field. */
export const OpenField: Story = {
  args: { fields: contentSchema, locale: 'en', linkFor: (id: string) => `https://example.org/schema?field=${encodeURIComponent(id)}` },
  render: (args) => ({
    components: { SchemaTable },
    setup: () => ({ args, open: ref<string | undefined>('Altitude') }),
    template: '<SchemaTable v-bind="args" v-model:open="open" scroll-to="Altitude" />',
  }),
}

function matching(fields: SchemaField[], query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return fields
  const byId = new Map(fields.map((field) => [field.id, field]))
  const keep = new Set<string>()
  for (const field of fields) {
    if (!`${field.id} ${field.description ?? ''}`.toLowerCase().includes(needle)) continue
    for (let current: SchemaField | undefined = field; current; current = current.parent ? byId.get(current.parent) : undefined) keep.add(current.id)
  }
  return fields.filter((field) => keep.has(field.id))
}

/** Searching is the page's job: it passes only the matching rows with the fields that lead to them, and `highlight` marks the match. */
export const Searching: Story = {
  args: { fields: contentSchema, locale: 'en' },
  render: (args) => ({
    components: { SchemaTable, TextInput },
    setup: () => {
      const query = ref('gps')
      return { args, query, shown: computed(() => matching(args.fields, query.value)) }
    },
    template: `
      <div class="flex flex-col gap-4">
        <TextInput v-model="query" label="Find a field" />
        <SchemaTable v-bind="args" :fields="shown" :highlight="query" />
      </div>`,
  }),
}

/** In a container narrower than 600 px, whatever the viewport, a row takes two lines: name, filled, type and the (i) button, then the description. */
export const NarrowContainer: Story = {
  args: { fields: contentSchema, locale: 'en' },
  render: (args) => ({
    components: { SchemaTable },
    setup: () => ({ args }),
    template: '<div class="w-[390px] max-w-full border border-line"><SchemaTable v-bind="args" /></div>',
  }),
}

/** Every string the table writes comes from `labels`; the ones left out keep their English default. */
export const German: Story = {
  args: {
    fields: contentSchema.slice(0, 40),
    locale: 'de',
    caption: 'Felder der Distribution',
    labels: {
      field: 'Feld',
      type: 'Typ',
      filled: 'Befüllt',
      description: 'Beschreibung',
      noData: 'keine Daten',
      deprecated: 'Veraltet',
      details: 'Details',
      hideDetails: 'Details ausblenden',
      detailsFor: 'Details zu {path}',
      copyPath: 'Pfad kopieren',
      copyLink: 'Link kopieren',
      copied: 'Kopiert',
      copyFailed: 'Kopieren fehlgeschlagen',
      distinctOne: '{count} verschiedener Wert',
      distinctOther: '{count} verschiedene Werte',
      topValues: 'Häufigste Werte',
      topValuesKept: 'die ersten {shown} von {total} behalten',
      showAllValues: 'Alle {count} Werte zeigen',
      showFewerValues: 'Weniger Werte zeigen',
    },
    linkFor: (id: string) => `https://example.org/schema?field=${encodeURIComponent(id)}`,
  },
}
