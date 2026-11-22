// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Panel from './Panel.vue'

const meta = {
  title: 'Components/Data display/Panel',
  component: Panel,
  args: { title: 'Summary' },
} satisfies Meta<typeof Panel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: (args) => ({ components: { Panel }, setup: () => ({ args }), template: '<Panel v-bind="args" class=\'max-w-[340px]\'><p class=\'text-body\'>Panel content.</p></Panel>' }) }

export const Untitled: Story = { args: { title: undefined } , render: (args) => ({ components: { Panel }, setup: () => ({ args }), template: '<Panel v-bind="args" class=\'max-w-[340px]\'><p class=\'text-body\'>Panel content.</p></Panel>' }) }
