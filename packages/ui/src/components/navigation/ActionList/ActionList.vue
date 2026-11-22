<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import type { Component } from 'vue'
import { focusRing } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface ActionListItem {
  /** Row headline; also the row's key, so keep titles unique. */
  title: string
  /** Muted line under the title. */
  description?: string
  /** Turns the row into a link instead of a button; `select` still fires on click. */
  href?: string
  /** Icon component drawn before the text, decorative. */
  icon?: Component
}

defineProps<{
  /** Rows in display order; each ends with an arrow to signal that it leads somewhere. */
  items: ActionListItem[]
}>()

defineEmits<{
  /** Fires when a row is clicked, for link rows too; payload is the clicked item. */
  select: [item: ActionListItem]
}>()

const rowClasses = [
  'flex w-full items-center gap-3.5 px-1 py-4 text-left text-ink hover:bg-surface-sunken pointer-coarse:min-h-touch',
  focusRing,
]
</script>

<template>
  <ul class="divide-y divide-line border-y border-line">
    <li
      v-for="item in items"
      :key="item.title"
    >
      <component
        :is="item.href ? SmartLink : 'button'"
        :href="item.href"
        :type="item.href ? undefined : 'button'"
        :class="rowClasses"
        @click="$emit('select', item)"
      >
        <component
          :is="item.icon"
          v-if="item.icon"
          class="size-5 shrink-0"
          aria-hidden="true"
        />
        <span class="min-w-0 flex-1">
          <span class="block text-body-lg font-bold">{{ item.title }}</span>
          <span
            v-if="item.description"
            class="block text-body text-ink-muted"
          >{{ item.description }}</span>
        </span>
        <ArrowRight
          class="size-4 shrink-0"
          aria-hidden="true"
        />
      </component>
    </li>
  </ul>
</template>
