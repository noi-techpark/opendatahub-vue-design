<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'
import { focusRing } from '../../../utils/classes'
import Checkbox from '../../forms/Checkbox/Checkbox.vue'

export interface MapLayer {
  /** Stable identifier; the value of `selected`. */
  id: string
  /** Name of the layer, the checkbox's label. */
  label: string
  /** Secondary line under the name, such as the kind of data. */
  description?: string
  /** Name of the colour token the layer is drawn with, such as `map-kind-1`; the swatch shows it so the rail is the map's key. */
  color: string
  /** One or two characters in the swatch, the same as the map draws in the layer's pins: a second cue where colours repeat. */
  initial?: string
}

const props = defineProps<{
  /** Layers in display order. */
  layers: MapLayer[]
  /** Heading of the rail, which names the group of checkboxes. */
  title: string
  /** Text of the button that turns every layer on; the buttons are left out when this and `clearLabel` are not set. */
  allLabel?: string
  /** Text of the button that turns every layer off. */
  clearLabel?: string
}>()

/** Ids of the layers that are on; two-way bound with `v-model`. */
const selected = defineModel<string[]>('selected', { required: true })

defineSlots<{
  /** The map the rail controls; it takes the space beside the rail, below it on a narrow screen. */
  default?: () => unknown
}>()

const allOn = computed(() => props.layers.every((layer) => selected.value.includes(layer.id)))
const noneOn = computed(() => selected.value.length === 0)

function toggle(id: string, on: boolean) {
  selected.value = on ? props.layers.filter((layer) => layer.id === id || selected.value.includes(layer.id)).map((layer) => layer.id) : selected.value.filter((entry) => entry !== id)
}

// aria-disabled, not disabled: pressing the button that turns the last layer on or off must not drop the focus.
const buttonClass = ['text-body-sm underline underline-offset-2 hover:text-ink-muted aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:no-underline aria-disabled:hover:text-ink', focusRing]

function setAll(on: boolean) {
  if (on ? allOn.value : noneOn.value) return
  selected.value = on ? props.layers.map((layer) => layer.id) : []
}
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
    <fieldset class="min-w-0 self-start rounded-control border border-line bg-surface p-4">
      <legend class="px-1 text-body-lg font-bold">
        {{ title }}
      </legend>
      <ul class="flex max-h-60 flex-col gap-1.5 overflow-y-auto lg:max-h-none">
        <li
          v-for="layer in layers"
          :key="layer.id"
        >
          <Checkbox
            :model-value="selected.includes(layer.id)"
            :label="layer.label"
            :description="layer.description"
            :emphasize-checked="false"
            @update:model-value="toggle(layer.id, $event)"
          >
            <template #icon>
              <span
                class="flex size-4 items-center justify-center rounded-full border border-ink text-[9px] font-bold leading-none text-map-letter"
                :style="{ background: `rgb(var(--color-${layer.color}))` }"
              >{{ layer.initial }}</span>
            </template>
          </Checkbox>
        </li>
      </ul>
      <div
        v-if="allLabel || clearLabel"
        class="mt-3 flex gap-4 border-t border-line pt-3"
      >
        <button
          v-if="allLabel"
          type="button"
          :aria-disabled="allOn"
          :class="buttonClass"
          @click="setAll(true)"
        >
          {{ allLabel }}
        </button>
        <button
          v-if="clearLabel"
          type="button"
          :aria-disabled="noneOn"
          :class="buttonClass"
          @click="setAll(false)"
        >
          {{ clearLabel }}
        </button>
      </div>
    </fieldset>
    <div class="min-w-0">
      <slot />
    </div>
  </div>
</template>
