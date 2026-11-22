// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Button from '../../../components/actions/Button/Button.vue'
import DatasetPreview from './DatasetPreview.vue'
import Drawer from '../../../components/overlays/Drawer/Drawer.vue'

const meta = {
  title: 'Domain/Catalog/DatasetPreview',
  component: DatasetPreview,
  args: {
    title: 'E-charging stations',
    category: 'Mobility',
    href: '#dataset',
    description: 'Charging stations, their plugs and the live status of each plug, in one dataset.',
    tags: [
      { label: 'Open', tone: 'success' },
      { label: 'Core / Production', tone: 'muted' },
      { label: 'Real-time', tone: 'outline' },
    ],
    facts: [
      { label: 'Time coverage', value: '2019 – today' },
      { label: 'Licence', value: 'CC0 1.0' },
      { label: 'Last update', value: '2 min ago' },
      { label: 'Coverage', value: '412 stations · 1,240 plugs' },
    ],
    distributions: [
      { id: 'a', name: 'Stations', format: 'Content' },
      { id: 'b', name: 'Plugs', format: 'Content' },
      { id: 'c', name: 'Plug status', format: 'Time series', issue: 'Outage in Merano' },
      { id: 'd', name: 'Historical export', format: 'Archive' },
    ],
    position: 3,
    total: 243,
  },
  decorators: [() => ({ template: '<div class="w-[520px] max-w-full border-l-2 border-ink"><story /></div>' })],
} satisfies Meta<typeof DatasetPreview>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { parameters: { showcase: { viewports: [1280, 375] } } }

export const FirstResult: Story = { args: { position: 1, hasPrevious: false } }

export const LastResult: Story = { args: { position: 243, hasNext: false } }

export const NoKnownIssue: Story = {
  args: {
    distributions: [
      { id: 'a', name: 'Stations', format: 'Content' },
      { id: 'b', name: 'Plugs', format: 'Content' },
    ],
  },
}

export const Minimal: Story = { args: { tags: [], facts: [], distributions: [], description: undefined, position: undefined, total: undefined } }

export const InBottomSheet: Story = {
  decorators: [],
  render: (args) => ({
    components: { DatasetPreview, Drawer, Button },
    setup: () => ({ args, open: ref(false) }),
    template: `
      <div>
        <Button @click="open = true">Preview</Button>
        <Drawer v-model:open="open" side="bottom" headerless :title="args.title">
          <DatasetPreview v-bind="args" @close="open = false" />
        </Drawer>
      </div>`,
  }),
}
