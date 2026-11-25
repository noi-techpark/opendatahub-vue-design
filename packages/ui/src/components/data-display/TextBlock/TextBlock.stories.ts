// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TextBlock from './TextBlock.vue'

const meta = {
  title: 'Components/Data display/TextBlock',
  component: TextBlock,
  args: { text: 'The parking sensors report every five minutes. Figures for the last hour can still change.' },
} satisfies Meta<typeof TextBlock>

export default meta
type Story = StoryObj<typeof meta>

export const Body: Story = {}

export const Muted: Story = { args: { tone: 'muted' } }

export const LineBreaks: Story = {
  args: { text: 'Open on weekdays.\nClosed on public holidays.' },
}

export const MarkupIsShownAsText: Story = {
  args: { text: '<b>not bold</b> and <script>alert(1)</script> stay text' },
}
