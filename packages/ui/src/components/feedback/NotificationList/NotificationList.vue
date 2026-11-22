<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface NotificationItem {
  /** Stable key for the list rendering; must be unique within `items`. */
  id: string
  /** First line, the event headline; bold when `unread`. */
  title: string
  /** Second, muted line with context such as the changed field and how long ago. */
  detail: string
  /** Marks the item with an accent dot, bold title and a spoken `unreadLabel` prefix. */
  unread?: boolean
  /** Makes the whole item a link to this destination; without it the item is plain text. */
  href?: string
}

withDefaults(
  defineProps<{
    /** Notifications in display order; those with `unread` are bold with an accent dot, and those with `href` are links. */
    items: NotificationItem[]
    /** Total unread, which may exceed the loaded items; the badge in the header is hidden at 0. */
    unreadCount?: number
    /** Heading of the list; pass a translation. */
    title?: string
    /** Word after the count in the header, and spoken before each unread item for screen readers; pass a translation. */
    unreadLabel?: string
    /** Text of the footer link to the full list; pass a translation. */
    viewAllLabel?: string
    /** Destination of the footer link; the default `#` is a placeholder for apps to replace. */
    viewAllHref?: string
  }>(),
  {
    unreadCount: 0,
    title: 'Notifications',
    unreadLabel: 'unread',
    viewAllLabel: 'View all',
    viewAllHref: '#',
  },
)
</script>

<template>
  <div class="text-ink">
    <div class="flex items-baseline justify-between gap-3 px-3 py-3">
      <h2 class="text-ui font-bold">
        {{ title }}
      </h2>
      <span
        v-if="unreadCount > 0"
        class="text-body-sm text-ink-muted"
      >{{ unreadCount }} {{ unreadLabel }}</span>
    </div>
    <ul>
      <li
        v-for="item in items"
        :key="item.id"
        class="border-t border-line"
      >
        <component
          :is="item.href ? SmartLink : 'div'"
          :href="item.href"
          :class="['flex gap-3 px-3 py-[11px] hover:bg-surface-muted', focusRing]"
        >
          <span
            :class="['mt-[7px] size-2 shrink-0 rounded-full', item.unread ? 'bg-accent' : '']"
            aria-hidden="true"
          />
          <span class="min-w-0">
            <span :class="['block text-body', item.unread ? 'font-bold' : '']">
              <span
                v-if="item.unread"
                class="sr-only"
              >{{ unreadLabel }}: </span>{{ item.title }}
            </span>
            <span class="block text-body-sm text-ink-muted">{{ item.detail }}</span>
          </span>
        </component>
      </li>
    </ul>
    <div class="border-t border-line px-3 py-2.5">
      <SmartLink
        :href="viewAllHref"
        :class="['inline-flex min-h-6 items-center text-body font-bold underline underline-offset-2', focusRing]"
      >{{ viewAllLabel }}</SmartLink>
    </div>
  </div>
</template>
