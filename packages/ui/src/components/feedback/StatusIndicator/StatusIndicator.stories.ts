// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StatusIndicator from './StatusIndicator.vue'

const meta = {
  title: 'Components/Feedback/StatusIndicator',
  component: StatusIndicator,
  args: { tone: 'success' },
} satisfies Meta<typeof StatusIndicator>

export default meta
type Story = StoryObj<typeof meta>

export const Met: Story = { render: (args) => ({ components: { StatusIndicator }, setup: () => ({ args }), template: '<StatusIndicator v-bind="args">Rule met · 0 errors</StatusIndicator>' }) }

export const AllTones: Story = {
  render: () => ({
    components: { StatusIndicator },
    template: `
      <div class="flex flex-col gap-3 text-body">
        <StatusIndicator tone="success">Rule met · 0 errors</StatusIndicator>
        <StatusIndicator tone="warning">Rule not met · 46 s between updates</StatusIndicator>
        <StatusIndicator tone="danger">Rule not met · 3 h</StatusIndicator>
        <StatusIndicator tone="muted">File · not profiled</StatusIndicator>
        <StatusIndicator tone="none" />
      </div>`,
  }),
}

export const Strong: Story = { render: (args) => ({ components: { StatusIndicator }, setup: () => ({ args }), template: '<StatusIndicator v-bind="args" strong>Meets the rule</StatusIndicator>' }) }
