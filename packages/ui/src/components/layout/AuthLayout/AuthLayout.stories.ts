// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AuthLayout from './AuthLayout.vue'
import Button from '../../actions/Button/Button.vue'
import TextInput from '../../forms/TextInput/TextInput.vue'
import FormField from '../../forms/FormField/FormField.vue'

const meta = {
  title: 'Components/Layout/AuthLayout',
  component: AuthLayout,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', showcase: { height: 640, viewports: [1280, 375] } },
  args: { title: 'Reset your password' },
  render: (args) => ({
    components: { AuthLayout, Button, TextInput, FormField },
    setup: () => ({ args }),
    template: `
      <AuthLayout v-bind="args">
        <FormField label="Email" v-slot="field"><TextInput v-bind="field" type="email" /></FormField>
        <Button variant="primary" size="lg" block>Send the link</Button>
        <template #footer>Back to <a href="#" class="font-bold underline">sign in</a></template>
      </AuthLayout>`,
  }),
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}
