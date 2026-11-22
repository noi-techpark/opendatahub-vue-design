// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Select from '../../../components/forms/Select/Select.vue'
import { ref } from 'vue'
import NotificationChooser from './NotificationChooser.vue'

const meta = {
  title: 'Domain/Dataset/NotificationChooser',
  component: NotificationChooser,
  args: {
    choices: [
      { id: 'schema', label: 'Schema change', description: 'Fields added, removed or retyped' },
      { id: 'deprecation', label: 'Endpoint deprecation', description: 'Announced by the Open Data Hub team, with the archiving date' },
      { id: 'outage', label: 'Data outage', description: 'No new data for more than' },
      { id: 'licence', label: 'Licence change', description: 'Licence field modified' },
      { id: 'version', label: 'New version', description: 'New files or a new feed version' },
    ],
    deliveries: [
      { id: 'in-app', label: 'In-app' },
      { id: 'email', label: 'Email' },
    ],
  },
} satisfies Meta<typeof NotificationChooser>

export default meta
type Story = StoryObj<typeof meta>

const render: Story['render'] = (args) => ({
  components: { NotificationChooser, Select },
  setup: () => ({ args, selected: ref(['schema', 'deprecation', 'outage']), delivery: ref(['in-app']), minutes: ref('30') }),
  template: `
    <div class="max-w-[448px] rounded-control border border-line-strong p-5">
      <NotificationChooser v-bind="args" v-model:selected="selected" v-model:delivery="delivery">
        <template #detail-outage>
          <Select v-model="minutes" label="Duration" :options="[{ value: '30', label: '30 min' }, { value: '60', label: '1 h' }]" />
        </template>
      </NotificationChooser>
    </div>`,
})

export const Default: Story = { render }

/** On a dataset that no longer receives data, types that cannot fire are disabled with the reason. */
export const ArchivedDataset: Story = {
  render,
  args: {
    intro: 'Some types are off because no new data arrives on this dataset.',
    choices: [
      { id: 'schema', label: 'Schema change', description: 'Fields added, removed or retyped' },
      { id: 'outage', label: 'Data outage', description: '', disabled: true, disabledReason: 'Not available on an archived dataset' },
    ],
  },
}
