<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { useTemplateRef } from 'vue'
import { focusRing, insetFocusRing, scrollStrip, scrollStripFade, tabRule } from '../../../utils/classes'
import { useScrollOverflow } from '../../../utils/useScrollOverflow'

export interface TabItem {
  /** Identifier written to the model; it is also the name of the slot holding this tab's panel. */
  value: string
  /** Visible tab text; read together with `count` as the tab's name. */
  label: string
  /** Muted figure after the label, such as the number of entries in the panel. */
  count?: number | string
}

defineProps<{
  /** Tabs in order; each one needs a slot named after its `value` for its panel. */
  tabs: TabItem[]
  /** Accessible name of the tab list. */
  label: string
}>()

/** `value` of the active tab; set it up front to choose the initial tab. */
const model = defineModel<string>()

defineSlots<{
  /** Panel content of the tab whose `value` equals the slot name; only the active panel is mounted. */
  [tabValue: string]: () => unknown
}>()

const list = useTemplateRef('list')
const { overflow } = useScrollOverflow(list)
</script>

<template>
  <TabsRoot
    v-model="model"
    class="min-w-0"
  >
    <TabsList
      ref="list"
      :aria-label="label"
      :data-overflow="overflow"
      :class="['flex gap-x-8', tabRule, scrollStrip, scrollStripFade]"
    >
      <TabsTrigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :class="[
          'inline-flex min-h-touch shrink-0 items-center gap-1.5 border-b-2 border-transparent py-2 text-ui text-ink-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:font-bold data-[state=active]:text-ink',
          insetFocusRing,
        ]"
      >
        {{ tab.label }}
        <span
          v-if="tab.count !== undefined"
          class="font-normal text-ink-muted"
        >{{ tab.count }}</span>
      </TabsTrigger>
    </TabsList>
    <TabsContent
      v-for="tab in tabs"
      :key="tab.value"
      :value="tab.value"
      :class="['mt-5', focusRing]"
    >
      <slot :name="tab.value" />
    </TabsContent>
  </TabsRoot>
</template>
