<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { computed } from 'vue'
import { focusRing } from '../../../utils/classes'
import CopyButton from '../../actions/CopyButton/CopyButton.vue'

export interface CodeTab {
  /** Unique id of the tab, matched against the `tab` model. */
  value: string
  /** Tab text, also the accessible name of that tab's code region; pass a translation if it is prose. */
  label: string
  /** Source text; newlines split it into numbered lines, whitespace is preserved. */
  code: string
}

const props = withDefaults(
  defineProps<{
    /** Single block without tabs. */
    code?: string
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

const blocks = computed<CodeTab[]>(() => props.tabs ?? [{ value: 'code', label: props.label, code: props.code ?? '' }])
const active = computed(() => blocks.value.find((b) => b.value === model.value) ?? blocks.value[0])

function lines(code: string) {
  return code.split('\n')
}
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
            '-mb-px inline-flex min-h-touch items-center whitespace-nowrap border-b-2 border-transparent pb-2.5 pt-2 text-ui text-ink-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-ink',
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
        <ol class="m-0 min-w-max list-none p-0 font-mono text-body-sm leading-relaxed">
          <li
            v-for="(line, index) in lines(block.code)"
            :key="index"
            class="flex px-4"
          >
            <span
              v-if="lineNumbers"
              class="mr-4 w-6 shrink-0 select-none text-right text-ink-subtle"
              aria-hidden="true"
            >{{ index + 1 }}</span>
            <span class="whitespace-pre">{{ line }}</span>
          </li>
        </ol>
      </div>
    </TabsContent>
  </TabsRoot>
</template>
