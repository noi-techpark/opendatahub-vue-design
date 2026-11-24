<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { KeyRound, TriangleAlert } from '@lucide/vue'
import Button from '../../../components/actions/Button/Button.vue'
import CopyButton from '../../../components/actions/CopyButton/CopyButton.vue'
import Modal from '../../../components/overlays/Modal/Modal.vue'
import Tag from '../../../components/data-display/Tag/Tag.vue'
import type { TagTone } from '../../../components/data-display/Tag/Tag.vue'

withDefaults(
  defineProps<{
    /** The secret; it exists only in this view, which is why the dialog warns about it. */
    value: string
    /** Token name chosen by the user, shown under the secret. */
    name: string
    /** Access level granted to the token, shown as a tag. */
    permission: string
    /** Colour of the permission tag; use a warning or danger tone for broad access. */
    permissionTone?: TagTone
    /** Expiry date already formatted for the locale. */
    expires: string
    /** Dialog heading; pass a translation. */
    title?: string
    /** Bold first sentence of the warning, urging the user to copy now; pass a translation. */
    warningLead?: string
    /** Rest of the warning, explaining that the value is not stored; pass a translation. */
    warning?: string
    /** Caption above the token name; pass a translation. */
    nameLabel?: string
    /** Caption above the permission tag; pass a translation. */
    permissionLabel?: string
    /** Caption above the expiry date; pass a translation. */
    expiresLabel?: string
    /** Text of the button that closes the dialog; pass a translation. */
    doneLabel?: string
    /** Accessible name of the dialog's close icon; pass a translation. */
    closeLabel?: string
    /** Text of the copy button before it is pressed; pass a translation. */
    copyLabel?: string
    /** Text the copy button shows for a moment after the token reached the clipboard; pass a translation. */
    copiedLabel?: string
    /** Text the copy button shows when the clipboard refused the token; pass a translation. */
    copyFailedLabel?: string
  }>(),
  {
    permissionTone: 'dark',
    title: 'Save your token',
    warningLead: 'Copy it now. This is the only time it is shown.',
    warning: 'Open Data Hub does not store the value; if you lose it, revoke the token and create a new one.',
    nameLabel: 'Name',
    permissionLabel: 'Permissions',
    expiresLabel: 'Expires',
    doneLabel: 'Done',
    closeLabel: 'Close',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    copyFailedLabel: 'Copy failed',
  },
)

defineEmits<{
  /** Fires after the clipboard accepted the token; payload is the token value. */
  copy: [value: string]
  /** Fires when the clipboard refused the token or is unavailable, so the host can tell the user to select it by hand; payload is the token value. */
  'copy-failed': [value: string]
  /** Fires when the Done button is pressed, after the dialog has been closed; not on Escape or overlay dismissal. */
  done: []
}>()

/** Whether the dialog is shown; the Done button, Escape and the overlay set it to `false`. */
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <Modal
    v-model:open="open"
    :title="title"
    :close-label="closeLabel"
  >
    <template #icon>
      <KeyRound />
    </template>
    <div class="flex items-start gap-3 rounded-control bg-warning-soft p-3.5 text-body text-warning">
      <TriangleAlert
        class="mt-0.5 size-5 shrink-0"
        aria-hidden="true"
      />
      <p>
        <strong>{{ warningLead }}</strong>
        {{ ' ' }}{{ warning }}
      </p>
    </div>
    <div class="mt-4 flex gap-2">
      <output class="flex min-h-10 min-w-0 flex-1 items-center break-all rounded-control bg-surface-muted px-3 py-2 font-mono text-body-sm">{{ value }}</output>
      <CopyButton
        :value="value"
        :label="copyLabel"
        :copied-label="copiedLabel"
        :failed-label="copyFailedLabel"
        @copy="$emit('copy', $event)"
        @copy-failed="$emit('copy-failed', $event)"
      />
    </div>
    <dl class="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-body">
      <div>
        <dt class="text-ink-muted">
          {{ nameLabel }}
        </dt>
        <dd class="mt-1.5 font-bold">
          {{ name }}
        </dd>
      </div>
      <div>
        <dt class="text-ink-muted">
          {{ permissionLabel }}
        </dt>
        <dd class="mt-1.5">
          <Tag :tone="permissionTone">
            {{ permission }}
          </Tag>
        </dd>
      </div>
      <div>
        <dt class="text-ink-muted">
          {{ expiresLabel }}
        </dt>
        <dd class="mt-1.5">
          {{ expires }}
        </dd>
      </div>
    </dl>
    <template #footer>
      <Button
        size="lg"
        @click="open = false; $emit('done')"
      >
        {{ doneLabel }}
      </Button>
    </template>
  </Modal>
</template>
