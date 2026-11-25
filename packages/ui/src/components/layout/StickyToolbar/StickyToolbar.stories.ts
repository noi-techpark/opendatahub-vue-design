// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../actions/Button/Button.vue'
import AppShell from '../AppShell/AppShell.vue'
import PageHeader from '../PageHeader/PageHeader.vue'
import StickyToolbar from './StickyToolbar.vue'

const meta = {
  title: 'Components/Layout/StickyToolbar',
  component: StickyToolbar,
  parameters: { layout: 'fullscreen' },
  args: { label: 'Edit dashboard' },
  render: (args) => ({
    components: { AppShell, Button, PageHeader, StickyToolbar },
    setup: () => ({ args, rows: Array.from({ length: 24 }, (_, index) => index + 1) }),
    template: `
      <AppShell product-name="Open Data Hub / Console">
        <div class="flex flex-col gap-6 px-4 py-8 sm:px-6 lg:px-10">
          <PageHeader title="Overview" />
          <StickyToolbar v-bind="args">
            <Button size="sm">Add widget</Button>
            <Button variant="ghost" size="sm">Undo</Button>
            <template #actions>
              <Button variant="ghost" size="sm">Cancel</Button>
              <Button size="sm">Save</Button>
            </template>
            <template #status>Editing the desktop layout. You have unsaved changes.</template>
          </StickyToolbar>
          <div v-for="row in rows" :key="row" class="rounded-control border border-line p-6">Widget {{ row }}</div>
        </div>
      </AppShell>
    `,
  }),
} satisfies Meta<typeof StickyToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const BelowTheHeader: Story = {}
