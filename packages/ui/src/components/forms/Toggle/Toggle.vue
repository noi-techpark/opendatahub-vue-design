<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { focusRing, touchTarget } from '../../../utils/classes'

defineProps<{
  /** Accessible name; keep it as the setting's name even when a visible label sits next to it. */
  label: string
  /** Dims the switch and blocks interaction; the current state is preserved. */
  disabled?: boolean
}>()

/** On/off state; two-way bound with `v-model`, true when the switch is on. */
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <SwitchRoot
    v-model="model"
    :aria-label="label"
    :disabled="disabled"
    :class="[
      'inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-line px-0.5 transition-colors data-[state=checked]:bg-accent disabled:cursor-not-allowed disabled:opacity-50',
      focusRing,
      touchTarget,
    ]"
  >
    <SwitchThumb
      class="pointer-events-none block size-4 translate-x-0 rounded-full bg-surface shadow-[0_0_0_1px_rgb(var(--color-ink-subtle)/0.4)] transition-transform data-[state=checked]:translate-x-4 data-[state=checked]:shadow-none"
    />
  </SwitchRoot>
</template>
