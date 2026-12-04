<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown, ChevronRight } from '@lucide/vue'
import { AccordionContent, AccordionHeader, AccordionItem as ItemPrimitive, AccordionRoot, AccordionTrigger } from 'reka-ui'
import { computed, onMounted, ref } from 'vue'
import { focusRing, touchTarget } from '../../../utils/classes'

export interface AccordionItem {
  /** Identifier written to the model; it is also the name of the slot holding this item's content. */
  value: string
  /** Trigger text; it names the button and, with `headingLevel`, the heading. */
  label: string
  /** Muted text after the label, such as a count or a date; read as part of the trigger's name. */
  meta?: string
  /** Shows the item but keeps it from opening or closing. */
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    /** Items in order; each one needs a slot named after its `value` for its content. */
    items: AccordionItem[]
    /** `single` keeps at most one item open; `multiple` lets any number stay open. */
    type?: 'single' | 'multiple'
    /** With `type="single"`, lets the open item be closed so that none is open. `multiple` always allows it. */
    collapsible?: boolean
    /** `bordered` stacks full-width items between rules (an FAQ, an "Advanced" section); `inline` is a small text toggle that sits in a row of other content. */
    variant?: 'bordered' | 'inline'
    /** Wraps each trigger in a heading of this level, for items that belong to the page outline; without it the trigger is a plain button. */
    headingLevel?: 2 | 3 | 4 | 5 | 6
  }>(),
  { type: 'single', collapsible: true, variant: 'bordered', headingLevel: undefined },
)

/** Open item: its `value` (`undefined` when none) with `type="single"`, the array of open values with `type="multiple"`. */
const model = defineModel<string | string[]>()

defineSlots<{
  /** Content of the item whose `value` equals the slot name; it stays in the document while closed, hidden until found, so the browser's find-in-page reaches it. */
  [itemValue: string]: () => unknown
}>()

const inline = computed(() => props.variant === 'inline')

const triggerClass = computed(() =>
  inline.value
    ? ['group inline-flex items-center gap-1 rounded-control text-body-sm text-ink-muted hover:text-ink data-[disabled]:pointer-events-none data-[disabled]:text-ink-disabled', touchTarget, focusRing]
    : ['group flex min-h-touch w-full items-center gap-3 rounded-control py-3 text-left text-ui font-semibold text-ink hover:text-accent-strong data-[disabled]:pointer-events-none data-[disabled]:text-ink-disabled', focusRing],
)

// Reka UI 2.11 sets an item's content id while rendering the content, after its trigger, and does
// not track it, so `aria-controls` stays empty until the trigger renders again. Changing an attribute
// after mount makes it render once more; drop this when Reka UI reports the id to the trigger itself.
const mounted = ref(false)
onMounted(() => (mounted.value = true))

const contentClass =
  'overflow-hidden motion-safe:data-[state=open]:animate-accordion-open motion-safe:data-[state=closed]:animate-accordion-close'
</script>

<template>
  <AccordionRoot
    v-model="model"
    :type="type"
    :collapsible="collapsible"
    :unmount-on-hide="false"
    :class="inline ? 'space-y-1' : 'border-y border-line divide-y divide-line'"
  >
    <ItemPrimitive
      v-for="item in items"
      :key="item.value"
      :value="item.value"
      :disabled="item.disabled"
    >
      <AccordionHeader
        :as="headingLevel ? `h${headingLevel}` : 'div'"
        :class="inline ? 'flex' : ''"
      >
        <AccordionTrigger
          :class="triggerClass"
          :data-mounted="mounted || undefined"
        >
          <ChevronRight
            v-if="inline"
            class="size-3.5 shrink-0 group-data-[state=open]:rotate-90 motion-safe:transition-transform"
            aria-hidden="true"
          />
          <span :class="inline ? '' : 'min-w-0 flex-1'">{{ item.label }}</span>
          <!-- The leading space keeps label and meta apart in the button's name; flex layout drops it. -->
          <span
            v-if="item.meta"
            :class="['font-normal text-ink-muted', inline ? 'ml-1' : 'shrink-0 text-body-sm']"
          >{{ ` ${item.meta}` }}</span>
          <ChevronDown
            v-if="!inline"
            class="size-4 shrink-0 text-ink-muted group-data-[state=open]:rotate-180 motion-safe:transition-transform"
            aria-hidden="true"
          />
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionContent :class="contentClass">
        <div :class="inline ? 'pt-2 text-body-sm' : 'pb-4 text-body'">
          <slot :name="item.value" />
        </div>
      </AccordionContent>
    </ItemPrimitive>
  </AccordionRoot>
</template>
