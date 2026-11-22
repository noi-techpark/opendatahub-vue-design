<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Check } from '@lucide/vue'

defineProps<{
  /** Heading above the list, e.g. "This token can". */
  title: string
  /** One granted permission per entry, each drawn with a check mark; texts must be unique. */
  items: string[]
}>()
</script>

<template>
  <section>
    <h3 class="text-body font-bold">
      {{ title }}
    </h3>
    <ul class="mt-2.5 grid gap-x-6 gap-y-2 text-body sm:grid-cols-2">
      <li
        v-for="item in items"
        :key="item"
        class="flex items-start gap-2"
      >
        <Check
          class="mt-[3px] size-3.5 shrink-0"
          :stroke-width="2.5"
          aria-hidden="true"
        />
        {{ item }}
      </li>
    </ul>
  </section>
</template>
