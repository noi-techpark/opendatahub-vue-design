<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import Button from '../../../components/actions/Button/Button.vue'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'
import Checkbox from '../../../components/forms/Checkbox/Checkbox.vue'
import ChoiceChip from '../../../components/forms/ChoiceChip/ChoiceChip.vue'

export interface NotificationChoice {
  /** Value stored in `selected`; also the suffix of the `detail-<id>` slot. */
  id: string
  /** Checkbox label naming the notification type. */
  label: string
  /** Helper text under the label, linked to the checkbox as its description. */
  description: string
  /** Unticks the choice and blocks it, e.g. for an archived dataset; give `disabledReason` to say why. */
  disabled?: boolean
  /** Why a choice cannot be picked; shown as its description and as a tooltip. */
  disabledReason?: string
  /** Draws a divider above the choice, to set apart the one that needs extra input. */
  separated?: boolean
}

export interface DeliveryChoice {
  /** Value stored in the `delivery` model. */
  id: string
  /** Channel name drawn on the chip, e.g. "Email". */
  label: string
}

withDefaults(
  defineProps<{
    /** Notification types offered as checkboxes; the `selected` model holds the ticked ids. */
    choices: NotificationChoice[]
    /** Delivery channels offered as chips (e.g. email); the group is hidden when empty. */
    deliveries?: DeliveryChoice[]
    /** Heading of the chooser; pass a translation. */
    title?: string
    /** Explanation under the heading, including the bookmark requirement; pass a translation. */
    intro?: string
    /** Legend of the delivery chips; pass a translation. */
    deliveryLabel?: string
    /** Text of the save button; pass a translation. */
    saveLabel?: string
    /** Text of the link to the account-wide settings; pass a translation. */
    manageLabel?: string
    /** Target of the account-wide settings link. */
    manageHref?: string
  }>(),
  {
    deliveries: () => [],
    title: 'Notify me about this dataset',
    intro: 'Pick one or more. Only bookmarked datasets send notifications.',
    deliveryLabel: 'Send to',
    saveLabel: 'Save notifications',
    manageLabel: 'Manage all in your account',
    manageHref: '/account/notifications?tab=settings',
  },
)

defineEmits<{
  /** Fires when the save button is clicked; the chosen ids are in the `selected` and `delivery` models, so the host persists them. */
  save: []
}>()

defineSlots<{
  /** Extra input for one choice, named `detail-<id>`: a duration, a threshold. */
  [detail: `detail-${string}`]: () => unknown
}>()

/** Ids of the ticked choices; disabled choices are shown unticked whatever is stored here. */
const selected = defineModel<string[]>('selected', { default: () => [] })
/** Ids of the active delivery channels. */
const delivery = defineModel<string[]>('delivery', { default: () => [] })

function toggle(list: string[], id: string, on: boolean) {
  return on ? [...new Set([...list, id])] : list.filter((item) => item !== id)
}
</script>

<template>
  <div>
    <h2 class="text-title-sm">
      {{ title }}
    </h2>
    <p class="mt-1.5 text-body-sm text-ink-muted">
      {{ intro }}
    </p>
    <ul class="mt-4 flex flex-col gap-3.5">
      <li
        v-for="choice in choices"
        :key="choice.id"
        :class="choice.separated ? 'border-t border-line pt-4' : ''"
        :title="choice.disabled ? choice.disabledReason : undefined"
      >
        <Checkbox
          :model-value="selected.includes(choice.id) && !choice.disabled"
          :disabled="choice.disabled"
          :description="choice.disabled && choice.disabledReason ? choice.disabledReason : choice.description"
          @update:model-value="(on) => (selected = toggle(selected, choice.id, on))"
        >
          {{ choice.label }}
        </Checkbox>
        <div
          v-if="$slots[`detail-${choice.id}`] && !choice.disabled"
          class="ml-[26px] mt-2 flex flex-wrap items-center gap-2"
        >
          <slot :name="`detail-${choice.id}`" />
        </div>
      </li>
    </ul>
    <fieldset
      v-if="deliveries.length"
      class="mt-5 flex flex-wrap items-center justify-between gap-3"
    >
      <legend class="sr-only">
        {{ deliveryLabel }}
      </legend>
      <span
        class="text-body text-ink-muted"
        aria-hidden="true"
      >{{ deliveryLabel }}</span>
      <span class="flex gap-2">
        <ChoiceChip
          v-for="option in deliveries"
          :key="option.id"
          :selected="delivery.includes(option.id)"
          @update:selected="(on) => (delivery = toggle(delivery, option.id, on))"
        >
          {{ option.label }}
        </ChoiceChip>
      </span>
    </fieldset>
    <div class="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <Button
        variant="primary"
        @click="$emit('save')"
      >
        {{ saveLabel }}
      </Button>
      <SmartLink
        :href="manageHref"
        class="text-body font-bold underline underline-offset-2 hover:text-ink-muted"
      >{{ manageLabel }}</SmartLink>
    </div>
  </div>
</template>
