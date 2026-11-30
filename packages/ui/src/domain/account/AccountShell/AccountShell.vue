<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronDown, PanelLeft } from '@lucide/vue'
import { computed, ref } from 'vue'
import type { Component } from 'vue'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import AccountNav from '../AccountNav/AccountNav.vue'
import type { AccountNavGroup } from '../AccountNav/AccountNav.vue'
import AppHeader from '../../../components/navigation/AppHeader/AppHeader.vue'
import type { HeaderUser, NavItem } from '../../../components/navigation/AppHeader/AppHeader.vue'
import Button from '../../../components/actions/Button/Button.vue'
import Drawer from '../../../components/overlays/Drawer/Drawer.vue'

const props = withDefaults(
  defineProps<{
    /** Wordmark text of the header; "/" stacks words on separate lines. */
    productName: string
    /** Signed-in person: drawn in the header avatar and at the top of the sidebar. */
    user: HeaderUser
    /** Under the user's name in the sidebar, e.g. "Basic access · Individual". */
    userSummary?: string
    /** Sidebar sections, passed through to `AccountNav`. */
    groups: AccountNavGroup[]
    /** Name of the section on screen; the label of the button that opens the sidebar below lg. */
    currentLabel: string
    /** Top-level links in the header bar, not the account sidebar. */
    navItems?: NavItem[]
    /** Unread count on the header bell; the bell itself needs the `notifications` slot. */
    notificationCount?: number
    /** Component for items and header links that carry `to`; defaults to the one given to `provideLinkComponent`. */
    linkAs?: string | Component
    /** Plain URL of the wordmark link. */
    homeHref?: string
    /** Router location of the wordmark; wins over `homeHref` and renders through `linkAs`. */
    homeTo?: string
    /** Plain URL of the avatar link, usually the account overview. */
    accountHref?: string
    /** Router location of the avatar; wins over `accountHref` and renders through `linkAs`. */
    accountTo?: string
    /** Accessible name of the header navigation; pass a translation. */
    navLabel?: string
    /** Label of the header's small-screen menu button; pass a translation. */
    menuLabel?: string
    /** Alt text of the logo mark in the header, which is also the name of its link; pass a translation. */
    logoAlt?: string
    /** Where the logo mark in the header leads, in the same tab; without it the logo is an image and not a link. */
    logoHref?: string
    /** Text of the link that jumps to the main content; pass a translation. */
    skipLabel?: string
    /** Prefix of the avatar link's accessible name; pass a translation. */
    accountLabel?: string
    /** Text of the sign-out entry; giving it turns the avatar into a menu with the profile link and this entry. Pass a translation. */
    signOutLabel?: string
    /** Text of the profile entry in the avatar menu; pass a translation. */
    profileLabel?: string
    /** Accessible name of the close icon of the two drawers, the header menu and the sidebar; pass a translation. */
    closeLabel?: string
    /** Accessible name of the header bell; pass a translation. */
    notificationsLabel?: string
    /** Word after the count in the bell's accessible name; pass a translation. */
    unreadLabel?: string
    /** Badge on the sidebar items that are not built yet; pass a translation. */
    laterLabel?: string
    /** Accessible name of the sidebar and the title of the drawer that holds it below lg; pass a translation. */
    sidebarLabel?: string
  }>(),
  {
    navItems: () => [],
    notificationCount: 0,
    homeHref: '/',
    accountHref: '/account',
    navLabel: 'Main',
    menuLabel: 'Menu',
    sidebarLabel: 'Account',
    skipLabel: 'Skip to content',
    closeLabel: 'Close',
  },
)

defineEmits<{
  /** Fires when the person picks the sign-out entry of the avatar menu; the menu exists only with `signOutLabel`. */
  signOut: []
}>()

defineSlots<{
  /** Beside the wordmark: the tag of a non-production environment, usually an `EnvironmentTag`. */
  environment?: () => unknown
  /** Between the header and the sidebar: notices that concern the whole app, each drawing its own gutters. */
  notices?: () => unknown
  /** Page content of the selected section, filling the width next to the sidebar, which stays flush with the left edge. */
  default?: () => unknown
  /** Extra controls in the header, e.g. a language switch; `placement` is `bar` in the top bar and `menu` in the small-screen menu. */
  'header-actions'?: (props: { placement: 'bar' | 'menu' }) => unknown
  /** Popover content opened by the header bell; the bell is drawn only when this slot is provided. */
  notifications?: () => unknown
  /** Bottom of the sidebar, e.g. a sign-out button; shown in the drawer too. */
  'nav-footer'?: () => unknown
}>()

// Matches Tailwind's `lg`. The sidebar mounts in one place only so its links are never duplicated
// between the fixed column and the drawer.
const isDesktop = useMediaQuery('(min-width: 1024px)')
const drawerOpen = ref(false)
const navUser = computed(() => ({ ...props.user, summary: props.userSummary }))

function closeOnNavigate(event: MouseEvent) {
  if ((event.target as HTMLElement).closest('a')) drawerOpen.value = false
}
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
      :link-as="linkAs"
      :home-href="homeHref"
      :home-to="homeTo"
      :nav-label="navLabel"
      :menu-label="menuLabel"
      :user="user"
      :notification-count="notificationCount"
      :account-href="accountHref"
      :account-to="accountTo"
      :logo-alt="logoAlt"
      :logo-href="logoHref"
      :account-label="accountLabel"
      :sign-out-label="signOutLabel"
      :profile-label="profileLabel"
      :close-label="closeLabel"
      @sign-out="$emit('signOut')"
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
      </template>
      <template
        v-if="$slots.notifications"
        #notifications
      >
        <slot name="notifications" />
      </template>
    </AppHeader>

    <slot name="notices" />

    <div class="flex min-h-0 w-full flex-1">
      <aside
        v-if="isDesktop"
        class="sticky top-[var(--odh-header-height,65px)] max-h-[calc(100dvh-var(--odh-header-height,65px))] w-[264px] shrink-0 self-stretch overflow-y-auto border-r border-line bg-surface-muted"
      >
        <AccountNav
          :groups="groups"
          :user="navUser"
          :label="sidebarLabel"
          :later-label="laterLabel"
          :link-as="linkAs"
        >
          <template
            v-if="$slots['nav-footer']"
            #footer
          >
            <slot name="nav-footer" />
          </template>
        </AccountNav>
      </aside>

      <div class="min-w-0 flex-1">
        <div
          v-if="!isDesktop"
          class="border-b border-line bg-surface-muted px-4 py-2.5 sm:px-6"
        >
          <Button
            variant="secondary"
            class="max-w-full pointer-coarse:min-h-touch"
            aria-haspopup="dialog"
            :aria-expanded="drawerOpen"
            @click="drawerOpen = true"
          >
            <template #leading>
              <PanelLeft
                class="size-4"
                aria-hidden="true"
              />
            </template>
            <span class="truncate">{{ currentLabel }}</span>
            <template #trailing>
              <ChevronDown
                class="size-4"
                aria-hidden="true"
              />
            </template>
          </Button>
        </div>
        <main
          id="main"
          tabindex="-1"
          class="px-4 py-6 outline-none sm:px-6 md:py-9 lg:px-10"
        >
          <slot />
        </main>
      </div>

      <Drawer
        v-if="!isDesktop"
        v-model:open="drawerOpen"
        :title="sidebarLabel"
        :close-label="closeLabel"
        side="left"
      >
        <div @click="closeOnNavigate">
          <AccountNav
            :groups="groups"
            :user="navUser"
            :label="sidebarLabel"
            :later-label="laterLabel"
            :link-as="linkAs"
          >
            <template
              v-if="$slots['nav-footer']"
              #footer
            >
              <slot name="nav-footer" />
            </template>
          </AccountNav>
        </div>
      </Drawer>
    </div>
  </div>
</template>
