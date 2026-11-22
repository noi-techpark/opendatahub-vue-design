<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { fontFamily, typeRoles } from 'virtual:foundations'
</script>

<template>
  <div class="font-mono text-body-sm text-ink-muted">
    font-sans: {{ fontFamily }}
  </div>
  <div
    role="list"
    class="mt-4 border-0 border-y border-solid border-line"
  >
    <div
      v-for="(role, index) in typeRoles"
      :key="role.role"
      role="listitem"
      :class="['grid gap-x-6 gap-y-1 py-3 md:grid-cols-[200px_1fr]', index ? 'border-0 border-t border-solid border-line' : '']"
    >
      <div>
        <div class="font-mono text-body-sm font-bold text-ink">
          text-{{ role.role }}
        </div>
        <div class="text-caption text-ink-muted">
          {{ role.size }}<template v-if="role.lineHeight"> / {{ role.lineHeight }}</template><template v-if="role.weight"> · {{ role.weight }}</template><template v-if="role.tracking"> · {{ role.tracking }}</template>
        </div>
      </div>
      <div :class="['min-w-0 break-words text-ink', `text-${role.role}`]">
        Open data for everyone
      </div>
    </div>
  </div>
</template>
