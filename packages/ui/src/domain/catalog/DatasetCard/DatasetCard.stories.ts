// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Lock } from '@lucide/vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import DatasetCard from './DatasetCard.vue'

const meta = {
  title: 'Domain/Catalog/DatasetCard',
  component: DatasetCard,
  args: {
    title: 'Parking real-time availability',
    href: '#parking',
    category: 'Mobility',
    description: 'Free spaces in public car parks, updated every few minutes.',
    tags: [
      { label: 'Open', tone: 'success' },
      { label: 'Real-time', tone: 'outline' },
    ],
    distributionCount: 3,
    distributionTypes: ['Content', 'Time series', 'Archive'],
    meta: 'Updated 4 min ago · Data from 2014',
  },
  decorators: [() => ({ template: '<div class="w-[294px]"><story /></div>' })],
  render: (args) => ({
    components: { DatasetCard },
    setup: () => ({ args, bookmarked: ref(false) }),
    template: '<DatasetCard v-bind="args" v-model:bookmarked="bookmarked" />',
  }),
} satisfies Meta<typeof DatasetCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const FollowedAndBookmarked: Story = {
  args: { following: true },
  render: (args) => ({
    components: { DatasetCard },
    setup: () => ({ args }),
    template: '<DatasetCard v-bind="args" :bookmarked="true" />',
  }),
}

export const UponRequest: Story = {
  args: {
    title: 'Traffic counters',
    category: 'Mobility',
    tags: [{ label: 'Upon request', tone: 'warning' }],
    distributionCount: 1,
    distributionTypes: ['Content'],
  },
  render: (args) => ({
    components: { DatasetCard },
    setup: () => ({ args }),
    template: `
      <DatasetCard v-bind="args">
        <a href="#request" class="relative z-10 font-bold underline underline-offset-2">Request access</a>
      </DatasetCard>`,
  }),
}

export const KnownIssue: Story = {
  args: { title: 'Malyn city public transport', category: 'Municipality', knownIssues: 1 },
}

export const Deprecated: Story = {
  args: {
    title: 'Regional bus and train timetables',
    tags: [
      { label: 'Open', tone: 'success' },
      { label: 'Deprecated · Archived from 31.03.2027', tone: 'danger' },
    ],
  },
  render: (args) => ({
    components: { DatasetCard },
    setup: () => ({ args }),
    template: `
      <DatasetCard v-bind="args">
        <p class="text-ink-muted">Replaced by: <a href="#new" class="relative z-10 font-bold text-ink">Regional timetables v2</a></p>
      </DatasetCard>`,
  }),
}

export const Archived: Story = {
  args: { tags: [{ label: 'Deprecated · Archived', tone: 'muted' }] },
}

export const Previewing: Story = { args: { previewing: true } }

export const MatchedInDistribution: Story = {
  args: { matchIn: 'Timetables · GTFS Schedule', knownIssues: 2 },
}

export const WithoutBookmarkAndPreview: Story = {
  args: { previewable: false, bookmarkable: false },
}

export const TranslatedLines: Story = {
  args: {
    title: 'Parkplatzbelegung',
    category: 'Mobilität',
    distributionCount: 3,
    knownIssues: 2,
    distributionsLabel: (count: number) => `${count} Distributionen`,
    knownIssuesLabel: (count: number) => `${count} mit bekannten Problemen`,
    previewLabel: 'Vorschau',
    bookmarkLabel: 'Merken',
  },
}

export const AccessTagAndTypeChips: Story = {
  args: {
    tags: [{ label: 'Partly on request', tone: 'warning', icon: Lock }],
    distributionCount: 3,
    distributionTypes: ['Time series', 'Content', 'GTFS'],
    typeChips: true,
  },
}
