<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { KeyRound } from '@lucide/vue'

defineProps<{
  /** Token name chosen by its owner; long names wrap rather than truncate. */
  name: string
  /** Right-aligned secondary text, e.g. "expires 03.2027". */
  meta?: string
  /** `danger` colours the meta text red, for a token that has expired or is about to. */
  metaTone?: 'default' | 'danger'
  /** Line under the name for tokens close to expiry or unused for months. */
  warning?: string
}>()
</script>

<template>
  <div class="flex items-start justify-between gap-3">
    <div class="min-w-0">
      <div class="flex items-center gap-2 text-body font-bold">
        <KeyRound
          class="size-4 shrink-0"
          aria-hidden="true"
        />
        <span class="min-w-0 break-words">{{ name }}</span>
      </div>
      <p
        v-if="warning"
        class="mt-1 text-caption text-danger"
      >
        {{ warning }}
      </p>
    </div>
    <span
      v-if="meta"
      :class="['shrink-0 text-body', metaTone === 'danger' ? 'text-danger' : 'text-ink-muted']"
    >{{ meta }}</span>
  </div>
</template>
