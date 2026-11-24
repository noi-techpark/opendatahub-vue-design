<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { MoreHorizontal, MoreVertical } from '@lucide/vue'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
import { focusRing, touchTarget } from '../../../utils/classes'
import SmartLink from '../SmartLink/SmartLink.vue'

export interface ActionMenuItem {
  /** Identifier passed to `select` when the item is picked; also the list key, so it must be unique. */
  value: string
  /** Visible item text; a user-facing string, pass a translation. */
  label: string
  /** `danger` sets the item in bold red to flag a destructive action. */
  tone?: 'danger'
  /** Dims the item and skips it in keyboard navigation. */
  disabled?: boolean
  /** Draws a separator above the item. */
  separated?: boolean
  /** Renders the item as a link to this URL, so it can be opened in a new tab; `select` still fires. Ignored while `disabled`. */
  href?: string
}

withDefaults(
  defineProps<{
    /** Entries of the dropdown, in display order; `separated` and `tone: 'danger'` group and flag destructive ones. */
    items: ActionMenuItem[]
    /** Accessible name of the trigger; name the row it belongs to ("Actions for Thesis notebook"). */
    label: string
    /** Direction of the trigger's three-dot icon; use horizontal in inline toolbars and vertical in table rows. */
    orientation?: 'horizontal' | 'vertical'
  }>(),
  { orientation: 'vertical' },
)

const emit = defineEmits<{
  /** Fires when the user picks an enabled item; payload is that item's `value`, and the menu then closes. */
  select: [value: string]
}>()

function isLink(item: ActionMenuItem): item is ActionMenuItem & { href: string } {
  return item.href !== undefined && !item.disabled
}

function itemClasses(item: ActionMenuItem) {
  return [
    'flex min-h-9 cursor-pointer select-none items-center rounded-inner px-3 outline-none pointer-coarse:min-h-touch data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface-muted',
    item.tone === 'danger' ? 'font-bold text-danger' : 'text-ink',
  ]
}
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger
      :aria-label="label"
      :title="label"
      :class="[
        'inline-flex size-8 items-center justify-center rounded-control text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink data-[state=open]:bg-surface-muted',
        focusRing,
        touchTarget,
      ]"
    >
      <component
        :is="orientation === 'vertical' ? MoreVertical : MoreHorizontal"
        class="size-5"
        aria-hidden="true"
      />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        align="end"
        :side-offset="4"
        class="z-50 min-w-[200px] rounded-control border border-line-strong bg-surface p-1 text-body shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
      >
        <template
          v-for="item in items"
          :key="item.value"
        >
          <DropdownMenuSeparator
            v-if="item.separated"
            class="-mx-1 my-1 h-px bg-line"
          />
          <DropdownMenuItem
            :disabled="item.disabled"
            :as-child="isLink(item)"
            :class="itemClasses(item)"
            @select="emit('select', item.value)"
          >
            <SmartLink
              v-if="isLink(item)"
              :href="item.href"
            >
              {{ item.label }}
            </SmartLink>
            <template v-else>
              {{ item.label }}
            </template>
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
