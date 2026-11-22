<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { focusRing, touchTarget } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface BreadcrumbItem {
  /** Visible crumb text; the last one names the current page. */
  label: string
  /** Link target of an ancestor crumb; ignored on the last item, which is never a link. */
  href?: string
}

withDefaults(
  defineProps<{
    /** Trail from the root to the current page, which must be last; earlier items without `href` render as plain text. */
    items: BreadcrumbItem[]
    /** Draws the circular back button before the trail. */
    backHref?: string
    /** Accessible name and tooltip of the back button; pass a translation. */
    backLabel?: string
    /** `md` bolds the current page; `sm` is the quieter trail above a page header. */
    size?: 'sm' | 'md'
    /** Accessible name of the navigation landmark; pass a translation. */
    label?: string
  }>(),
  { backLabel: 'Back', size: 'md', label: 'Breadcrumb' },
)
</script>

<template>
  <nav
    :aria-label="label"
    class="flex items-center gap-3"
  >
    <SmartLink
      v-if="backHref"
      :href="backHref"
      :aria-label="backLabel"
      :title="backLabel"
      :class="[
        'inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-ink text-ink transition-colors hover:bg-surface-muted',
        focusRing,
        touchTarget,
      ]"
    >
      <ArrowLeft
        class="size-3.5"
        aria-hidden="true"
      />
    </SmartLink>
    <ol :class="['flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-ink-muted', size === 'sm' ? 'text-caption' : 'text-body']">
      <li
        v-for="(item, index) in items"
        :key="`${index}-${item.label}`"
        class="flex min-w-0 items-center gap-1.5"
      >
        <SmartLink
          v-if="item.href && index < items.length - 1"
          :href="item.href"
          :class="['rounded-inner hover:text-ink hover:underline', focusRing]"
        >
          {{ item.label }}
        </SmartLink>
        <span
          v-else
          :aria-current="index === items.length - 1 ? 'page' : undefined"
          :class="size === 'md' ? 'font-bold text-ink' : 'text-ink'"
        >{{ item.label }}</span>
        <span
          v-if="index < items.length - 1"
          aria-hidden="true"
        >/</span>
      </li>
    </ol>
  </nav>
</template>
