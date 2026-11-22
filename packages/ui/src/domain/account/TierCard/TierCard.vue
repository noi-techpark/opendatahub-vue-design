<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check, X } from '@lucide/vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'

export interface TierRow {
  /** Capability name in the left column; also the row's key, so keep it unique within a card. */
  label: string
  /** `true` and `false` draw a check and a cross; a string is shown as is. */
  value: string | boolean
  /** Text after a check, e.g. "+ SLA". */
  suffix?: string
}

withDefaults(
  defineProps<{
    /** Name of the access level, drawn as the card heading. */
    name: string
    /** Pricing note after the name: "free", "for a fee". */
    price?: string
    /** Capabilities of the level as label/value pairs; keep the same labels across cards so they compare row by row. */
    rows: TierRow[]
    /** Marks the level the user has: heavier border, `aria-current`, and a badge. */
    current?: boolean
    /** Text of the badge shown when `current`; pass a translation. */
    currentLabel?: string
    /** Screen-reader text of a check mark, which is an icon and says nothing itself; pass a translation. */
    includedLabel?: string
    /** Screen-reader text of a cross mark; pass a translation. */
    notIncludedLabel?: string
  }>(),
  { currentLabel: 'Your level', includedLabel: 'Included', notIncludedLabel: 'Not included' },
)
</script>

<template>
  <section
    :aria-current="current ? 'true' : undefined"
    :class="[
      'flex h-full flex-col rounded-control p-5',
      current ? 'border-2 border-line-strong bg-surface p-[19px]' : 'border border-line bg-surface-sunken',
    ]"
  >
    <header class="flex min-h-[26px] items-start justify-between gap-3">
      <h3 class="text-title-sm">
        {{ name }}
        <span
          v-if="price"
          class="text-body font-normal text-ink-muted"
        >({{ price }})</span>
      </h3>
      <Tag
        v-if="current"
        tone="dark"
        class="shrink-0"
      >
        {{ currentLabel }}
      </Tag>
    </header>
    <dl class="mt-4 flex flex-col gap-[5px] text-body">
      <div
        v-for="row in rows"
        :key="row.label"
        class="flex items-baseline justify-between gap-4"
      >
        <dt class="text-ink-muted">
          {{ row.label }}
        </dt>
        <dd class="flex items-center gap-1 text-right">
          <template v-if="typeof row.value === 'boolean'">
            <Check
              v-if="row.value"
              class="size-4"
              :stroke-width="2.5"
              aria-hidden="true"
            />
            <X
              v-else
              class="size-4"
              aria-hidden="true"
            />
            <span class="sr-only">{{ row.value ? includedLabel : notIncludedLabel }}</span>
            <span v-if="row.suffix">{{ row.suffix }}</span>
          </template>
          <template v-else>
            {{ row.value }}
          </template>
        </dd>
      </div>
    </dl>
  </section>
</template>
