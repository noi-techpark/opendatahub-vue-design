<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Bell, Bookmark } from '@lucide/vue'
import { computed } from 'vue'
import { stretchedLink } from '../../../utils/classes'
import Button from '../../../components/actions/Button/Button.vue'
import IconButton from '../../../components/actions/IconButton/IconButton.vue'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'
import type { TagTone } from '../../../components/data-display/Tag/Tag.vue'

export interface DatasetTag {
  /** Tag text, such as "Open" or "Archived"; it is also the key in a list of tags, so keep it unique. */
  label: string
  /** Colour treatment of the tag; see Tag. */
  tone: TagTone
}

const props = withDefaults(
  defineProps<{
    /** Dataset name; it is the heading and the link that the whole card activates. */
    title: string
    /** Destination of the dataset page. */
    href: string
    /** Dataspace or category of the dataset, shown as a plain tag at the top left. */
    category: string
    /** Short summary below the tags; hidden when empty. */
    description?: string
    /** Tags under the title, such as access mode or lifecycle; each label must be unique. */
    tags?: DatasetTag[]
    /** Count behind the "N distributions" line; the line is omitted when undefined, so pass 0 to show "0 distributions". */
    distributionCount?: number
    /** Formats appended to the distribution line, e.g. "CSV", "JSON"; only shown when `distributionCount` is set. */
    distributionTypes?: string[]
    /** Number of distributions with a known issue; the line is omitted when 0 or undefined. */
    knownIssues?: number
    /** Free-form muted footer line, e.g. the update date or time coverage. */
    meta?: string
    /** Shows a bell icon in the header for datasets the user has subscribed to. */
    following?: boolean
    /** Heading level of the title; pick the one that continues the page outline. */
    headingLevel?: 2 | 3 | 4
    /** Text of the preview button when the card is not being previewed; pass a translation. */
    previewLabel?: string
    /** The card whose preview is open: thicker border, and the Preview button turns into a label. */
    previewing?: boolean
    /** Text of the preview button while `previewing` is set; pass a translation. */
    previewingLabel?: string
    /** Distributions or fields that matched the search term, named so a hit on a part is explained. */
    matchIn?: string
    /** Prefix of the `matchIn` line; pass a translation. */
    matchInLabel?: string
    /** Accessible name of the bookmark toggle; pass a translation. */
    bookmarkLabel?: string
    /** Accessible name of the bell icon shown while `following`; pass a translation. */
    followingLabel?: string
  }>(),
  {
    tags: () => [],
    distributionTypes: () => [],
    headingLevel: 3,
    previewLabel: 'Preview',
    previewingLabel: 'Previewing',
    matchInLabel: 'Match in',
    bookmarkLabel: 'Bookmark',
    followingLabel: 'Following',
  },
)

/** Whether the dataset is bookmarked; the bookmark button toggles it, so bind it with `v-model:bookmarked`. */
const bookmarked = defineModel<boolean>('bookmarked', { default: false })

defineEmits<{
  /** Fires when the preview button is clicked, including while `previewing` is set. */
  preview: []
}>()

defineSlots<{
  /** Extra footer content, such as a badge or an inline action, placed after the meta line. */
  default?: () => unknown
}>()

const distributionSummary = computed(() =>
  props.distributionCount === undefined
    ? ''
    : `${props.distributionCount} ${props.distributionCount === 1 ? 'distribution' : 'distributions'}`,
)
</script>

<template>
  <article
    :class="[
      'relative flex h-full flex-col rounded-control border bg-surface transition-colors',
      previewing ? 'border-2 border-ink p-[19px]' : 'border-line p-5 hover:border-line-strong',
    ]"
  >
    <div class="flex items-center justify-between gap-2">
      <Tag tone="plain">
        {{ category }}
      </Tag>
      <div class="relative z-10 flex items-center gap-1.5">
        <Button
          size="xs"
          :variant="previewing ? 'primary' : 'secondary'"
          :aria-pressed="previewing ? true : undefined"
          @click="$emit('preview')"
        >
          {{ previewing ? previewingLabel : previewLabel }}
        </Button>
        <Bell
          v-if="following"
          class="size-[18px] text-ink"
          role="img"
          :aria-label="followingLabel"
        />
        <IconButton
          :label="bookmarkLabel"
          :pressed="bookmarked"
          @click="bookmarked = !bookmarked"
        >
          <Bookmark
            class="size-5"
            :fill="bookmarked ? 'currentColor' : 'none'"
            aria-hidden="true"
          />
        </IconButton>
      </div>
    </div>

    <component
      :is="`h${headingLevel}`"
      class="mt-2.5 text-title-sm"
    >
      <SmartLink
        :href="href"
        :class="stretchedLink"
      >{{ title }}</SmartLink>
    </component>

    <ul
      v-if="tags.length"
      class="mt-2.5 flex flex-wrap gap-1.5"
    >
      <li
        v-for="tag in tags"
        :key="tag.label"
        class="min-w-0 max-w-full"
      >
        <Tag :tone="tag.tone">
          {{ tag.label }}
        </Tag>
      </li>
    </ul>

    <p
      v-if="description"
      class="mt-2.5 text-body text-ink-muted"
    >
      {{ description }}
    </p>

    <div class="mt-auto pt-4">
      <div class="flex flex-col gap-1 border-t border-line pt-2.5 text-body-sm">
        <p v-if="distributionSummary">
          <strong>{{ distributionSummary }}</strong>
          <template
            v-for="type in distributionTypes"
            :key="type"
          > · {{ type }}</template>
        </p>
        <p v-if="matchIn">
          {{ matchInLabel }}: <strong>{{ matchIn }}</strong>
        </p>
        <p
          v-if="knownIssues"
          class="flex items-center gap-1.5"
        >
          <span
            class="size-2 shrink-0 rounded-full bg-warning-dot"
            aria-hidden="true"
          />
          {{ knownIssues === 1 ? '1 with a known issue' : `${knownIssues} with known issues` }}
        </p>
        <p
          v-if="meta"
          class="text-ink-muted"
        >
          {{ meta }}
        </p>
        <slot />
      </div>
    </div>
  </article>
</template>
