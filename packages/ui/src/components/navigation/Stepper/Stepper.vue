<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export interface StepperStep {
  /** Step name; also the step's key, so keep labels unique. */
  label: string
  /** Shown under the label; steps not reached yet show the placeholder. */
  date?: string
}

withDefaults(
  defineProps<{
    /** Steps in order; laid out vertically on small screens and horizontally from `md` up. */
    steps: StepperStep[]
    /** Index of the step in progress; earlier steps are done, later ones pending. */
    current: number
    /** Accessible name of the list; give it when the page has several processes or the purpose is not obvious from context. */
    label?: string
    /** Text under steps not reached yet, standing in for their date. */
    placeholder?: string
  }>(),
  { placeholder: '—' },
)
</script>

<template>
  <ol
    :aria-label="label"
    class="flex flex-col md:flex-row"
  >
    <li
      v-for="(step, index) in steps"
      :key="step.label"
      :aria-current="index === current ? 'step' : undefined"
      class="relative pb-6 pl-8 last:pb-0 md:flex-1 md:pb-0 md:pl-0 md:pt-8"
    >
      <span
        aria-hidden="true"
        :class="[
          'absolute left-0 top-0.5 size-4 rounded-full border-2 md:top-0',
          index <= current ? 'border-ink bg-ink' : 'border-line-strong/30 bg-surface',
          index === current ? 'ring-2 ring-ink/20' : '',
        ]"
      />
      <span
        v-if="index < steps.length - 1"
        aria-hidden="true"
        :class="[
          'absolute left-[7px] top-5 bottom-0 w-0.5 md:bottom-auto md:left-4 md:right-0 md:top-[7px] md:h-0.5 md:w-auto',
          index < current ? 'bg-ink' : 'bg-line',
        ]"
      />
      <span :class="['block text-body font-bold', index > current ? 'text-ink-muted' : '']">{{ step.label }}</span>
      <span class="mt-1 block text-body-sm text-ink-muted">{{ index <= current ? step.date : placeholder }}</span>
    </li>
  </ol>
</template>
