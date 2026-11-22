<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Search } from '@lucide/vue'
import { useId } from 'vue'
import { container, focusRing } from '../../../utils/classes'
import Button from '../../../components/actions/Button/Button.vue'
import PillLink from '../../../components/actions/PillLink/PillLink.vue'

export interface HeroTopic {
  /** Pill text; also the key in the list, so keep it unique. */
  label: string
  /** Destination of the pill link, typically a pre-filtered search. */
  href: string
}

withDefaults(
  defineProps<{
    /** Main heading (h1); line breaks in the string are kept. */
    title: string
    /** Small uppercase line above the heading; hidden when empty. */
    eyebrow?: string
    /** Lead paragraph under the heading; hidden when empty. */
    description?: string
    /** Hint inside the empty field; it does not replace the accessible name, see `inputLabel`. */
    placeholder?: string
    /** Visually hidden label that names the search field; pass a translation. */
    inputLabel?: string
    /** Text of the submit button; pass a translation. */
    submitLabel?: string
    /** Quick links shown as pills under the form; the row is hidden when empty. */
    topics?: HeroTopic[]
    /** Heading of the topics row, also its accessible list name; pass a translation. */
    topicsLabel?: string
  }>(),
  {
    inputLabel: 'Search',
    submitLabel: 'Search',
    topics: () => [],
    topicsLabel: 'Trending topics',
  },
)

/** Current search text; typing updates it, so bind it with `v-model:query` to read or preset the field. */
const query = defineModel<string>('query', { default: '' })
const emit = defineEmits<{
  /** Fires on Enter or a click on the submit button; payload is the current text, which may be empty. */
  submit: [query: string]
}>()

const inputId = useId()
</script>

<template>
  <section class="bg-primary text-primary-on">
    <div :class="[container, 'py-12 md:py-16 lg:py-[72px]']">
      <p
        v-if="eyebrow"
        class="text-eyebrow-lg uppercase tracking-widest"
      >
        {{ eyebrow }}
      </p>
      <h1 class="mt-6 whitespace-pre-line text-display md:text-hero">
        {{ title }}
      </h1>
      <p
        v-if="description"
        class="mt-6 max-w-measure text-body-lg md:text-lead"
      >
        {{ description }}
      </p>

      <form
        role="search"
        class="mt-8 flex max-w-search items-center gap-2 rounded-control border border-line bg-surface p-1.5 text-ink focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus md:mt-10"
        @submit.prevent="emit('submit', query)"
      >
        <label
          :for="inputId"
          class="sr-only"
        >{{ inputLabel }}</label>
        <Search
          class="ml-2 size-6 shrink-0 text-ink-muted"
          aria-hidden="true"
        />
        <input
          :id="inputId"
          v-model="query"
          type="search"
          enterkeyhint="search"
          :placeholder="placeholder"
          class="min-h-11 min-w-0 flex-1 appearance-none border-0 bg-transparent px-1 text-body-lg text-ink outline-none placeholder:text-ink-subtle focus:ring-0 md:text-lead"
        >
        <Button
          type="submit"
          variant="accent"
          size="lg"
        >
          {{ submitLabel }}
        </Button>
      </form>

      <div
        v-if="topics.length"
        class="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2.5"
      >
        <p class="text-body font-bold">
          {{ topicsLabel }}
        </p>
        <ul
          class="flex flex-wrap gap-2.5"
          :aria-label="topicsLabel"
        >
          <li
            v-for="topic in topics"
            :key="topic.label"
          >
            <PillLink :href="topic.href">
              {{ topic.label }}
            </PillLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
