// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NotFoundPage from './NotFoundPage.vue'

const meta = {
  title: 'Components/Layout/NotFoundPage',
  component: NotFoundPage,
  parameters: { layout: 'fullscreen', showcase: { height: 320 } },
  args: {
    title: 'Page not found',
    description: 'The page you are looking for does not exist or has moved.',
    homeLabel: 'Go to the start page',
  },
} satisfies Meta<typeof NotFoundPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
