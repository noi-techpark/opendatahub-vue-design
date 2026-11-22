<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'
import { ref } from 'vue'
import TextInput from '../TextInput/TextInput.vue'
import IconButton from '../../actions/IconButton/IconButton.vue'

defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    /** Draws the error border and sets `aria-invalid`; pair it with a `FormField` error message. */
    invalid?: boolean
    /** Accessible name of the reveal button while the password is hidden; pass a translation. */
    showLabel?: string
    /** Accessible name of the reveal button while the password is visible; pass a translation. */
    hideLabel?: string
  }>(),
  { showLabel: 'Show password', hideLabel: 'Hide password' },
)

/** Password text; the reveal toggle changes only how it is displayed, not the value. */
const model = defineModel<string>({ default: '' })
const revealed = ref(false)
</script>

<template>
  <div class="relative w-full min-w-0">
    <TextInput
      v-model="model"
      v-bind="$attrs"
      :type="revealed ? 'text' : 'password'"
      size="lg"
      :invalid="invalid"
      class="pr-12"
    />
    <span class="absolute right-1.5 top-1/2 -translate-y-1/2 text-ink-muted">
      <IconButton
        :label="revealed ? hideLabel : showLabel"
        size="md"
        @click="revealed = !revealed"
      >
        <component
          :is="revealed ? EyeOff : Eye"
          class="size-5"
          aria-hidden="true"
        />
      </IconButton>
    </span>
  </div>
</template>
