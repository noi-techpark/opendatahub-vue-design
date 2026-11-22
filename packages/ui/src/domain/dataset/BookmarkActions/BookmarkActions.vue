<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Bell, Bookmark, BookmarkCheck, ChevronDown } from '@lucide/vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import Button from '../../../components/actions/Button/Button.vue'

withDefaults(
  defineProps<{
    /** Number of notification types chosen; drawn next to the bell once the dataset is bookmarked. */
    notificationCount?: number
    /** Text of the button that bookmarks the dataset; pass a translation. */
    bookmarkLabel?: string
    /** Text of the toggled-on button, which removes the bookmark when clicked; pass a translation. */
    bookmarkedLabel?: string
    /** Text of the notifications trigger; pass a translation. */
    notificationsLabel?: string
    /** `secondary` keeps the button quiet when another action on the page leads. */
    bookmarkVariant?: 'primary' | 'secondary'
  }>(),
  { bookmarkVariant: 'primary', notificationCount: 0, bookmarkLabel: 'Bookmark', bookmarkedLabel: 'Bookmarked', notificationsLabel: 'Notifications' },
)

defineSlots<{
  /** The notification chooser; the control appears only after the dataset is bookmarked. */
  notifications?: () => unknown
}>()

/** Whether the dataset is bookmarked; the button toggles it. */
const bookmarked = defineModel<boolean>('bookmarked', { default: false })
/** Whether the notifications popover is open. */
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button
      v-if="!bookmarked"
      :variant="bookmarkVariant"
      @click="bookmarked = true"
    >
      <template #leading>
        <Bookmark
          class="size-4"
          aria-hidden="true"
        />
      </template>
      {{ bookmarkLabel }}
    </Button>
    <Button
      v-else
      class="!border-1.5 !border-ink"
      :aria-pressed="true"
      @click="bookmarked = false"
    >
      <template #leading>
        <BookmarkCheck
          class="size-4"
          aria-hidden="true"
        />
      </template>
      {{ bookmarkedLabel }}
    </Button>
    <PopoverRoot
      v-if="bookmarked && $slots.notifications"
      v-model:open="open"
    >
      <PopoverTrigger as-child>
        <Button variant="accent-outline">
          <template #leading>
            <Bell
              class="size-4"
              aria-hidden="true"
            />
          </template>
          {{ notificationsLabel }}
          <span
            v-if="notificationCount"
            class="rounded-inner bg-surface-muted px-1.5 text-body-sm"
          >{{ notificationCount }}</span>
          <template #trailing>
            <ChevronDown
              class="size-3.5"
              aria-hidden="true"
            />
          </template>
        </Button>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          align="end"
          :side-offset="8"
          class="z-50 w-[min(92vw,448px)] rounded-control border border-line-strong bg-surface p-5 shadow-lg"
        >
          <slot name="notifications" />
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>
