<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ref, watch } from 'vue'
import { container } from '../../../utils/classes'
import Button from '../../actions/Button/Button.vue'
import Modal from '../../overlays/Modal/Modal.vue'
import Alert from '../Alert/Alert.vue'

const props = defineProps<{
  /** Whether the sign-in has ended; the parent owns this, the component only decides between dialog and banner. */
  open: boolean
  /** Heading of the dialog and of the banner; pass a translation. */
  title: string
  /** Explains that the sign-in ended and what to do; pass a translation. */
  message: string
  /** Label of the button that signs in again; pass a translation. */
  signInAgainLabel: string
  /** Label of the button that signs out instead; pass a translation. */
  signOutLabel: string
  /** Accessible name of the dialog's close button; pass a translation. */
  closeLabel?: string
  /** Why the last attempt to sign in again did not work; shown in the dialog and in the banner. */
  failure?: string
  /** Disables the sign-in button and shows its spinner while an attempt is running. */
  working?: boolean
}>()

defineEmits<{
  /** Fires when the person asks to sign in again. */
  signInAgain: []
  /** Fires when the person chooses to sign out instead. */
  signOut: []
}>()

// Escape, the close button and the overlay dismiss the dialog; the sign-in is still needed, so
// the prompt stays on the page as a banner until `open` turns false.
const dismissed = ref(false)

watch(
  () => props.open,
  (open) => {
    if (!open) dismissed.value = false
  },
)

function onOpenChange(open: boolean): void {
  if (!open) dismissed.value = true
}
</script>

<template>
  <Modal
    :open="open && !dismissed"
    :title="title"
    :description="message"
    :close-label="closeLabel"
    size="sm"
    @update:open="onOpenChange"
  >
    <Alert
      v-if="failure"
      tone="danger"
    >
      {{ failure }}
    </Alert>
    <template #footer>
      <Button
        variant="secondary"
        @click="$emit('signOut')"
      >
        {{ signOutLabel }}
      </Button>
      <Button
        variant="primary"
        :loading="working"
        @click="$emit('signInAgain')"
      >
        {{ signInAgainLabel }}
      </Button>
    </template>
  </Modal>

  <div
    v-if="open && dismissed"
    :class="[container, 'pt-4']"
    data-testid="session-expired"
  >
    <Alert
      tone="warning"
      :title="title"
    >
      <p>{{ message }}</p>
      <p
        v-if="failure"
        class="mt-2 font-bold"
      >
        {{ failure }}
      </p>
      <div class="mt-3 flex flex-wrap gap-3">
        <Button
          variant="primary"
          size="sm"
          :loading="working"
          @click="$emit('signInAgain')"
        >
          {{ signInAgainLabel }}
        </Button>
        <Button
          size="sm"
          @click="$emit('signOut')"
        >
          {{ signOutLabel }}
        </Button>
      </div>
    </Alert>
  </div>
</template>
