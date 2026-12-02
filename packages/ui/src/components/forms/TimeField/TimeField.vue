<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Time } from '@internationalized/date'
import type { TimeValue } from 'reka-ui'
import { TimeFieldInput, TimeFieldRoot } from 'reka-ui'
import { computed } from 'vue'
import { parseClock } from '../calendar/dates'

withDefaults(
  defineProps<{
    /** Accessible name of the field, such as "Start time"; draw a visible label beside it or use `FormField`. */
    label: string
    /** Accessible name of the hour part, read with its value. */
    hourLabel?: string
    /** Accessible name of the minute part, read with its value. */
    minuteLabel?: string
    /** Draws the error border and sets `aria-invalid` on both parts. */
    invalid?: boolean
    /** Removes the field from the tab order and dims it. */
    disabled?: boolean
  }>(),
  { hourLabel: 'Hour', minuteLabel: 'Minute' },
)

/** The time as `HH:mm` on a 24-hour clock, with no date and no time zone; empty until both parts are set. */
const model = defineModel<string>({ default: '' })

const time = computed<TimeValue | undefined>({
  get: () => {
    const clock = parseClock(model.value)
    return clock ? new Time(clock.hour, clock.minute) : undefined
  },
  set: (value) => {
    model.value = value ? `${String(value.hour).padStart(2, '0')}:${String(value.minute).padStart(2, '0')}` : ''
  },
})

const partLabel = (part: string, hour: string, minute: string) => (part === 'hour' ? hour : part === 'minute' ? minute : undefined)
</script>

<template>
  <TimeFieldRoot
    v-slot="{ segments }"
    v-model="time"
    :hour-cycle="24"
    granularity="minute"
    locale="en-GB"
    :disabled="disabled"
    :aria-label="label"
    :class="[
      'inline-flex h-10 items-center rounded-control border bg-surface px-2.5 text-body tabular-nums text-ink pointer-coarse:min-h-touch',
      'data-[disabled]:cursor-not-allowed data-[disabled]:bg-surface-muted data-[disabled]:text-ink-subtle',
      'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
      invalid ? 'border-danger' : 'border-line',
    ]"
  >
    <template
      v-for="segment in segments"
      :key="segment.part"
    >
      <TimeFieldInput
        v-if="segment.part === 'literal'"
        :part="segment.part"
        class="px-px text-ink-muted"
      >
        {{ segment.value }}
      </TimeFieldInput>
      <TimeFieldInput
        v-else
        :part="segment.part"
        :aria-label="partLabel(segment.part, hourLabel, minuteLabel)"
        :aria-invalid="invalid || undefined"
        class="rounded-inner px-0.5 outline-none focus:bg-ink focus:text-primary-on data-[placeholder]:text-ink-subtle"
      >
        {{ segment.value }}
      </TimeFieldInput>
    </template>
  </TimeFieldRoot>
</template>
