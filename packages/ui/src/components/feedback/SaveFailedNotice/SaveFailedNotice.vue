<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { container } from '../../../utils/classes'
import Alert from '../Alert/Alert.vue'
import Button from '../../actions/Button/Button.vue'

defineProps<{
  /** What did not work and what it means for the person; pass a translation. */
  message: string
  /** Label of the button that tries the save again; pass a translation. */
  retryLabel: string
}>()

defineEmits<{
  /** Fires when the person asks to try the save again. */
  retry: []
}>()
</script>

<template>
  <div :class="[container, 'pt-4']">
    <Alert tone="warning">
      <p>{{ message }}</p>
      <div class="mt-3">
        <Button
          size="sm"
          @click="$emit('retry')"
        >
          {{ retryLabel }}
        </Button>
      </div>
    </Alert>
  </div>
</template>
