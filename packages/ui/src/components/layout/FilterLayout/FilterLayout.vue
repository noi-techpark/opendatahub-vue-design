<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { SlidersHorizontal } from '@lucide/vue'
import { ref } from 'vue'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import Button from '../../actions/Button/Button.vue'
import Drawer from '../../overlays/Drawer/Drawer.vue'

withDefaults(
  defineProps<{
    /** Number of active filters, appended in brackets to the mobile filters button; 0 hides it. */
    filterCount?: number
    /** Sidebar's accessible name, the mobile button text and the drawer title; pass a translation. */
    filtersLabel?: string
    /** Text of the button that closes the mobile drawer; pass a translation. */
    applyLabel?: string
    /** Accessible name of the drawer's close icon; pass a translation. */
    closeLabel?: string
    /** A 220px sidebar instead of 300px, for pages that carry a few filters next to wide content. */
    compact?: boolean
    /** Drops the sidebar on desktop to give the content the full width, e.g. while a preview is docked. */
    filtersHidden?: boolean
    /**
     * Fills the height of a flex column, such as AppShell's `fill` content: the sidebar scrolls on its
     * own and the content column is a flex column for a table or a list that scrolls in turn.
     */
    fill?: boolean
  }>(),
  { filterCount: 0, filtersLabel: 'Filters', applyLabel: 'Show results', closeLabel: 'Close' },
)

defineSlots<{
  /** Filter controls; shown in a sidebar on desktop and in a left drawer below 1024px, never both at once. */
  filters?: () => unknown
  /** Main content next to the filters, such as a results list; give it the page gutters (`containerPadding`) since the column itself has none. */
  default?: () => unknown
}>()

// Matches Tailwind's `lg`. Filters mount in one place only, so their form controls and ids
// are never duplicated between the sidebar and the drawer.
const isDesktop = useMediaQuery('(min-width: 1024px)')
const drawerOpen = ref(false)
</script>

<template>
  <div :class="['flex w-full', fill && 'min-h-0 flex-1']">
    <!-- relative makes the scrolling sidebar the containing block of absolutely placed filter
    content, as a visually hidden checkbox, which would otherwise lengthen the frame around it. -->
    <aside
      v-if="isDesktop && !filtersHidden"
      :aria-label="filtersLabel"
      :class="[
        'shrink-0 border-r border-line p-6',
        compact ? 'w-[220px]' : 'w-[300px]',
        fill && 'relative overflow-y-auto',
      ]"
    >
      <div class="flex flex-col gap-6">
        <slot name="filters" />
      </div>
    </aside>

    <div :class="['min-w-0 flex-1', fill && 'flex min-h-0 flex-col']">
      <div
        v-if="!isDesktop"
        class="shrink-0 px-4 pt-4 sm:px-6"
      >
        <Button
          class="pointer-coarse:min-h-touch"
          aria-haspopup="dialog"
          :aria-expanded="drawerOpen"
          @click="drawerOpen = true"
        >
          <template #leading>
            <SlidersHorizontal
              class="size-4"
              aria-hidden="true"
            />
          </template>
          {{ filterCount > 0 ? `${filtersLabel} (${filterCount})` : filtersLabel }}
        </Button>
      </div>
      <slot />
    </div>

    <Drawer
      v-if="!isDesktop"
      v-model:open="drawerOpen"
      :title="filtersLabel"
      :close-label="closeLabel"
      side="left"
    >
      <div class="flex flex-col gap-6 p-4">
        <slot name="filters" />
      </div>
      <template #footer>
        <Button
          variant="primary"
          size="lg"
          block
          @click="drawerOpen = false"
        >
          {{ applyLabel }}
        </Button>
      </template>
    </Drawer>
  </div>
</template>
