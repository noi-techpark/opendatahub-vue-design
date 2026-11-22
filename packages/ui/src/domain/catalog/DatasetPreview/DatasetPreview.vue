<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronLeft, ChevronRight, TriangleAlert, X } from '@lucide/vue'
import { computed, useId } from 'vue'
import Button from '../../../components/actions/Button/Button.vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'
import type { DatasetTag } from '../DatasetCard/DatasetCard.vue'

export interface PreviewFact {
  /** Term shown in muted text above the value. */
  label: string
  /** Value shown in bold under the label. */
  value: string
}

export interface PreviewDistribution {
  /** Stable key for the list; not displayed. */
  id: string
  /** Distribution name, shown in bold on the left. */
  name: string
  /** Format badge, e.g. "CSV". */
  format: string
  /** Where a precise quality rule exists and it is broken; written in words next to an icon. */
  issue?: string
}

const props = withDefaults(
  defineProps<{
    /** Dataset name; it is the panel heading and gives the section its accessible name. */
    title: string
    /** Dataspace of the dataset, shown after `kindLabel` in the eyebrow line. */
    category: string
    /** Destination of the "open dataset" button. */
    href: string
    /** Short summary under the title; hidden when empty. */
    description?: string
    /** Tags under the title, such as access mode or lifecycle. */
    tags?: DatasetTag[]
    /** Label and value pairs shown in a two-column grid, e.g. time coverage or license. */
    facts?: PreviewFact[]
    /** Distributions listed with their format and quality-rule status; the section is hidden when empty. */
    distributions?: PreviewDistribution[]
    /** Position of this dataset in the current results, 1-based; shown with `total` as "3 of 12". */
    position?: number
    /** Size of the current results; the "position of total" counter only appears when both `position` and `total` are set. */
    total?: number
    /** Set to false on the first result to disable the previous button; it stays enabled by default so the host decides the bounds. */
    hasPrevious?: boolean
    /** Set to false on the last result to disable the next button; it stays enabled by default so the host decides the bounds. */
    hasNext?: boolean
    /** Word before the category in the eyebrow line, naming the kind of record; pass a translation. */
    kindLabel?: string
    /** Text of the previous-result button; pass a translation. */
    previousLabel?: string
    /** Text of the next-result button; pass a translation. */
    nextLabel?: string
    /** Text of the button that dismisses the preview; pass a translation. */
    closeLabel?: string
    /** Text of the main call-to-action that links to `href`; pass a translation. */
    openLabel?: string
    /** Word joining position and total in the counter ("3 of 12"); pass a translation. */
    positionOfLabel?: string
    /** Text for a distribution without an `issue`; it states that no rule applies rather than that quality is verified. Pass a translation. */
    noQualityRuleLabel?: string
    /** Builds the distributions heading from the number of distributions, so plurals can follow the locale. */
    distributionsLabel?: (count: number) => string
    /** Builds the summary of distributions with an issue from their count; only called when the count is above zero. */
    issuesLabel?: (count: number) => string
    /** Hint under the open button; pass an empty string to hide it. */
    note?: string
  }>(),
  {
    tags: () => [],
    facts: () => [],
    distributions: () => [],
    hasPrevious: true,
    hasNext: true,
    kindLabel: 'Dataset',
    previousLabel: 'Previous',
    nextLabel: 'Next',
    closeLabel: 'Close',
    openLabel: 'Open dataset',
    positionOfLabel: 'of',
    noQualityRuleLabel: 'No quality rule',
    distributionsLabel: (count: number) => `${count} ${count === 1 ? 'distribution' : 'distributions'}`,
    issuesLabel: (count: number) => (count === 1 ? '1 with a known issue' : `${count} with known issues`),
    note: 'API, embed and download are on the dataset page.',
  },
)

defineEmits<{
  /** Fires when the previous button is clicked; the host swaps in the preceding result. */
  previous: []
  /** Fires when the next button is clicked; the host swaps in the following result. */
  next: []
  /** Fires when the close button is clicked; the host hides the panel. */
  close: []
}>()

const headingId = useId()
const issueCount = computed(() => props.distributions.filter((d) => d.issue).length)
</script>

<template>
  <section
    :aria-labelledby="headingId"
    class="flex flex-col gap-6 p-4 sm:p-6"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <Button
          size="sm"
          :disabled="!hasPrevious"
          @click="$emit('previous')"
        >
          <template #leading>
            <ChevronLeft
              class="size-3.5"
              aria-hidden="true"
            />
          </template>
          {{ previousLabel }}
        </Button>
        <Button
          size="sm"
          :disabled="!hasNext"
          @click="$emit('next')"
        >
          {{ nextLabel }}
          <template #trailing>
            <ChevronRight
              class="size-3.5"
              aria-hidden="true"
            />
          </template>
        </Button>
        <p
          v-if="position !== undefined && total !== undefined"
          class="ml-1 text-body text-ink-muted"
        >
          {{ position }} {{ positionOfLabel }} {{ total }}
        </p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        @click="$emit('close')"
      >
        {{ closeLabel }}
        <template #trailing>
          <X
            class="size-[18px]"
            aria-hidden="true"
          />
        </template>
      </Button>
    </div>

    <header>
      <p class="text-eyebrow uppercase text-ink-muted">
        {{ kindLabel }} · {{ category }}
      </p>
      <h2
        :id="headingId"
        class="mt-2 text-title md:text-title-lg"
      >
        {{ title }}
      </h2>
      <ul
        v-if="tags.length"
        class="mt-3 flex flex-wrap gap-1.5"
      >
        <li
          v-for="tag in tags"
          :key="tag.label"
        >
          <Tag :tone="tag.tone">
            {{ tag.label }}
          </Tag>
        </li>
      </ul>
      <p
        v-if="description"
        class="mt-3 text-ui text-ink-muted"
      >
        {{ description }}
      </p>
    </header>

    <dl
      v-if="facts.length"
      class="grid grid-cols-2 gap-x-6 gap-y-3.5 border-y border-line py-4"
    >
      <div
        v-for="fact in facts"
        :key="fact.label"
      >
        <dt class="text-body-sm text-ink-muted">
          {{ fact.label }}
        </dt>
        <dd class="text-ui font-bold">
          {{ fact.value }}
        </dd>
      </div>
    </dl>

    <div v-if="distributions.length">
      <div class="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 class="text-body-lg font-bold">
          {{ distributionsLabel(distributions.length) }}
        </h3>
        <p
          v-if="issueCount"
          class="text-body-sm text-ink-muted"
        >
          {{ issuesLabel(issueCount) }}
        </p>
      </div>
      <ul class="mt-3 divide-y divide-line rounded-control border border-line">
        <li
          v-for="distribution in distributions"
          :key="distribution.id"
          class="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto_150px]"
        >
          <span class="text-body font-bold">{{ distribution.name }}</span>
          <Tag tone="muted">
            {{ distribution.format }}
          </Tag>
          <span
            v-if="distribution.issue"
            class="col-span-2 inline-flex items-center gap-1 text-body-sm font-bold text-warning sm:col-span-1"
          >
            <TriangleAlert
              class="size-3.5 shrink-0"
              aria-hidden="true"
            />
            {{ distribution.issue }}
          </span>
          <span
            v-else
            class="col-span-2 text-body-sm text-ink-muted sm:col-span-1"
          >{{ noQualityRuleLabel }}</span>
        </li>
      </ul>
    </div>

    <div>
      <Button
        variant="accent"
        size="lg"
        :href="href"
      >
        {{ openLabel }}
      </Button>
      <p
        v-if="note"
        class="mt-3 text-body-sm text-ink-muted"
      >
        {{ note }}
      </p>
    </div>
  </section>
</template>
