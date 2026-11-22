// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import FieldInspector from './FieldInspector.vue'

const meta = {
  title: 'Domain/Dataset/FieldInspector',
  component: FieldInspector,
  args: {
    fields: [
      { id: 'sorigin', type: 'string', distinct: '2', nulls: '0', total: '184', values: [{ value: 'skidata', count: '118', percent: 64.1 }, { value: 'famas', count: '66', percent: 35.9 }] },
      {
        id: 'mvalue',
        type: 'number',
        distinct: '541',
        nulls: '0',
        total: '1.2M',
        histogram: [3, 5, 8, 14, 22, 34, 44, 50, 56, 60, 52, 42, 34, 26, 18, 12, 8, 4],
        histogramCaption: 'Distribution of numeric values',
        histogramRange: ['0', '540'],
        values: [{ value: '0', count: '48,210', percent: 4 }, { value: '1', count: '21,430', percent: 1.8 }],
      },
    ],
    defaultOpen: ['mvalue'],
  },
} satisfies Meta<typeof FieldInspector>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => ({ components: { FieldInspector }, setup: () => ({ args, selected: ref(['sorigin', 'mvalue']) }), template: '<FieldInspector v-bind="args" v-model:selected="selected" />' }),
}
