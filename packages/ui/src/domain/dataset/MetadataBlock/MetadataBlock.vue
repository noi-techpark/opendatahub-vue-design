<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Minus, Plus } from '@lucide/vue'
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from 'reka-ui'
import { focusRing } from '../../../utils/classes'

export interface MetadataSection {
  /** Key of the section; also the name of the slot that fills its body. */
  id: string
  /** Section name, the bold text of the accordion trigger. */
  title: string
  /** Number of entries, drawn after the title. */
  count?: number | string
  /** Short preview of the content, drawn while the section is collapsed. */
  preview?: string
}

defineProps<{
  /** Accordion sections in display order; each `id` names the slot that fills its body. */
  sections: MetadataSection[]
  /** Section ids that start open. */
  defaultOpen?: string[]
}>()

defineSlots<{
  /** Body of the section whose `id` matches the slot name. */
  [section: string]: () => unknown
}>()
</script>

<template>
  <AccordionRoot
    type="multiple"
    :default-value="defaultOpen ?? []"
    class="border-b border-line"
  >
    <AccordionItem
      v-for="section in sections"
      :key="section.id"
      :value="section.id"
      class="group border-t border-line"
    >
      <AccordionHeader as="h3">
        <AccordionTrigger
          :class="['flex min-h-touch w-full items-center justify-between gap-4 py-4 text-left', focusRing]"
        >
          <span class="min-w-0">
            <span class="text-body-lg font-bold">{{ section.title }}</span>
            <span
              v-if="section.count !== undefined"
              class="ml-1.5 text-body-sm text-ink-muted"
            >{{ section.count }}</span>
            <span
              v-if="section.preview"
              class="ml-1.5 text-body-sm text-ink-muted group-data-[state=open]:hidden"
            >{{ section.preview }}</span>
          </span>
          <Plus
            class="size-4 shrink-0 group-data-[state=open]:hidden"
            :stroke-width="2.5"
            aria-hidden="true"
          />
          <Minus
            class="hidden size-4 shrink-0 group-data-[state=open]:block"
            :stroke-width="2.5"
            aria-hidden="true"
          />
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionContent class="pb-4">
        <slot :name="section.id" />
      </AccordionContent>
    </AccordionItem>
  </AccordionRoot>
</template>
