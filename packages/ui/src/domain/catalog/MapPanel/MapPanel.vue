<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'
import { focusRing } from '../../../utils/classes'

export interface MapArea {
  /** Value stored in `selected` when the bubble is chosen. */
  id: string
  /** Place name drawn beside the bubble and used in its accessible name. */
  label: string
  /** Number shown in the bubble; the bubble's size scales with it relative to the largest area. */
  count: number
  /** Horizontal centre of the bubble, as a percentage of the map's width. */
  x: number
  /** Vertical centre of the bubble, as a percentage of the map's height. */
  y: number
}

const props = withDefaults(
  defineProps<{
    /** Bubbles to place on the map, each at its own x and y percentage. */
    areas: MapArea[]
    /** Accessible name of the map group, also drawn bottom right as the "no tiles" marker; pass a translation. */
    placeholderLabel?: string
    /** Note under the map, e.g. a source or legend; hidden when empty. */
    caption?: string
    /** Noun for what a bubble counts, read after the number in each bubble's accessible name ("Bolzano: 12 locations"); pass a translation. */
    areaLabel?: string
  }>(),
  { placeholderLabel: 'Map · wireframe', areaLabel: 'locations' },
)

/** Id of the selected area; clicking it again clears the selection. */
const selected = defineModel<string | undefined>('selected')

const largest = computed(() => Math.max(1, ...props.areas.map((area) => area.count)))

// Area grows with the count, so the diameter follows its square root.
function diameter(count: number) {
  return Math.round(22 + 32 * Math.sqrt(count / largest.value))
}

function toggle(id: string) {
  selected.value = selected.value === id ? undefined : id
}
</script>

<template>
  <div>
    <div
      class="relative aspect-[351/620] min-h-[360px] w-full md:aspect-video xl:aspect-[351/620] overflow-hidden rounded-control border border-line-strong/20 bg-surface-muted"
      role="group"
      :aria-label="placeholderLabel"
    >
      <button
        v-for="area in areas"
        :key="area.id"
        type="button"
        :aria-pressed="selected === area.id"
        :aria-label="`${area.label}: ${area.count} ${areaLabel}`"
        :class="[
          'group absolute inline-flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-1.5 border-ink text-body-sm font-bold transition-colors',
          selected === area.id ? 'bg-ink text-primary-on' : 'bg-surface hover:bg-surface-muted',
          'pointer-coarse:min-h-touch pointer-coarse:min-w-touch',
          focusRing,
        ]"
        :style="{
          left: `${area.x}%`,
          top: `${area.y}%`,
          width: `${diameter(area.count)}px`,
          height: `${diameter(area.count)}px`,
        }"
        @click="toggle(area.id)"
      >
        {{ area.count }}
        <span
          class="absolute left-full top-1/2 ml-1.5 -translate-y-1/2 whitespace-nowrap rounded-inner bg-surface px-1 text-caption font-normal text-ink"
          aria-hidden="true"
        >{{ area.label }}</span>
      </button>
      <p class="absolute bottom-3 right-3 text-eyebrow uppercase text-ink-muted">
        {{ placeholderLabel }}
      </p>
    </div>
    <p
      v-if="caption"
      class="mt-3 text-body-sm text-ink-muted"
    >
      {{ caption }}
    </p>
  </div>
</template>
