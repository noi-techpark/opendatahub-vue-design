<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import Button from '../../../components/actions/Button/Button.vue'
import CopyButton from '../../../components/actions/CopyButton/CopyButton.vue'
import { fillTemplate } from '../../../utils/fillTemplate'
import type { SchemaField, SchemaTableLabels } from './SchemaTable.vue'


const TOP_VALUES = 5

const props = defineProps<{
  field: SchemaField
  labels: SchemaTableLabels
  /** Link to this field, or undefined where the page cannot build one. */
  link?: string
  /** Space on the left that lines the panel up under the field's name. */
  indent: number
  format: (value: number) => string
  /** Chooses the singular or plural form of a count by the locale's plural rule. */
  plural: (count: number) => 'one' | 'other'
}>()

const showAll = ref(false)
const top = computed(() => props.field.topValues ?? [])
const shown = computed(() => (showAll.value ? top.value : top.value.slice(0, TOP_VALUES)))
const widest = computed(() => Math.max(1, ...top.value.map((entry) => entry.count)))
const kept = computed(() => {
  const total = props.field.topValuesTotal
  return total !== undefined && total > top.value.length
    ? fillTemplate(props.labels.topValuesKept, { shown: props.format(top.value.length), total: props.format(total) })
    : undefined
})

const distinct = computed(() => {
  const value = props.field.distinct
  if (value === undefined) return undefined
  if (typeof value === 'string') return fillTemplate(props.labels.distinctOther, { count: value })
  const template = props.plural(value) === 'one' ? props.labels.distinctOne : props.labels.distinctOther
  return fillTemplate(template, { count: props.format(value) })
})
</script>

<template>
  <div role="cell" aria-colspan="5" class="pb-3.5 pr-2 pt-1.5" :style="{ paddingLeft: `${indent}px` }">
    <div class="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-body-sm">
      <code class="rounded-inner bg-surface-muted px-1.5 py-px font-mono">{{ field.id }}</code>
      <CopyButton
        variant="link"
        :value="field.id"
        :label="labels.copyPath"
        :copied-label="labels.copied"
        :failed-label="labels.copyFailed"
      />
      <CopyButton
        v-if="link"
        variant="link"
        :value="link"
        :label="labels.copyLink"
        :copied-label="labels.copied"
        :failed-label="labels.copyFailed"
      />
    </div>
    <p
      v-if="field.subtype || distinct"
      class="mb-2.5 flex flex-wrap gap-x-4 gap-y-1 text-body-sm text-ink-muted"
    >
      <span v-if="field.subtype">{{ field.subtype }}</span>
      <span v-if="distinct">{{ distinct }}</span>
    </p>
    <template v-if="top.length">
      <p class="mb-1 text-body-sm font-bold">
        {{ labels.topValues }}
        <span
          v-if="kept"
          class="font-normal text-ink-muted"
        >· {{ kept }}</span>
      </p>
      <ul class="flex max-w-[30rem] flex-col gap-[3px] text-caption">
        <li
          v-for="entry in shown"
          :key="entry.value"
          class="flex items-baseline gap-3"
        >
          <span class="relative min-w-0 flex-1 px-1.5 py-px font-mono">
            <span
              class="absolute inset-y-0 left-0 bg-accent/15"
              aria-hidden="true"
              :style="{ width: `${(entry.count / widest) * 100}%` }"
            />
            <span class="relative">{{ entry.value }}</span>
          </span>
          <span class="w-16 flex-none text-right tabular-nums text-ink-muted">{{ format(entry.count) }}</span>
        </li>
      </ul>
      <Button
        v-if="top.length > TOP_VALUES"
        variant="link"
        class="mt-1.5 text-body-sm"
        :aria-expanded="showAll"
        @click="showAll = !showAll"
      >
        {{ showAll ? labels.showFewerValues : fillTemplate(labels.showAllValues, { count: format(top.length) }) }}
      </Button>
    </template>
  </div>
</template>
