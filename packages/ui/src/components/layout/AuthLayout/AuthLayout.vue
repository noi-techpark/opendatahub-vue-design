<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import logoSrc from '../../../assets/odh-logo.svg'

withDefaults(
  defineProps<{
    /** Page heading, rendered as the level 1 heading above the form. */
    title: string
    /** Alt text of the built-in logo; ignored when the `logo` slot is used. Pass a translation or the brand name. */
    logoAlt?: string
  }>(),
  { logoAlt: 'Open Data Hub' },
)

defineSlots<{
  /** Replaces the built-in Open Data Hub logo above the title. */
  logo?: () => unknown
  /** Form or sign-in options, stacked vertically with even spacing. */
  default?: () => unknown
  /** Centred line under the form, such as a link to sign up or reset a password; omitted when empty. */
  footer?: () => unknown
}>()
</script>

<template>
  <main class="flex min-h-dvh items-start justify-center bg-surface sm:bg-surface-muted sm:px-4 sm:py-10">
    <div
      class="w-full max-w-[460px] bg-surface px-5 py-8 sm:rounded-control sm:border sm:border-line sm:px-9 sm:py-9"
    >
      <slot name="logo">
        <img
          :src="logoSrc"
          :alt="logoAlt"
          width="35"
          height="35"
          class="mb-5"
        >
      </slot>
      <h1 class="mb-[18px] text-title-lg">
        {{ title }}
      </h1>
      <div class="flex flex-col gap-[18px]">
        <slot />
      </div>
      <p
        v-if="$slots.footer"
        class="mt-[18px] text-center text-body"
      >
        <slot name="footer" />
      </p>
    </div>
  </main>
</template>
