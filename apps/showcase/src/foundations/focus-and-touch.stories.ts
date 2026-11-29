// SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { Button, Select, TextInput } from 'opendatahub-vue-design'
import type { Meta, StoryObj } from '@storybook/vue3'

const meta = { title: 'Foundations/Focus and touch targets' } satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Tab to the button to see the ring on a real control, next to the same ring drawn statically. */
export const FocusRing: Story = {
  render: () => ({
    components: { Button },
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <Button variant="secondary">Tab to me</Button>
        <span class="inline-flex h-10 items-center rounded-control border border-line-strong px-3.5 text-ui font-bold outline outline-2 outline-offset-2 outline-focus">
          Ring, drawn
        </span>
      </div>`,
  }),
}

/** The dashed square marks the 44px hit area a finger gets on a touch screen; with a mouse it is not drawn. */
export const TouchTarget: Story = {
  render: () => ({
    template: `
      <div class="flex items-center gap-8">
        <span class="relative inline-flex h-[23px] items-center rounded-control bg-primary px-2 text-body-sm font-bold text-primary-on">
          xs button
          <span class="absolute left-1/2 top-1/2 h-11 min-w-11 w-full -translate-x-1/2 -translate-y-1/2 border border-dashed border-accent" aria-hidden="true"></span>
        </span>
        <p class="text-body-sm text-ink-muted">Visual height 23px, hit area 44px.</p>
      </div>`,
  }),
}

/** Text input, select and button share one height per size, so they line up in a row. */
export const ControlHeights: Story = {
  render: () => ({
    components: { Button, Select, TextInput },
    setup: () => ({ options: [{ value: 'a', label: 'Data consumer' }] }),
    template: `
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-3">
          <div class="w-48"><TextInput model-value="Medium, 40px" aria-label="Medium input" /></div>
          <Select model-value="a" label="Medium select" :options="options" />
          <Button variant="secondary">Medium</Button>
        </div>
        <div class="flex items-center gap-3">
          <div class="w-48"><TextInput model-value="Large, 46px" size="lg" aria-label="Large input" /></div>
          <Select model-value="a" label="Large select" size="lg" :options="options" />
          <Button size="lg" variant="secondary">Large</Button>
        </div>
      </div>`,
  }),
}
