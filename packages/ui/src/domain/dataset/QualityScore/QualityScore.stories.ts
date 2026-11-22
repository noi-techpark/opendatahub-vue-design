// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import QualityScore from './QualityScore.vue'

const meta = {
  title: 'Domain/Dataset/QualityScore',
  component: QualityScore,
  args: {
    figures: [
      { value: '28 s', label: 'median interval, 24 h' },
      { value: '98.6%', label: 'intervals within 30 s' },
    ],
    state: 'met',
    stateNote: 'checked 1 min ago',
  },
} satisfies Meta<typeof QualityScore>

export default meta
type Story = StoryObj<typeof meta>

export const Met: Story = { parameters: { showcase: { viewports: [1280, 375] } } }

export const Missed: Story = {
  args: {
    figures: [
      { value: '46 s', label: 'median interval, 24 h', tone: 'warning' },
      { value: '91.2%', label: 'intervals within 30 s', tone: 'warning' },
    ],
    state: 'missed',
  },
  parameters: { showcase: { viewports: [1280, 375] } },
}

/** No rule applies: no badge, never a "not assessed" placeholder. */
export const NoRule: Story = { args: { state: undefined }, parameters: { showcase: { viewports: [1280, 375] } } }

export const ValidatorNotices: Story = {
  args: {
    variant: 'inline',
    state: undefined,
    figures: [
      { value: '0', label: 'Errors', tone: 'success' },
      { value: '1', label: 'Warnings', tone: 'warning' },
      { value: '2', label: 'Info', tone: 'muted' },
    ],
  },
}
