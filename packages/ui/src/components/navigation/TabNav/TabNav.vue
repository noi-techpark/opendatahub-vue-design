<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { insetFocusRing, scrollStrip, scrollStripFade, tabRule } from '../../../utils/classes'
import { useScrollOverflow } from '../../../utils/useScrollOverflow'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface TabNavItem {
  /** Visible tab text; read together with `count` as the link's name. */
  label: string
  /** Destination, also the item's key; an internal path goes through the app's link component (`provideLinkComponent`), anything else is a plain anchor. */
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
const { overflow } = useScrollOverflow(list)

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
      :data-overflow="overflow"
      :class="['flex gap-x-8', tabRule, scrollStrip, scrollStripFade]"
    >
      <li
        v-for="item in items"
        :key="item.href"
        class="shrink-0"
      >
        <SmartLink
          :href="item.href"
          :aria-current="item.current ? 'page' : undefined"
          :class="[
            'inline-flex min-h-touch items-center gap-1.5 whitespace-nowrap border-b-2 py-2 text-ui font-semibold',
            item.current
              ? 'border-accent text-ink'
              : 'border-transparent text-ink-muted hover:text-ink',
            insetFocusRing,
          ]"
        >
          {{ item.label }}
          <span
            v-if="item.count !== undefined"
            class="font-normal text-ink-muted"
          >{{ item.count }}</span>
        </SmartLink>
      </li>
    </ul>
  </nav>
</template>
