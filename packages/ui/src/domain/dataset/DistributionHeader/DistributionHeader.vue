<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ArrowLeft, ChevronDown } from '@lucide/vue'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import { focusRing } from '../../../utils/classes'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'
import TabNav from '../../../components/navigation/TabNav/TabNav.vue'
import type { TabNavItem } from '../../../components/navigation/TabNav/TabNav.vue'

export interface SiblingDistribution {
  /** Distribution name, the link text of the switcher item. */
  label: string
  /** Destination of the distribution page. */
  href: string
  /** Short qualifier drawn after the name, such as `Time series`. */
  aside?: string
  /** Marks the distribution being viewed: `aria-current="page"` and bold text; set it on one item. */
  current?: boolean
}

withDefaults(
  defineProps<{
    /** Distribution name, rendered as the page's `h1`. */
    title: string
    /** Short summary under the title. */
    description?: string
    /** Name of the parent dataset, shown as the back link. */
    datasetTitle: string
    /** Target of the back link to the parent dataset. */
    datasetHref: string
    /** Other distributions of the dataset; the switcher is hidden when empty. */
    siblings?: SiblingDistribution[]
    /** Text of the switcher trigger, e.g. `3 distributions in this dataset`; the trigger has no other name, so pass it whenever `siblings` is set. */
    siblingsLabel?: string
    /** Section navigation drawn under the header; hidden when empty. */
    tabs?: TabNavItem[]
    /** Accessible name of the tab navigation; pass a translation. */
    tabsLabel?: string
    /** Caption under the actions, such as a note that they act on the distribution and not the dataset; none is drawn when it is not set. */
    actionsNote?: string
  }>(),
  {
    siblings: () => [],
    tabsLabel: 'Distribution sections',
  },
)

defineSlots<{
  /** Trail above the header, e.g. a Breadcrumb; omitted when empty. */
  breadcrumb?: () => unknown
  /** Tags on the row above the title, after the link back to the dataset: access, lifecycle, real-time. */
  badges?: () => unknown
  /** Buttons at the end of the header, such as download or bookmark; the actions note is drawn below them. */
  actions?: () => unknown
  /** Text under the description, after the switcher: version, providers. */
  meta?: () => unknown
}>()
</script>

<template>
  <header>
    <div
      v-if="$slots.breadcrumb"
      class="mb-4 text-caption text-ink-muted"
    >
      <slot name="breadcrumb" />
    </div>
    <div class="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      <SmartLink
        :href="datasetHref"
        :class="['inline-flex items-center gap-2 text-body font-bold underline-offset-2 hover:underline', focusRing]"
      >
        <ArrowLeft
          class="size-3.5"
          aria-hidden="true"
        />
        {{ datasetTitle }}
      </SmartLink>
      <slot name="badges" />
    </div>
    <div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
      <div class="min-w-0 flex-1">
        <h1 class="text-title sm:text-display">
          {{ title }}
        </h1>
        <p
          v-if="description"
          class="mt-3 max-w-measure text-body-lg text-ink-muted"
        >
          {{ description }}
        </p>
        <div
          v-if="siblings.length || $slots.meta"
          class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-body"
        >
          <DropdownMenuRoot v-if="siblings.length">
            <DropdownMenuTrigger
              :class="[
                'inline-flex h-[30px] items-center gap-2 rounded-control border border-line px-2.5 hover:bg-surface-muted pointer-coarse:min-h-touch',
                focusRing,
              ]"
            >
              {{ siblingsLabel }}
              <ChevronDown
                class="size-3.5"
                aria-hidden="true"
              />
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent
                align="start"
                :side-offset="6"
                class="z-50 min-w-[260px] rounded-control border border-line bg-surface p-1 shadow-lg"
              >
                <DropdownMenuItem
                  v-for="sibling in siblings"
                  :key="sibling.href"
                  as-child
                >
                  <SmartLink
                    :href="sibling.href"
                    :aria-current="sibling.current ? 'page' : undefined"
                    :class="[
                      'flex min-h-touch items-center justify-between gap-6 rounded-inner px-3 py-2 text-body outline-none data-[highlighted]:bg-surface-muted',
                      sibling.current ? 'font-bold' : '',
                    ]"
                  >
                    {{ sibling.label }}
                    <span
                      v-if="sibling.aside"
                      class="text-body-sm font-normal text-ink-muted"
                    >{{ sibling.aside }}</span>
                  </SmartLink>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenuRoot>
          <span
            v-if="$slots.meta"
            class="text-ink-muted"
          ><slot name="meta" /></span>
        </div>
      </div>
      <div
        v-if="$slots.actions"
        class="shrink-0 lg:text-right"
      >
        <div class="flex flex-wrap items-start gap-3 lg:justify-end">
          <slot name="actions" />
        </div>
        <p
          v-if="actionsNote"
          class="mt-2 text-caption text-ink-muted"
        >
          {{ actionsNote }}
        </p>
      </div>
    </div>
    <TabNav
      v-if="tabs?.length"
      class="mt-6"
      :items="tabs"
      :label="tabsLabel"
    />
  </header>
</template>
