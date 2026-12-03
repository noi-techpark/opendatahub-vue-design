<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Bell, Bookmark } from '@lucide/vue'
import { computed, type Component } from 'vue'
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
  /** Icon drawn before the label, such as a lock for access on request; decorative, the label carries the meaning. */
  icon?: Component
}

const props = withDefaults(
  defineProps<{
    /** Dataset name; it is the heading and the link that the whole card activates. */
    title: string
    /** Destination of the dataset page. */
    href: string
    /** Dataspace or category of the dataset, shown as a plain tag at the top left. */
    category: string
    /** Language of the title when it differs from the page's, as a BCP 47 tag; it becomes the `lang` of the heading only, not of the card's own words. */
    titleLang?: string
    /** Language of the description when it differs from the page's; it becomes the `lang` of the paragraph only. */
    descriptionLang?: string
    /** Short summary below the tags; hidden when empty. */
    description?: string
    /** Tags under the title, such as access mode or lifecycle; each label must be unique. */
    tags?: DatasetTag[]
    /** Count behind the "N distributions" line; the line is omitted when undefined, so pass 0 to show "0 distributions". */
    distributionCount?: number
    /** Formats appended to the distribution line, e.g. "CSV", "JSON"; only shown when `distributionCount` is set. */
    distributionTypes?: string[]
    /** Draws `distributionTypes` as a row of chips under the distribution line instead of appending them to it, so each type reads as one unit. */
    typeChips?: boolean
    /** Number of distributions with a known issue; the line is omitted when 0 or undefined. */
    knownIssues?: number
    /** Free-form muted footer line, e.g. the update date or time coverage. */
    meta?: string
    /** Shows a bell icon in the header for datasets the user has subscribed to. */
    following?: boolean
    /** Heading level of the title; pick the one that continues the page outline. */
    headingLevel?: 2 | 3 | 4
    /** Shows the preview button; turn it off where the page has no preview, and the card keeps a plain header. */
    previewable?: boolean
    /** Shows the bookmark toggle; turn it off where the page has no bookmarks. */
    bookmarkable?: boolean
    /** Words for the distribution line, from the count; pass a function that pluralises in the page's language. Without it the line reads "3 distributions". */
    distributionsLabel?: (count: number) => string
    /** Words for the known-issues line, from the count; pass a function that pluralises in the page's language. Without it the line reads "2 with known issues". */
    knownIssuesLabel?: (count: number) => string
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
    typeChips: false,
    previewable: true,
    bookmarkable: true,
    distributionsLabel: (count: number) => (count === 1 ? '1 distribution' : `${count} distributions`),
    knownIssuesLabel: (count: number) => (count === 1 ? '1 with a known issue' : `${count} with known issues`),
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
    : props.distributionsLabel(props.distributionCount),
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
      <div
        v-if="previewable || following || bookmarkable"
        class="relative z-10 flex items-center gap-1.5"
      >
        <Button
          v-if="previewable"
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
          v-if="bookmarkable"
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
      :lang="titleLang"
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
        <Tag
          :tone="tag.tone"
          :class="tag.icon ? 'gap-1' : undefined"
        >
          <component
            :is="tag.icon"
            v-if="tag.icon"
            class="size-3 shrink-0"
            aria-hidden="true"
          />{{ tag.label }}
        </Tag>
      </li>
    </ul>

    <p
      v-if="description"
      class="mt-2.5 text-body text-ink-muted"
      :lang="descriptionLang"
    >
      {{ description }}
    </p>

    <div class="mt-auto pt-4">
      <div class="flex flex-col gap-1 border-t border-line pt-2.5 text-body-sm">
        <p v-if="distributionSummary">
          <strong>{{ distributionSummary }}</strong>
          <template v-if="!typeChips">
            <template
              v-for="type in distributionTypes"
              :key="type"
            > · {{ type }}</template>
          </template>
        </p>
        <ul
          v-if="distributionSummary && typeChips && distributionTypes.length"
          class="flex flex-wrap gap-1.5"
        >
          <li
            v-for="type in distributionTypes"
            :key="type"
            class="min-w-0 max-w-full"
          >
            <Tag tone="muted">
              {{ type }}
            </Tag>
          </li>
        </ul>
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
          {{ knownIssuesLabel(knownIssues) }}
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
