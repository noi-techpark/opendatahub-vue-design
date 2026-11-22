// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../../components/actions/Button/Button.vue'
import { ref } from 'vue'
import ApiPlayground from './ApiPlayground.vue'

const meta = {
  title: 'Domain/Dataset/ApiPlayground',
  component: ApiPlayground,
  args: {
    description: 'No token needed for open datasets · Unregistered quota: 10 – 20 RPS, 5 – 100 days of history',
    endpoints: [{ value: '/v2/flat/ParkingStation/free/latest', label: 'GET  /v2/flat/ParkingStation/free/latest' }],
    parameters: ['limit', 'where', 'select', 'language'],
    embedCode: '<iframe src="https://platform.opendatahub.com/embed/parking" title="Stations and occupancy"></iframe>',
    status: '200 OK · 142 ms',
    outputs: [
      { value: 'response', label: 'Response', code: '{\n  "offset": 0,\n  "limit": 10,\n  "data": []\n}' },
      { value: 'curl', label: 'cURL', code: 'curl -X GET "https://mobility.api.opendatahub.com/v2/flat/ParkingStation/free/latest"' },
    ],
  },
} satisfies Meta<typeof ApiPlayground>

export default meta
type Story = StoryObj<typeof meta>

const render: Story['render'] = (args) => ({
  components: { ApiPlayground, Button },
  setup: () => ({
    args,
    values: ref({ limit: '10', where: 'sorigin.eq.skidata', select: 'scode,sname,mvalue', language: 'en' }),
    endpoint: ref('/v2/flat/ParkingStation/free/latest'),
    mode: ref(args.mode ?? 'api'),
  }),
  template: `
    <ApiPlayground v-bind="args" v-model:values="values" v-model:endpoint="endpoint" v-model:mode="mode">
      <template #hint>Register to raise limits to 50 RPS</template>
      <template #locked><Button variant="primary">Request access</Button></template>
    </ApiPlayground>`,
})

export const Api: Story = { render, parameters: { showcase: { viewports: [1280, 375] } } }

export const Embed: Story = { render, args: { mode: 'embed' } }

/** Upon Request datasets: the request panel is disabled and offers Request access. */
export const OnRequest: Story = { render, args: { disabled: true, description: 'Traffic counters' } }
