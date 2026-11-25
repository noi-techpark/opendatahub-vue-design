// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Alert from '../../feedback/Alert/Alert.vue'
import Button from '../../actions/Button/Button.vue'
import ActionBar from './ActionBar.vue'

const meta = {
  title: 'Components/Layout/ActionBar',
  component: ActionBar,
  args: { sticky: false },
  render: (args) => ({
    components: { ActionBar, Button },
    setup: () => ({ args }),
    template: `
      <ActionBar v-bind="args">
        <template #actions>
          <Button disabled>Discard changes</Button>
          <Button variant="primary">Save</Button>
        </template>
      </ActionBar>`,
  }),
} satisfies Meta<typeof ActionBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithNotice: Story = {
  render: (args) => ({
    components: { ActionBar, Button, Alert },
    setup: () => ({ args }),
    template: `
      <ActionBar v-bind="args">
        <Alert tone="success">Saved.</Alert>
        <template #actions>
          <Button>Discard changes</Button>
          <Button variant="primary">Save</Button>
        </template>
      </ActionBar>`,
  }),
}

export const Failed: Story = {
  render: (args) => ({
    components: { ActionBar, Button, Alert },
    setup: () => ({ args }),
    template: `
      <ActionBar v-bind="args">
        <Alert tone="danger">Some fields need attention before saving.</Alert>
        <template #actions>
          <Button variant="primary">Save</Button>
        </template>
      </ActionBar>`,
  }),
}
