<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
// The places a cluster stands for, in the detail area. Part of MapView, not exported.
import { focusRing } from '../../../utils/classes'
import Button from '../../actions/Button/Button.vue'

export interface ClusterMember {
  id: string
  label: string
}

defineProps<{
  members: ClusterMember[]
  zoomLabel: string
  moreLabel: string
  /** Shown when the list holds only some of the places. */
  partial?: string
  more: boolean
  loading: boolean
  selected?: string
}>()

const emit = defineEmits<{ choose: [member: ClusterMember]; zoom: []; more: [] }>()
</script>

<template>
  <div class="flex flex-col gap-3">
    <ul
      v-if="members.length"
      class="-mx-1 max-h-64 divide-y divide-line overflow-auto"
    >
      <li
        v-for="member in members"
        :key="member.id"
      >
        <button
          type="button"
          :aria-pressed="selected === member.id"
          :class="[
            'block w-full rounded-inner px-2 py-2 text-left text-body hover:bg-surface-muted pointer-coarse:min-h-touch',
            selected === member.id ? 'bg-ink text-primary-on hover:bg-ink' : 'text-ink',
            focusRing,
          ]"
          @click="emit('choose', member)"
        >
          {{ member.label }}
        </button>
      </li>
    </ul>
    <p
      v-if="partial"
      class="text-body-sm text-ink-muted"
    >
      {{ partial }}
    </p>
    <div class="flex flex-wrap gap-2">
      <Button
        v-if="more"
        size="sm"
        :loading="loading"
        @click="emit('more')"
      >
        {{ moreLabel }}
      </Button>
      <Button
        size="sm"
        variant="primary"
        @click="emit('zoom')"
      >
        {{ zoomLabel }}
      </Button>
    </div>
  </div>
</template>
