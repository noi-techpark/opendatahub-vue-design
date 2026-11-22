<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check } from '@lucide/vue'

withDefaults(
  defineProps<{
    /** Result heading, e.g. what was just completed. */
    title: string
    /** `card`: bordered result with the icon beside the title. `plain`: icon stacked above, no frame. */
    variant?: 'card' | 'plain'
    /** Small uppercase label above the panel, such as the step or flow name. */
    eyebrow?: string
  }>(),
  { variant: 'card' },
)

defineSlots<{
  /** Replaces the green check; in the `plain` variant the icon area is omitted unless this is provided. */
  icon?: () => unknown
  /** Explanatory text under the title, such as next steps. */
  default?: () => unknown
  /** Row of buttons or links for what to do next; omitted when empty. */
  actions?: () => unknown
}>()
</script>

<template>
  <section
    :class="[
      variant === 'card' ? 'rounded-control border border-line bg-surface p-6 sm:p-8' : '',
    ]"
  >
    <p
      v-if="eyebrow"
      class="mb-5 text-eyebrow-lg uppercase text-ink-muted"
    >
      {{ eyebrow }}
    </p>
    <div :class="variant === 'card' ? 'flex items-center gap-3' : 'flex flex-col items-start gap-4'">
      <span
        v-if="$slots.icon || variant === 'card'"
        :class="[
          'flex shrink-0 items-center justify-center',
          variant === 'card' ? 'size-10 rounded-full bg-success-soft text-success' : 'text-ink [&>svg]:size-8',
        ]"
        aria-hidden="true"
      >
        <slot name="icon">
          <Check
            class="size-5"
            :stroke-width="2.5"
          />
        </slot>
      </span>
      <h2 :class="variant === 'card' ? 'text-title-lg' : 'mt-1 text-kpi'">
        {{ title }}
      </h2>
    </div>
    <div :class="['text-ui', variant === 'card' ? 'mt-5' : 'mt-3 leading-normal text-ink-muted']">
      <slot />
    </div>
    <div
      v-if="$slots.actions"
      class="mt-5 flex flex-wrap items-center gap-3"
    >
      <slot name="actions" />
    </div>
  </section>
</template>
