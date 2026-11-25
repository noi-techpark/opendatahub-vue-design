<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing, touchTarget } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface SectionNavItem {
  /** Visible link text; also the item's key, so keep labels unique. */
  label: string
  /** Where the link goes: usually `#section-id` on the same page, but any path works. */
  href: string
  /** Marks the section being read with `aria-current="location"` and a heavier weight; set it on one item. */
  current?: boolean
}

defineProps<{
  /** The sections in page order. */
  items: SectionNavItem[]
  /** Accessible name of the navigation landmark; pass a translation. */
  label: string
}>()
</script>

<template>
  <nav :aria-label="label">
    <ul class="flex flex-col gap-0.5">
      <li
        v-for="item in items"
        :key="item.href"
      >
        <SmartLink
          :href="item.href"
          :aria-current="item.current ? 'location' : undefined"
          :class="[
            'block rounded-control px-3 py-1.5 text-body hover:bg-surface-muted',
            item.current ? 'bg-surface-muted font-bold text-ink' : 'font-semibold text-ink-muted hover:text-ink',
            focusRing,
            touchTarget,
          ]"
        >
          {{ item.label }}
        </SmartLink>
      </li>
    </ul>
  </nav>
</template>
