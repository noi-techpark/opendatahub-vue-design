<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import Button from '../../actions/Button/Button.vue'
import type { HeaderUser, NavItem } from '../../navigation/AppHeader/AppHeader.vue'
import AppShell from '../AppShell/AppShell.vue'

export interface SiteShellLink {
  /** Visible text; pass a translation. */
  label: string
  /** Destination. A link without one is drawn as a button that emits the matching event instead. */
  href?: string
}

withDefaults(
  defineProps<{
    /** Words separated by "/" are stacked on separate lines in the wordmark; pass a translation. */
    productName: string
    /** Primary links of the header, inline from `md` and in the menu drawer below. */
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
    /** Signed-in person: the avatar becomes the account link and Log in and Register disappear. */
    user?: HeaderUser
    /** Target of the avatar link. */
    accountHref?: string
    /** Prefix of the avatar link's accessible name; pass a translation. */
    accountLabel?: string
    /** Text of the sign-out entry; giving it turns the avatar into a menu with the profile link and this entry. Pass a translation. */
    signOutLabel?: string
    /** Text of the profile entry in the avatar menu; pass a translation. */
    profileLabel?: string
    /** Accessible name of the close icon of the small-screen menu drawer; pass a translation. */
    closeLabel?: string
    /** Unread total on the bell; hidden at 0. */
    notificationCount?: number
    /** Accessible name of the bell; pass a translation. */
    notificationsLabel?: string
    /** Word after the count in the bell's accessible name; pass a translation. */
    unreadLabel?: string
    /** The link to the organisation's own site, drawn as muted text with an arrow ("opendatahub.com ↗"). */
    externalLink?: SiteShellLink
    /** The "Send a request" button; omitted when not given. */
    requestLink?: SiteShellLink
    /** "Log in", for an anonymous visitor. */
    signInLink?: SiteShellLink
    /** "Register", for an anonymous visitor. */
    registerLink?: SiteShellLink
  }>(),
  { navItems: () => [] },
)

defineEmits<{
  /** The "Log in" button was pressed and has no `href`. */
  signIn: []
  /** The "Register" button was pressed and has no `href`. */
  register: []
  /** Fires when the person picks the sign-out entry of the avatar menu; the menu exists only with `signOutLabel`. */
  signOut: []
}>()

defineSlots<{
  /** Beside the wordmark: the tag of a non-production environment, usually an `EnvironmentTag`. */
  environment?: () => unknown
  /** Controls placed before the standard ones, such as a language switch; rendered twice, so the content must work in both places. */
  'header-actions'?: (props: { placement: 'bar' | 'menu' }) => unknown
  /** Content of the popover opened by the bell; the bell is drawn only for a signed-in `user` and when this slot is provided. */
  notifications?: () => unknown
  /** Between the header and the page: notices that concern the whole app. */
  notices?: () => unknown
  /** The page, in a full-width `<main id="main">`; each page chooses its own width. */
  default?: () => unknown
  /** After the page, usually a `SiteFooter`. */
  footer?: () => unknown
}>()
</script>

<template>
  <AppShell
    :product-name="productName"
    :nav-items="navItems"
    :home-href="homeHref"
    :logo-alt="logoAlt"
    :menu-label="menuLabel"
    :nav-label="navLabel"
    :skip-label="skipLabel"
    :user="user"
    :account-href="accountHref"
    :account-label="accountLabel"
    :sign-out-label="signOutLabel"
    :profile-label="profileLabel"
    :close-label="closeLabel"
    @sign-out="$emit('signOut')"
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
    <template #actions="{ placement }">
      <slot
        name="header-actions"
        :placement="placement"
      />
      <template v-if="placement === 'bar'">
        <a
          v-if="externalLink?.href"
          :href="externalLink.href"
          class="text-ui text-ink-muted hover:text-ink"
        >{{ externalLink.label }}</a>
        <Button
          v-if="requestLink"
          variant="ghost"
          :href="requestLink.href"
        >
          {{ requestLink.label }}
        </Button>
        <template v-if="!user">
          <Button
            v-if="signInLink"
            variant="ghost"
            :href="signInLink.href"
            @click="signInLink.href ? undefined : $emit('signIn')"
          >
            {{ signInLink.label }}
          </Button>
          <Button
            v-if="registerLink"
            variant="primary"
            :href="registerLink.href"
            @click="registerLink.href ? undefined : $emit('register')"
          >
            {{ registerLink.label }}
          </Button>
        </template>
      </template>
      <template v-else>
        <Button
          v-if="requestLink"
          variant="ghost"
          block
          :href="requestLink.href"
        >
          {{ requestLink.label }}
        </Button>
        <template v-if="!user">
          <Button
            v-if="signInLink"
            variant="ghost"
            block
            :href="signInLink.href"
            @click="signInLink.href ? undefined : $emit('signIn')"
          >
            {{ signInLink.label }}
          </Button>
          <Button
            v-if="registerLink"
            variant="primary"
            size="lg"
            block
            :href="registerLink.href"
            @click="registerLink.href ? undefined : $emit('register')"
          >
            {{ registerLink.label }}
          </Button>
        </template>
        <a
          v-if="externalLink?.href"
          :href="externalLink.href"
          class="mt-2 flex min-h-touch items-center text-ui text-ink-muted"
        >{{ externalLink.label }}</a>
      </template>
    </template>
    <template
      v-if="$slots.notifications"
      #notifications
    >
      <slot name="notifications" />
    </template>
    <template
      v-if="$slots.notices"
      #notices
    >
      <slot name="notices" />
    </template>
    <slot />
    <template
      v-if="$slots.footer"
      #footer
    >
      <slot name="footer" />
    </template>
  </AppShell>
</template>
