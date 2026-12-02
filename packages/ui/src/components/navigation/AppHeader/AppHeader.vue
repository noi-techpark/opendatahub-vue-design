<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { Bell, Menu } from '@lucide/vue'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui'
import { computed, ref } from 'vue'
import type { Component } from 'vue'
import logoSrc from '../../../assets/odh-logo.svg'
import { containerPadding, focusRing } from '../../../utils/classes'
import { useLinkComponent } from '../../../utils/link'
import Avatar from '../../data-display/Avatar/Avatar.vue'
import Drawer from '../../overlays/Drawer/Drawer.vue'
import IconButton from '../../actions/IconButton/IconButton.vue'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface HeaderUser {
  /** Full name, used in the avatar link's accessible name. */
  name: string
  /** Letters shown in the avatar, usually one or two. */
  initials: string
}

export interface NavItem {
  /** Link text; also the item's key, so keep labels unique. */
  label: string
  /** Plain URL, rendered as a normal anchor; ignored when `to` is set. */
  href?: string
  /** Router location, rendered through `linkAs` instead of an anchor. */
  to?: string | Record<string, unknown>
  /** Marks the page being viewed with `aria-current` and an accent underline. */
  current?: boolean
}

const props = withDefaults(
  defineProps<{
    /** Words separated by "/" are stacked on separate lines in the wordmark. */
    productName: string
    /** Primary links: inline from `md` up and inside the menu drawer below; the bar shows no navigation when empty. */
    navItems?: NavItem[]
    /** Component for links that carry `to`; defaults to the one given to `provideLinkComponent`. */
    linkAs?: string | Component
    /** Target of the wordmark link; use `homeTo` instead for client-side routing. */
    homeHref?: string
    /** Router location for the wordmark; takes precedence over `homeHref` and renders through `linkAs`. */
    homeTo?: string
    /** Alt text of the logo mark at the right edge, which is also the name of its link; pass a translation. */
    logoAlt?: string
    /** Where the logo mark at the right edge leads, in the same tab; the library has no default, so without it the logo is an image and not a link. */
    logoHref?: string
    /** Name of the small-screen menu button and the title of the drawer it opens; pass a translation. */
    menuLabel?: string
    /** Accessible name of the navigation landmark, used for both the bar and the drawer copy; pass a translation. */
    navLabel?: string
    /** Signed-in state: shows the notifications bell and the avatar, which stay visible on small screens. */
    user?: HeaderUser
    /** Unread total shown as a badge on the bell and added to its accessible name; hidden at 0. */
    notificationCount?: number
    /** Accessible name of the bell button; pass a translation. */
    notificationsLabel?: string
    /** Word after the count in the bell's accessible name ("3 unread"); pass a translation. */
    unreadLabel?: string
    /** Target of the avatar link; use `accountTo` instead for client-side routing. */
    accountHref?: string
    /** Router location for the avatar; takes precedence over `accountHref` and renders through `linkAs`. */
    accountTo?: string
    /** Prefix of the avatar link's accessible name, announced as "prefix: user name"; pass a translation. */
    accountLabel?: string
    /** Text of the sign-out entry. Giving it turns the avatar into a menu with the profile link and this entry, and enables `signOut`; without it the avatar stays a plain link. Pass a translation. */
    signOutLabel?: string
    /** Text of the profile entry in the avatar menu, which links to `accountHref` or `accountTo`; pass a translation. */
    profileLabel?: string
    /** Accessible name of the close icon of the small-screen menu drawer; pass a translation. */
    closeLabel?: string
  }>(),
  {
    navItems: () => [],
    homeHref: '/',
    logoAlt: 'Open Data Hub',
    menuLabel: 'Menu',
    navLabel: 'Main',
    notificationCount: 0,
    notificationsLabel: 'Notifications',
    unreadLabel: 'unread',
    accountHref: '/account',
    accountLabel: 'Account',
    profileLabel: 'Profile',
    closeLabel: 'Close',
  },
)

defineSlots<{
  /** Header buttons such as a language switcher or sign-in; rendered twice, so the content must work in both places. */
  actions?: (props: {
    /** `bar` is the header itself (large screens only); `menu` is the stacked list in the small-screen drawer. */
    placement: 'bar' | 'menu'
  }) => unknown
  /** Content of the popover opened by the bell; the bell is drawn only when it is provided. */
  notifications?: () => unknown
  /** Beside the wordmark, outside its link: the environment tag of a non-production deployment. */
  environment?: () => unknown
}>()

// The link is as tall as the bar, so the label is centred in it and the underline, drawn on the
// bar's bottom edge, takes no room from the label. The ring is inset for the same reason.
const navLinkBase =
  "relative flex items-center px-1.5 no-underline text-body-lg text-ink after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"

const emit = defineEmits<{
  /** Fires when the person picks the sign-out entry of the avatar menu; the menu exists only with `signOutLabel`. */
  signOut: []
}>()

const menuItemClasses =
  'flex min-h-9 cursor-pointer select-none items-center rounded-inner px-3 text-body text-ink outline-none pointer-coarse:min-h-touch data-[highlighted]:bg-surface-muted'

const injectedLink = useLinkComponent()
const routedLink = computed(() => props.linkAs ?? injectedLink ?? 'a')
const menuOpen = ref(false)
const wordmarkLines = computed(() => props.productName.split('/').map((line) => line.trim()))

function linkAttrs(item: NavItem) {
  return {
    ...(item.to !== undefined ? { to: item.to } : { href: item.href }),
    'aria-current': item.current ? 'page' : undefined,
    onClick: () => {
      menuOpen.value = false
    },
  }
}
</script>

<template>
  <header
    data-odh-header
    class="sticky top-0 z-30 border-b border-line bg-surface"
  >
    <div :class="[containerPadding, 'flex h-16 w-full items-center gap-3']">
      <component
        :is="homeTo ? routedLink : SmartLink"
        v-bind="homeTo ? { to: homeTo } : { href: homeHref }"
        :class="[
          'inline-block shrink-0 rounded-[2px] border-2 border-primary px-2 py-1 no-underline text-ui font-bold uppercase leading-[15px] tracking-[0.15px] text-primary',
          focusRing,
        ]"
      >
        <span
          v-for="line in wordmarkLines"
          :key="line"
          class="block"
        >{{ line }}</span>
      </component>
      <slot name="environment" />

      <nav
        v-if="navItems.length"
        :aria-label="navLabel"
        class="ml-6 hidden self-stretch md:flex"
      >
        <ul class="flex gap-3">
          <li
            v-for="item in navItems"
            :key="item.label"
            class="flex"
          >
            <component
              :is="item.to !== undefined ? routedLink : SmartLink"
              v-bind="linkAttrs(item)"
              :class="[
                navLinkBase,
                item.current ? 'font-bold after:bg-accent' : 'hover:after:bg-line-strong',
              ]"
            >
              {{ item.label }}
            </component>
          </li>
        </ul>
      </nav>

      <div class="ml-auto flex items-center gap-3">
        <div class="hidden items-center gap-3 lg:flex">
          <slot
            name="actions"
            placement="bar"
          />
        </div>
        <template v-if="user">
          <PopoverRoot v-if="$slots.notifications">
            <PopoverTrigger as-child>
              <IconButton
                :label="notificationCount > 0 ? `${notificationsLabel}, ${notificationCount} ${unreadLabel}` : notificationsLabel"
                size="md"
                class="!size-10"
              >
                <Bell
                  class="size-5"
                  aria-hidden="true"
                />
                <span
                  v-if="notificationCount > 0"
                  class="absolute right-0.5 top-0.5 flex size-[18px] items-center justify-center rounded-full bg-ink text-tag font-bold leading-none tracking-normal text-primary-on"
                  aria-hidden="true"
                >{{ notificationCount }}</span>
              </IconButton>
            </PopoverTrigger>
            <PopoverPortal>
              <PopoverContent
                align="end"
                :side-offset="6"
                :collision-padding="16"
                class="z-50 max-h-[calc(100dvh-96px)] w-[min(380px,calc(100vw-32px))] overflow-y-auto rounded-control border border-line-strong bg-surface shadow-[0_8px_24px_rgb(var(--color-ink)/0.14)]"
              >
                <slot name="notifications" />
              </PopoverContent>
            </PopoverPortal>
          </PopoverRoot>
          <DropdownMenuRoot
            v-if="signOutLabel"
            :modal="false"
          >
            <DropdownMenuTrigger :class="['rounded-full', focusRing]">
              <Avatar
                :initials="user.initials"
                size="sm"
              />
              <span class="sr-only">{{ accountLabel }}: {{ user.name }}</span>
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent
                align="end"
                :side-offset="6"
                :collision-padding="16"
                class="z-50 min-w-[200px] rounded-control border border-line-strong bg-surface p-1 text-body shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
              >
                <DropdownMenuLabel class="truncate px-3 py-1.5 text-body font-bold">
                  {{ user.name }}
                </DropdownMenuLabel>
                <DropdownMenuSeparator class="-mx-1 my-1 h-px bg-line" />
                <DropdownMenuItem
                  as-child
                  :class="menuItemClasses"
                >
                  <component
                    :is="accountTo ? routedLink : SmartLink"
                    v-bind="accountTo ? { to: accountTo } : { href: accountHref }"
                  >
                    {{ profileLabel }}
                  </component>
                </DropdownMenuItem>
                <DropdownMenuItem
                  :class="menuItemClasses"
                  @select="emit('signOut')"
                >
                  {{ signOutLabel }}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenuRoot>
          <component
            :is="accountTo ? routedLink : SmartLink"
            v-else
            v-bind="accountTo ? { to: accountTo } : { href: accountHref }"
            :class="['rounded-full', focusRing]"
          >
            <Avatar
              :initials="user.initials"
              size="sm"
            />
            <span class="sr-only">{{ accountLabel }}: {{ user.name }}</span>
          </component>
        </template>
        <span
          class="hidden h-9 w-px bg-ink lg:block"
          aria-hidden="true"
        />
        <IconButton
          :label="menuLabel"
          size="md"
          class="lg:hidden"
          aria-haspopup="dialog"
          :aria-expanded="menuOpen"
          @click="menuOpen = true"
        >
          <Menu
            class="size-5"
            aria-hidden="true"
          />
        </IconButton>
        <SmartLink
          v-if="logoHref"
          :href="logoHref"
          :class="['shrink-0 rounded-[2px]', focusRing]"
        >
          <img
            :src="logoSrc"
            :alt="logoAlt"
            width="35"
            height="35"
          >
        </SmartLink>
        <img
          v-else
          :src="logoSrc"
          :alt="logoAlt"
          width="35"
          height="35"
          class="shrink-0"
        >
      </div>

      <Drawer
        v-model:open="menuOpen"
        :title="menuLabel"
        :close-label="closeLabel"
        side="right"
      >
        <nav
          v-if="navItems.length"
          :aria-label="navLabel"
          class="border-b border-line p-4 md:hidden"
        >
          <ul class="flex flex-col gap-1">
            <li
              v-for="item in navItems"
              :key="item.label"
            >
              <component
                :is="item.to !== undefined ? routedLink : SmartLink"
                v-bind="linkAttrs(item)"
                :class="[
                  'flex min-h-touch items-center rounded-control border-l-2 px-3 text-body-lg no-underline text-ink hover:bg-surface-muted',
                  item.current ? 'border-accent font-bold' : 'border-transparent',
                  focusRing,
                ]"
              >
                {{ item.label }}
              </component>
            </li>
          </ul>
        </nav>
        <div class="flex flex-col items-stretch gap-2 p-4">
          <slot
            name="actions"
            placement="menu"
          />
        </div>
      </Drawer>
    </div>
  </header>
</template>
