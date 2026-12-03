// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Wordmark from './Wordmark.vue'

const meta = {
  title: 'Components/Data display/Wordmark',
  component: Wordmark,
} satisfies Meta<typeof Wordmark>

export default meta
type Story = StoryObj<typeof meta>

export const OneWord: Story = { args: { lines: ['Console'] } }

export const Stacked: Story = { args: { lines: ['Data', 'Browser'] } }
