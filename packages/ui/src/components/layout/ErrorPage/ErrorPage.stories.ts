// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ErrorPage from './ErrorPage.vue'

const meta = {
  title: 'Components/Layout/ErrorPage',
  component: ErrorPage,
  parameters: { layout: 'fullscreen', showcase: { height: 320 } },
  args: {
    title: 'Something went wrong',
    description: 'Try again, or go back to the start page.',
    retryLabel: 'Try again',
    homeLabel: 'Go to the start page',
  },
} satisfies Meta<typeof ErrorPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
