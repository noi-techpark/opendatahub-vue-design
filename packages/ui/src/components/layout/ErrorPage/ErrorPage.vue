<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { container } from '../../../utils/classes'
import Button from '../../actions/Button/Button.vue'
import PageHeader from '../PageHeader/PageHeader.vue'

withDefaults(
  defineProps<{
    /** Page heading; pass a translation. */
    title: string
    /** Says what happened and what to do next; pass a translation. */
    description?: string
    /** Text of the button that tries again; pass a translation. */
    retryLabel: string
    /** Text of the link back to the start page; pass a translation. */
    homeLabel: string
    /** Target of the link back to the start page. */
    homeHref?: string
  }>(),
  { homeHref: '/' },
)

defineEmits<{
  /** Fires when the person asks to try again. */
  retry: []
}>()
</script>

<template>
  <div
    :class="[container, 'flex flex-col gap-6 py-10']"
    role="alert"
  >
    <PageHeader
      :title="title"
      :description="description"
    />
    <div class="flex flex-wrap gap-3">
      <Button
        variant="primary"
        @click="$emit('retry')"
      >
        {{ retryLabel }}
      </Button>
      <Button :href="homeHref">
        {{ homeLabel }}
      </Button>
    </div>
  </div>
</template>
