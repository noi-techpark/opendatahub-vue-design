// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Stepper from './Stepper.vue'

const steps = [
  { label: 'Sent', date: '12.10.2026' },
  { label: 'In review', date: '13.10.2026' },
  { label: 'Forwarded to provider', date: '14.10.2026' },
  { label: 'Answered' },
  { label: 'Resolved or Declined' },
]

const meta = {
  title: 'Components/Navigation/Stepper',
  component: Stepper,
  parameters: { showcase: { viewports: [1280, 375] } },
  args: { steps, current: 2, label: 'Request status' },
  argTypes: { current: { control: { type: 'number', min: 0, max: 4 } } },
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

export const InProgress: Story = {}

export const Started: Story = { args: { current: 0 } }

export const Finished: Story = { args: { current: 4 } }

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
}
