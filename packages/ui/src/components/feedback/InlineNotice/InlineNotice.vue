<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { focusRing, touchTarget } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

withDefaults(
  defineProps<{
    /** Text of the trailing action; the action is only rendered when this is set, so apps pass a translation. */
    actionLabel?: string
    /** Makes the action a link to this destination instead of a button. */
    actionHref?: string
    /** A title switches to a stacked layout: title, body and action each on their own line. */
    title?: string
    /** Background shade; `sunken` is the darker one, for notices placed on a muted surface. */
    tone?: 'muted' | 'sunken'
  }>(),
  { tone: 'muted' },
)

defineEmits<{
  /** Fires when the action is clicked, whether it renders as a link or a button; carries no payload. */
  action: []
}>()

defineSlots<{
  /** Notice text; the action follows it inline unless a `title` is set. */
  default?: () => unknown
}>()

const actionClasses = ['whitespace-nowrap font-bold text-ink underline underline-offset-2 hover:text-ink-muted', focusRing, touchTarget]
</script>

<template>
  <div
    role="status"
    :class="[
      'rounded-control border border-line px-3.5 py-3 text-body-sm text-ink-muted',
      tone === 'sunken' ? 'bg-surface-sunken' : 'bg-surface-muted',
    ]"
  >
    <p
      v-if="title"
      class="font-bold text-ink"
    >
      {{ title }}
    </p>
    <p v-if="title" class="mt-3"><slot /></p>
    <slot v-else />
    <template v-if="actionLabel">
      {{ ' ' }}
      <SmartLink
        v-if="actionHref"
        :href="actionHref"
        :class="[actionClasses, title ? 'mt-3 block w-fit' : '']"
        @click="$emit('action')"
      >{{ actionLabel }}</SmartLink>
      <button
        v-else
        type="button"
        :class="[actionClasses, title ? 'mt-3 block w-fit' : '']"
        @click="$emit('action')"
      >
        {{ actionLabel }}
      </button>
    </template>
  </div>
</template>
