// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from '../../actions/Button/Button.vue'
import Banner from './Banner.vue'

const meta = {
  title: 'Components/Feedback/Banner',
  component: Banner,
  args: {},
} satisfies Meta<typeof Banner>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {
  render: () => ({
    components: { Banner },
    template: '<Banner>This dataset is available on request. Request access: no sign-in is needed, the Open Data Hub team replies by email.</Banner>',
  }),
}

export const WithAction: Story = {
  parameters: { showcase: { viewports: [1280, 375] } },
  render: () => ({
    components: { Banner, Button },
    template: `
      <Banner>
        Deprecated since 31.03.2026. Under the 12-month policy it will be <b>archived</b> on 31.03.2027.
        <template #action><Button size="sm">Bookmark + notify me about Endpoint deprecation</Button></template>
      </Banner>`,
  }),
}
