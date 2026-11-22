<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { focusRing } from '../../../utils/classes'

export interface TabNavItem {
  /** Visible tab text; read together with `count` as the link's name. */
  label: string
  /** Destination URL, also the item's key; each tab is a full page navigation. */
  href: string
  /** Marks the page being viewed with `aria-current` and an accent underline; set it on one item. */
  current?: boolean
  /** Muted figure after the label, such as the number of entries behind the tab. */
  count?: number | string
}

defineProps<{
  /** Tabs in order; the strip scrolls sideways when they do not fit and starts with the current one in view. */
  items: TabNavItem[]
  /** Accessible name of the navigation landmark. */
  label: string
}>()

const list = useTemplateRef<HTMLUListElement>('list')

// On a narrow screen the current tab may sit outside the scrolled strip.
onMounted(() => {
  const current = list.value?.querySelector('[aria-current="page"]')
  if (current instanceof HTMLElement && typeof current.scrollIntoView === 'function') {
    current.scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }
})
</script>

<template>
  <nav :aria-label="label">
    <ul
      ref="list"
      class="flex gap-x-8 overflow-x-auto border-b border-line"
    >
      <li
        v-for="item in items"
        :key="item.href"
        class="shrink-0"
      >
        <a
          :href="item.href"
          :aria-current="item.current ? 'page' : undefined"
          :class="[
            '-mb-px inline-flex min-h-touch items-center gap-1.5 whitespace-nowrap border-b-2 pb-3 pt-1 text-ui font-semibold',
            item.current
              ? 'border-accent text-ink'
              : 'border-transparent text-ink-muted hover:text-ink',
            focusRing,
          ]"
        >
          {{ item.label }}
          <span
            v-if="item.count !== undefined"
            class="font-normal text-ink-muted"
          >{{ item.count }}</span>
        </a>
      </li>
    </ul>
  </nav>
</template>
