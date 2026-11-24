// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import FormField from '../FormField/FormField.vue'
import Radio from './Radio.vue'

const meta = {
  title: 'Components/Forms/Radio',
  component: Radio,
  args: { name: 'playground', value: 'after', label: 'Another step waits for this one' },
  render: (args) => ({
    components: { Radio },
    setup: () => ({ args, picked: ref('after') }),
    template: '<Radio v-bind="args" v-model="picked" />',
  }),
} satisfies Meta<typeof Radio>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Group: Story = {
  render: () => ({
    components: { Radio, FormField },
    setup: () => ({ picked: ref('daily') }),
    template: `
      <div class="w-80">
        <FormField label="Refresh" group>
          <div class="flex flex-col gap-1">
            <Radio v-model="picked" name="refresh" value="hourly" label="Every hour" />
            <Radio v-model="picked" name="refresh" value="daily" label="Every day" description="At 03:00 UTC." />
            <Radio v-model="picked" name="refresh" value="manual" label="Manually" />
            <Radio v-model="picked" name="refresh" value="never" label="Never" disabled />
          </div>
        </FormField>
      </div>`,
  }),
}
