<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui'
import { computed } from 'vue'
import { focusRing } from '../../../utils/classes'

export interface SegmentedOption {
  /** Identifier written to the model when the segment is picked. */
  value: string
  /** Visible text of the segment. */
  label: string
  /** Makes this one segment unselectable while the others stay usable. */
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    /** Segments in display order; the model holds the `value` of the selected one. */
    options: SegmentedOption[]
    /** `square` and `pill` draw an outlined track around the segments; `plain` drops the track and spaces them apart. */
    shape?: 'square' | 'pill' | 'plain'
    /** Track height and text size; ignored by the `plain` shape, which has fixed segment height. */
    size?: 'sm' | 'md' | 'lg'
    /** Stretches the control to its container and shares the width equally among segments. */
    block?: boolean
    /** Lets a click on the selected item clear the value (the "any" state of Yes/No pills). */
    allowDeselect?: boolean
  }>(),
  { shape: 'square', size: 'md' },
)

/** `value` of the selected segment, or undefined when none is selected. */
const model = defineModel<string | undefined>()

// Reka reports a click on the active item as undefined; without allowDeselect the value stays.
function onUpdate(value: unknown) {
  const next = typeof value === 'string' ? value : undefined
  if (next === undefined && !props.allowDeselect) return
  model.value = next
}

const rootClasses = computed(() => {
  if (props.shape === 'plain') return ['inline-flex items-center gap-1', props.block ? 'flex w-full' : '']
  return [
    'inline-flex items-stretch border border-ink bg-surface text-ink pointer-coarse:min-h-touch',
    props.shape === 'pill'
      ? props.size === 'lg' ? 'h-9 rounded-full p-0.5' : props.size === 'md' ? 'h-[30.5px] rounded-full' : 'h-[26px] rounded-full'
      : [props.size === 'md' ? 'h-[34.5px]' : 'h-[30.5px]', 'rounded-control p-0.5'],
    props.block ? 'flex w-full' : '',
  ]
})

const itemClasses = computed(() => [
  'inline-flex items-center justify-center whitespace-nowrap transition-colors hover:bg-surface-muted data-[state=on]:bg-ink data-[state=on]:text-primary-on',
  focusRing,
  props.shape === 'plain'
    ? 'h-8 rounded-control px-3 text-body pointer-coarse:min-h-touch'
    : [
        'data-[state=on]:font-bold',
        props.size === 'lg' ? 'text-body' : 'text-body-sm',
        props.shape === 'pill' ? (props.size === 'lg' ? 'rounded-full px-4' : 'rounded-full px-3') : 'rounded-inner px-2',
      ],
  props.block ? 'flex-1' : '',
])
</script>

<template>
  <ToggleGroupRoot
    type="single"
    :model-value="model"
    :class="rootClasses"
    @update:model-value="onUpdate"
  >
    <ToggleGroupItem
      v-for="option in options"
      :key="option.value"
      :value="option.value"
      :disabled="option.disabled"
      :class="itemClasses"
    >
      {{ option.label }}
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
