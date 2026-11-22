// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import Pagination from './Pagination.vue'

const meta = {
  title: 'Components/Navigation/Pagination',
  component: Pagination,
  args: { pageCount: 6 },
  render: (args) => ({
    components: { Pagination },
    setup: () => ({ args, page: ref(1) }),
    template: '<Pagination v-bind="args" v-model:page="page">Page {{ page }} of {{ args.pageCount }}</Pagination>',
  }),
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Short: Story = { args: { pageCount: 3 } }
