<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import AppHeader from '../../navigation/AppHeader/AppHeader.vue'
import type { HeaderUser, NavItem } from '../../navigation/AppHeader/AppHeader.vue'

withDefaults(
  defineProps<{
    /** Words separated by "/" are stacked on separate lines in the wordmark; pass a translation. */
    productName: string
    /** Primary links of the header, passed on to `AppHeader`. */
    navItems?: NavItem[]
    /** Target of the wordmark link. */
    homeHref?: string
    /** Alt text of the logo mark in the header; pass a translation. */
    logoAlt?: string
    /** Name of the small-screen menu button; pass a translation. */
    menuLabel?: string
    /** Accessible name of the header's navigation landmark; pass a translation. */
    navLabel?: string
    /** Text of the link that jumps to the main content; pass a translation. */
    skipLabel?: string
    /** Signed-in person: shows the avatar as the account link, and the bell when `notifications` is provided. */
    user?: HeaderUser
    /** Target of the avatar link. */
    accountHref?: string
    /** Prefix of the avatar link's accessible name; pass a translation. */
    accountLabel?: string
    /** Unread total on the bell; hidden at 0. */
    notificationCount?: number
    /** Accessible name of the bell; pass a translation. */
    notificationsLabel?: string
    /** Word after the count in the bell's accessible name; pass a translation. */
    unreadLabel?: string
  }>(),
  { navItems: () => [], skipLabel: 'Skip to content' },
)

defineSlots<{
  /** Beside the wordmark: the tag of a non-production environment, usually an `EnvironmentTag`. */
  environment?: () => unknown
  /** Header controls such as the language switch and the user menu; rendered twice, so the content must work in both places. */
  actions?: (props: {
    /** `bar` is the header on large screens, `menu` the stacked list in the small-screen drawer. */
    placement: 'bar' | 'menu'
  }) => unknown
  /** Content of the popover opened by the bell; the bell is drawn only for a signed-in `user` and when this slot is provided. */
  notifications?: () => unknown
  /** Between the header and the page: notices that concern the whole app, each drawing its own gutters. */
  notices?: () => unknown
  /** The page; it sits in `<main id="main">`, which the skip link targets. */
  default?: () => unknown
  /** After the page, usually a `SiteFooter`. */
  footer?: () => unknown
}>()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-surface text-ink">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2"
    >
      {{ skipLabel }}
    </a>
    <AppHeader
      :product-name="productName"
      :nav-items="navItems"
      :home-href="homeHref"
      :logo-alt="logoAlt"
      :menu-label="menuLabel"
      :nav-label="navLabel"
      :user="user"
      :account-href="accountHref"
      :account-label="accountLabel"
      :notification-count="notificationCount"
      :notifications-label="notificationsLabel"
      :unread-label="unreadLabel"
    >
      <template
        v-if="$slots.environment"
        #environment
      >
        <slot name="environment" />
      </template>
      <template
        v-if="$slots.notifications"
        #notifications
      >
        <slot name="notifications" />
      </template>
      <template
        v-if="$slots.actions"
        #actions="{ placement }"
      >
        <slot
          name="actions"
          :placement="placement"
        />
      </template>
    </AppHeader>
    <slot name="notices" />
    <main
      id="main"
      tabindex="-1"
      class="flex-1 outline-none"
    >
      <slot />
    </main>
    <slot name="footer" />
  </div>
</template>
