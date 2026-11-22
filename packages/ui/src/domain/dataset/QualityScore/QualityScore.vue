<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'

export type QualityTone = 'default' | 'success' | 'warning' | 'danger' | 'muted'
export type QualityState = 'met' | 'missed'

export interface QualityFigure {
  /** Pre-formatted measurement shown large, e.g. `98.6%`. */
  value: string
  /** Caption of the value; also the key, so keep it unique among the figures. */
  label: string
  /** Colours the value; the text always carries the meaning too. Defaults to `default`. */
  tone?: QualityTone
}

const props = withDefaults(
  defineProps<{
    /** Figures in display order, each a value with its caption. */
    figures: QualityFigure[]
    /** `tiles` boxes every figure; `inline` sets bare numbers in a row, for validator notice counts. */
    variant?: 'tiles' | 'inline'
    /**
     * Outcome of the distribution's objective rule. Left undefined when no rule applies: nothing is
     * drawn then, never a "not assessed" placeholder.
     */
    state?: QualityState
    /** Text of the badge when `state` is `met`; pass a translation. */
    metLabel?: string
    /** Text of the badge when `state` is `missed`; pass a translation. */
    missedLabel?: string
    /** Screen-reader name of the status block, which has no visible heading; pass a translation. */
    stateLabel?: string
    /** Line under the state badge, such as "checked 1 min ago". */
    stateNote?: string
  }>(),
  { variant: 'tiles', metLabel: 'Meets the rule', missedLabel: 'Rule not met', stateLabel: 'Status' },
)

const toneClasses: Record<QualityTone, string> = {
  default: 'text-ink',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  muted: 'text-ink-muted',
}

const stateTone = computed(() => (props.state === 'met' ? 'success' : 'danger'))
</script>

<template>
  <dl
    :class="
      variant === 'tiles'
        ? 'grid gap-3 sm:grid-cols-3'
        : 'flex flex-wrap gap-x-8 gap-y-4'
    "
  >
    <div
      v-for="figure in figures"
      :key="figure.label"
      :class="[
        'flex flex-col-reverse justify-end',
        variant === 'tiles' ? 'rounded-control border border-line px-4 py-4' : '',
      ]"
    >
      <dt class="text-body text-ink-muted">
        {{ figure.label }}
      </dt>
      <dd :class="['text-title', toneClasses[figure.tone ?? 'default']]">
        {{ figure.value }}
      </dd>
    </div>
    <div
      v-if="state"
      class="rounded-control border border-line px-4 py-4"
    >
      <dt class="sr-only">
        {{ stateLabel }}
      </dt>
      <dd>
        <Tag :tone="stateTone">
          {{ state === 'met' ? metLabel : missedLabel }}
        </Tag>
        <span
          v-if="stateNote"
          class="mt-2.5 block text-body text-ink-muted"
        >{{ stateNote }}</span>
      </dd>
    </div>
  </dl>
</template>
