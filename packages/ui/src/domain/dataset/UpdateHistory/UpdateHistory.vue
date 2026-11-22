<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Database, FileText, Info, Layers } from '@lucide/vue'
import type { Component } from 'vue'
import Avatar from '../../../components/data-display/Avatar/Avatar.vue'

export type HistoryKind = 'schema' | 'data' | 'licence' | 'metadata'

export interface HistoryEntry {
  /** Account that made the change, written next to the avatar. */
  author: string
  /** One or two letters in the author's avatar. */
  initials: string
  /** What changed, e.g. a commit-style summary; drawn in monospace in the log. */
  message: string
  /** Pre-formatted when, e.g. "3 days ago". */
  time: string
  /** Type of change, shown as an icon and its word in the log; defaults to `data`. */
  kind?: HistoryKind
  /** Short identifier of the change. */
  hash?: string
  /** Pushed by a certified provider; draws the verified badge, on the highlighted latest entry and on rows of the log. */
  verified?: boolean
}

withDefaults(
  defineProps<{
    /** Most recent change, highlighted above the log. */
    latest: HistoryEntry
    /** Earlier changes, listed in the order given. */
    entries: HistoryEntry[]
    /** Text of the badge on a verified entry; pass a translation. */
    verifiedLabel?: string
    /** Screen-reader description of the log; hidden visually. */
    caption?: string
  }>(),
  { verifiedLabel: 'Verified' },
)

const badgeClasses = 'rounded-full border border-accent px-2 py-px text-tag uppercase text-accent'

const icons: Record<HistoryKind, Component> = { schema: Layers, data: Database, licence: FileText, metadata: Info }
</script>

<template>
  <div class="overflow-hidden rounded-control border border-line bg-surface">
    <p
      v-if="caption"
      class="sr-only"
    >
      {{ caption }}
    </p>
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 bg-surface-muted px-4 py-3.5 sm:px-5">
      <Avatar
        :initials="latest.initials"
        tone="dark"
        size="sm"
        class="!size-8 !text-caption"
      />
      <span class="font-bold">{{ latest.author }}</span>
      <span class="min-w-0 text-ink-muted">{{ latest.message }}</span>
      <code
        v-if="latest.hash"
        class="rounded-control border border-line bg-surface px-2 py-0.5 font-mono text-caption"
      >{{ latest.hash }}</code>
      <span
        v-if="latest.verified"
        :class="badgeClasses"
      >{{ verifiedLabel }}</span>
      <span class="ml-auto whitespace-nowrap text-ink-muted">{{ latest.time }}</span>
    </div>
    <ol>
      <li
        v-for="(entry, index) in entries"
        :key="index"
        class="grid grid-cols-2 items-center gap-x-4 gap-y-1.5 border-t border-line px-4 py-3.5 sm:px-5 md:grid-cols-[132px_minmax(0,1fr)_200px_110px]"
      >
        <span class="order-1 flex items-center gap-2.5 font-bold md:order-none">
          <component
            :is="icons[entry.kind ?? 'data']"
            class="size-[18px] shrink-0"
            aria-hidden="true"
          />
          {{ entry.kind ?? 'data' }}
        </span>
        <span class="order-3 col-span-2 min-w-0 break-words font-mono text-body-sm text-ink-muted md:order-none md:col-span-1">{{ entry.message }}</span>
        <span class="order-4 col-span-2 flex flex-wrap items-center gap-2 text-body-sm md:order-none md:col-span-1">
          <Avatar
            :initials="entry.initials"
            tone="dark"
            size="sm"
            class="!size-6 !bg-ink-muted !text-2xs"
          />
          {{ entry.author }}
          <span
            v-if="entry.verified"
            :class="badgeClasses"
          >{{ verifiedLabel }}</span>
        </span>
        <span class="order-2 whitespace-nowrap text-right text-body-sm text-ink-muted md:order-none">{{ entry.time }}</span>
      </li>
    </ol>
  </div>
</template>
