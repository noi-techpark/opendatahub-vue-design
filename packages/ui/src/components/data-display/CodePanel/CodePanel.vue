<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { computed } from 'vue'
import { focusRing } from '../../../utils/classes'
import CopyButton from '../../actions/CopyButton/CopyButton.vue'
import { highlightLines } from './highlight'
import type { HighlightLanguage } from './highlight'

export interface CodeTab {
  /** Unique id of the tab, matched against the `tab` model. */
  value: string
  /** Tab text, also the accessible name of that tab's code region; pass a translation if it is prose. */
  label: string
  /** Source text; newlines split it into numbered lines, whitespace is preserved. */
  code: string
  /** Colours the code in one of the `highlightLanguages`; absent, the code is plain text. */
  language?: HighlightLanguage
}

const props = withDefaults(
  defineProps<{
    /** Single block without tabs. */
    code?: string
    /** Language of `code`, as `CodeTab.language`. */
    language?: HighlightLanguage
    /** One block per tab, e.g. a response and the same call as cURL. */
    tabs?: CodeTab[]
    /** Accessible name of the code region, or of the tab list when there are tabs. */
    label: string
    /** Numbers each line in a non-selectable gutter, so copied text stays clean. */
    lineNumbers?: boolean
    /** Keeps `label` for assistive tech only, when a heading next to the panel already names it. */
    hideLabel?: boolean
    /** Text aligned to the end of the tab bar, e.g. `200 OK · 142 ms`. */
    status?: string
    /** Shows a copy button that copies the code of the visible block only. */
    copyable?: boolean
    /** Text of the copy button; apps pass a translation. */
    copyLabel?: string
    /** Text the copy button shows briefly after a successful copy; pass a translation. */
    copiedLabel?: string
    /** Text the copy button shows briefly when the clipboard refused the code; pass a translation. */
    copyFailedLabel?: string
  }>(),
  { lineNumbers: true, copyable: true, copyLabel: 'Copy', copiedLabel: 'Copied', copyFailedLabel: 'Copy failed' },
)

/** `value` of the active tab; falls back to the first tab when unset or unknown. Ignored without `tabs`. */
const model = defineModel<string>('tab')

const blocks = computed<CodeTab[]>(() => props.tabs ?? [{ value: 'code', label: props.label, code: props.code ?? '', language: props.language }])
const active = computed(() => blocks.value.find((b) => b.value === model.value) ?? blocks.value[0])

// Only the visible block is mounted, so only it is highlighted, and again only when the block changes.
const activeLines = computed(() => (active.value ? highlightLines(active.value.code, active.value.language) : undefined))

// Only highlight.js output reaches `v-html`: it escapes the code, so the text of a block is never markup.
function lines(block: CodeTab): { text: string; html?: string }[] {
  const html = block === active.value ? activeLines.value : undefined
  return block.code.split('\n').map((text, index) => ({ text, html: html?.[index] }))
}

// Token colours come from the `--color-syntax-*` variables of tokens.css. The classes are spelled out so Tailwind finds
// them. `hljs-built_in` is matched by attribute because an underscore is a space in an arbitrary variant. Every other
// class highlight.js emits (params, property, operator, punctuation, tag, function) stays ink, and an interpolation
// inside a string (`hljs-subst`) goes back to ink so it reads as code.
const colours = [
  '[&_.hljs-comment]:text-[rgb(var(--color-syntax-comment))] [&_.hljs-quote]:text-[rgb(var(--color-syntax-comment))]',
  '[&_.hljs-keyword]:text-[rgb(var(--color-syntax-keyword))] [&_.hljs-selector-tag]:text-[rgb(var(--color-syntax-keyword))]',
  '[&_.hljs-string]:text-[rgb(var(--color-syntax-string))] [&_.hljs-regexp]:text-[rgb(var(--color-syntax-string))]',
  '[&_.hljs-number]:text-[rgb(var(--color-syntax-number))] [&_.hljs-literal]:text-[rgb(var(--color-syntax-number))] [&_.hljs-symbol]:text-[rgb(var(--color-syntax-number))]',
  '[&_.hljs-title]:text-[rgb(var(--color-syntax-title))] [&_.hljs-string_.hljs-subst]:text-ink',
  '[&_[class*=hljs-built]]:text-[rgb(var(--color-syntax-type))] [&_.hljs-type]:text-[rgb(var(--color-syntax-type))] [&_.hljs-attr]:text-[rgb(var(--color-syntax-type))] [&_.hljs-attribute]:text-[rgb(var(--color-syntax-type))] [&_.hljs-name]:text-[rgb(var(--color-syntax-type))]',
  '[&_.hljs-meta]:text-[rgb(var(--color-syntax-meta))] [&_.hljs-variable]:text-[rgb(var(--color-syntax-meta))] [&_.hljs-template-variable]:text-[rgb(var(--color-syntax-meta))]',
].join(' ')
</script>

<template>
  <TabsRoot
    :model-value="active?.value"
    class="min-w-0 overflow-hidden rounded-control border border-line bg-surface-sunken"
    @update:model-value="(value) => (model = String(value))"
  >
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-surface px-4">
      <TabsList
        v-if="tabs"
        :aria-label="label"
        class="flex gap-x-5 overflow-x-auto"
      >
        <TabsTrigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          :class="[
            '-mb-px inline-flex min-h-touch items-center whitespace-nowrap border-b-2 border-transparent py-2 text-ui text-ink-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-ink',
            focusRing,
          ]"
        >
          {{ tab.label }}
        </TabsTrigger>
      </TabsList>
      <p
        v-else
        :class="hideLabel ? 'sr-only' : 'py-2.5 text-body-sm font-bold text-ink-muted'"
      >
        {{ label }}
      </p>
      <div class="ml-auto flex items-center gap-3 py-1.5">
        <span
          v-if="status"
          class="text-body font-semibold text-accent"
        >{{ status }}</span>
        <CopyButton
          v-if="copyable && active"
          :value="active.code"
          :label="copyLabel"
          :copied-label="copiedLabel"
          :failed-label="copyFailedLabel"
          variant="secondary"
        />
      </div>
    </div>
    <TabsContent
      v-for="block in blocks"
      :key="block.value"
      :value="block.value"
      class="focus-visible:outline-none"
    >
      <div
        role="region"
        :aria-label="block.label"
        tabindex="0"
        :class="['overflow-x-auto py-4', focusRing]"
      >
        <ol :class="['m-0 min-w-max list-none p-0 font-mono text-body-sm leading-relaxed', colours]">
          <li
            v-for="(line, index) in lines(block)"
            :key="index"
            class="flex min-h-[1lh] px-4"
          >
            <span
              v-if="lineNumbers"
              class="mr-4 w-6 shrink-0 select-none text-right text-ink-subtle"
              aria-hidden="true"
            >{{ index + 1 }}</span>
            <span
              v-if="line.html !== undefined"
              class="whitespace-pre"
              v-html="line.html"
            />
            <span
              v-else
              class="whitespace-pre"
            >{{ line.text }}</span>
          </li>
        </ol>
      </div>
    </TabsContent>
  </TabsRoot>
</template>
