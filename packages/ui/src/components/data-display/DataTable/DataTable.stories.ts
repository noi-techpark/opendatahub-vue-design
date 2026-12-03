// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import type { ConcreteComponent } from 'vue'
import ActionMenu from '../../actions/ActionMenu/ActionMenu.vue'
import DataTable from './DataTable.vue'
import Tag from '../Tag/Tag.vue'

const columns = [
  { key: 'name', label: 'Name', class: 'w-[30%]' },
  { key: 'created', label: 'Created' },
  { key: 'expires', label: 'Expires' },
  { key: 'permission', label: 'Permissions' },
]
const rows = [
  { id: 'a', name: 'Thesis notebook', created: '12.10.2026', expires: '12.10.2027', permission: 'Read' },
  { id: 'b', name: 'Parking dashboard (prod)', created: '04.03.2026', expires: '04.03.2027', permission: 'Fine-grained' },
]

// A generic component does not fit Meta's component typing; the stories pass args through a wrapper.
const meta: Meta = {
  title: 'Components/Data display/DataTable',
  component: DataTable as unknown as ConcreteComponent,
  args: { columns, rows, rowKey: 'id', caption: 'Tokens' },
  render: (args) => ({
    components: { DataTable: DataTable as unknown as ConcreteComponent, ActionMenu, Tag },
    setup: () => ({ args }),
    template: `
      <DataTable v-bind="args">
        <template #cell-name="{ value }"><strong>{{ value }}</strong></template>
        <template #cell-permission="{ value }"><Tag tone="muted">{{ value }}</Tag></template>
        <template #actions="{ row }"><ActionMenu :label="'Actions for ' + row.name" :items="[{ value: 'revoke', label: 'Revoke', tone: 'danger' }]" /></template>
        <template #footer>Footer slot: pagination or a summary.</template>
      </DataTable>`,
  }),
}

export default meta
type Story = StoryObj

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop', isRotated: false } },
  parameters: { showcase: { viewports: [1280, 375] } },
}

export const Tablet: Story = { globals: { viewport: { value: 'tablet', isRotated: false } } }

/** No `mobile` set: first column is the title, every other column a labelled field. */
export const MobileStacked: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }

export const Empty: Story = {
  args: { rows: [] },
  render: (args) => ({
    components: { DataTable: DataTable as unknown as ConcreteComponent },
    setup: () => ({ args }),
    template: '<DataTable v-bind="args"><template #empty>No tokens yet.</template></DataTable>',
  }),
}

const priorityColumns = [
  { key: 'name', label: 'Name', mobile: 'title' },
  { key: 'created', label: 'Created', mobile: 'meta' },
  { key: 'expires', label: 'Expires', mobile: 'meta' },
  { key: 'permission', label: 'Permissions', mobile: 'field' },
  { key: 'id', label: 'Identifier', mobile: 'hidden' },
]

/** One column per priority: title heading, meta line joined by " · ", a labelled field; the identifier appears in the wide table only. */
export const MobilePriorities: Story = {
  args: { columns: priorityColumns, rows: rows.map((row, i) => ({ ...row, id: `tok_${i}` })) },
  globals: { viewport: { value: 'mobile', isRotated: false } },
}

const savedColumns = [
  { key: 'name', label: 'Name', mobile: 'title' },
  { key: 'source', label: 'Source', mobile: 'meta' },
  { key: 'saved', label: 'Saved', mobile: 'meta' },
  { key: 'settings', label: 'Saved settings', mobile: 'field' },
]
const savedRows = [
  { id: '1', name: 'Mobility, real-time, open', source: 'Platform', saved: '2 days ago', settings: 'Mobility, Real-time only, Open', default: false },
  { id: '2', name: 'E-charging and parking, Bolzano', source: 'Analytics', saved: '2 weeks ago', settings: 'layers: E-charging, Parking', default: true },
]

/** Realistic card: heading with a badge, one meta line, one field, a primary action and an overflow menu. */
export const MobileRealistic: Story = {
  args: { columns: savedColumns, rows: savedRows, caption: 'Saved queries' },
  globals: { viewport: { value: 'mobile', isRotated: false } },
  render: (args) => ({
    components: { DataTable: DataTable as unknown as ConcreteComponent, ActionMenu, Tag },
    setup: () => ({ args }),
    template: `
      <DataTable v-bind="args">
        <template #cell-name="{ row, value }">{{ value }} <Tag v-if="row.default" tone="dark">Default</Tag></template>
        <template #cell-settings="{ value }"><code class="rounded-inner bg-surface-muted px-1.5 py-0.5 text-body-sm">{{ value }}</code></template>
        <template #actions="{ row }">
          <span class="inline-flex items-center gap-1">
            <a href="#" class="rounded-control border-1.5 border-ink px-3 py-1 text-body font-bold">Open</a>
            <ActionMenu :label="'Actions for ' + row.name" :items="[{ value: 'rename', label: 'Rename' }, { value: 'delete', label: 'Delete', tone: 'danger' }]" />
          </span>
        </template>
      </DataTable>`,
  }),
}

/** A 420 character bitstring in a cell wraps inside its column; below `md` it wraps inside its card. */
export const UnbreakableText: Story = {
  args: {
    columns: [
      { key: 'name', label: 'Name', class: 'w-[20%]' },
      { key: 'created', label: 'Created', class: 'w-[20%]' },
      { key: 'permission', label: 'Valid days' },
    ],
    rows: [
      { id: 'a', name: 'Calendar 1', created: '12.10.2026', permission: '0000011'.repeat(60) },
      { id: 'b', name: 'Calendar 2', created: '04.03.2026', permission: '1' },
    ],
  },
  render: (args) => ({
    components: { DataTable: DataTable as unknown as ConcreteComponent },
    setup: () => ({ args }),
    template: '<DataTable v-bind="args" />',
  }),
  globals: { viewport: { value: 'desktop', isRotated: false } },
}

/** `linkedRows`: the title link, marked `data-row-link`, stays the one real link; a click elsewhere in the row goes to it, and nested controls and text selection still work. `rowTone` tints the rows that need attention. */
export const LinkedRows: Story = {
  args: { linkedRows: true, rowTone: (row: Record<string, unknown>) => (row.id === 'b' ? 'warning' : undefined) },
  render: (args) => ({
    components: { DataTable: DataTable as unknown as ConcreteComponent },
    setup: () => ({ args }),
    template: `
      <DataTable v-bind="args">
        <template #cell-name="{ row, value }"><a data-row-link :href="'#' + row.id" class="font-bold hover:underline">{{ value }}</a></template>
        <template #cell-permission="{ value }"><button type="button" class="underline">{{ value }}</button></template>
      </DataTable>`,
  }),
  parameters: { showcase: { viewports: [1280, 375] } },
}
