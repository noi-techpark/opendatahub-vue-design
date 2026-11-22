<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing } from '../../../utils/classes'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'
import type { DatasetTag } from '../DatasetCard/DatasetCard.vue'

export interface DatasetRowItem {
  /** Stable key for the list; not displayed. */
  id: string
  /** Dataset name; it is the heading and the link text of the row. */
  title: string
  /** Destination of the dataset page. */
  href: string
  /** Tags such as access mode or lifecycle, shown before the distribution count. */
  tags?: DatasetTag[]
  /** Count shown in bold before the formats; hidden when undefined, and 0 renders "0 distributions". */
  distributionCount?: number
  /** Format names, e.g. "CSV", joined with a middle dot after the count; hidden when empty. */
  formats?: string[]
  /** Name of another category that holds the same dataset. */
  alsoIn?: string
  /** Pre-formatted last-update text shown top right. */
  updated?: string
}

withDefaults(
  defineProps<{
    /** Datasets to list, one row each. */
    items: DatasetRowItem[]
    /** Accessible name of the list; pass a translation. */
    label: string
    /** Prefix of the chip shown on an item with `alsoIn`; pass a translation. */
    alsoInLabel?: string
    /** Noun used after a count of exactly 1; pass a translation. */
    singularDistribution?: string
    /** Noun used after any other count, including 0; pass a translation. */
    pluralDistribution?: string
  }>(),
  { alsoInLabel: 'Also in', singularDistribution: 'distribution', pluralDistribution: 'distributions' },
)
</script>

<template>
  <ul
    :aria-label="label"
    class="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface"
  >
    <li
      v-for="item in items"
      :key="item.id"
      class="px-3.5 py-3"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 class="text-ui font-bold">
          <SmartLink
            :href="item.href"
            :class="['rounded-inner hover:underline', focusRing]"
          >
            {{ item.title }}
          </SmartLink>
        </h3>
        <p
          v-if="item.updated"
          class="text-body-sm text-ink-muted"
        >
          {{ item.updated }}
        </p>
      </div>
      <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-caption">
        <Tag
          v-for="tag in item.tags"
          :key="tag.label"
          :tone="tag.tone"
        >
          {{ tag.label }}
        </Tag>
        <strong v-if="item.distributionCount !== undefined">
          {{ item.distributionCount }} {{ item.distributionCount === 1 ? singularDistribution : pluralDistribution }}
        </strong>
        <span
          v-if="item.formats?.length"
          class="text-ink-muted"
        >{{ item.formats.join(' · ') }}</span>
        <span
          v-if="item.alsoIn"
          class="rounded-control border border-line-strong/40 px-1.5 py-px text-ink-muted"
        >{{ alsoInLabel }} {{ item.alsoIn }}</span>
      </div>
    </li>
  </ul>
</template>
