// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { onBeforeUnmount, onMounted } from 'vue'
import CopyButton from './CopyButton.vue'

const meta = {
  title: 'Components/Actions/CopyButton',
  component: CopyButton,
  args: { value: 'odh_fg_8sKq2LmTzW4rNcY0pQx' },
} satisfies Meta<typeof CopyButton>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = { args: { variant: 'secondary' } }

/** The clipboard API is missing here, as in an insecure context: a click shows `failedLabel` and emits `copy-failed`, never "Copied". */
export const ClipboardUnavailable: Story = {
  render: (args) => ({
    components: { CopyButton },
    setup() {
      // An own property shadows the prototype getter; deleting it restores the real clipboard.
      onMounted(() => Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }))
      onBeforeUnmount(() => delete (navigator as { clipboard?: unknown }).clipboard)
      return { args }
    },
    template: '<CopyButton v-bind="args" />',
  }),
}

/** The icon alone, named and given a tooltip by `label`: for beside an address or in a tab bar. */
export const IconOnly: Story = {
  args: { label: 'Copy URL', iconOnly: true, value: 'https://api.example/v2/parking' },
}
