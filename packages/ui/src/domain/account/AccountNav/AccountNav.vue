<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import { focusRing } from '../../../utils/classes'
import { useLinkComponent } from '../../../utils/link'
import Avatar from '../../../components/data-display/Avatar/Avatar.vue'
import SmartLink from '../../../components/actions/SmartLink/SmartLink.vue'

export interface AccountNavItem {
  /** Stable key of the item within the whole nav. */
  id: string
  /** Visible item text, truncated when too long for the sidebar. */
  label: string
  /** Plain URL, rendered as a normal anchor; ignored when `to` is set. */
  href?: string
  /** Router location, rendered through `linkAs` instead of an anchor. */
  to?: string | Record<string, unknown>
  /** Marks the page on screen: bold, `aria-current="page"`, and still a link when `later`. */
  current?: boolean
  /** Not built yet: shown muted with a badge and not a link, unless it is the current page. */
  later?: boolean
  /** Opens another tool; draws the arrow and gives the item a tool badge. */
  external?: boolean
  /** Two-letter mark of a tool, drawn in a square. */
  badge?: string
  /** Icon drawn before the label; ignored when `badge` is set. */
  icon?: Component
  /** Indents the item as a child of the one above it. */
  nested?: boolean
}

export interface AccountNavGroup {
  /** Stable key of the group. */
  id: string
  /** Heading of the group, also its accessible name; omit for an unlabelled group. */
  label?: string
  /** Entries of the group, top to bottom. */
  items: AccountNavItem[]
}

export interface AccountNavUser {
  /** Full name shown in the identity block; truncated when too long. */
  name: string
  /** Letters shown in the avatar, usually one or two. */
  initials: string
  /** Under the name, e.g. "Basic access · Individual". */
  summary?: string
}

const props = withDefaults(
  defineProps<{
    /** Sections of the sidebar in order; a group's `label` is drawn as its heading and names the section. */
    groups: AccountNavGroup[]
    /** Identity block at the bottom, under the footer; hidden when omitted. */
    user?: AccountNavUser
    /** Accessible name of the navigation landmark; pass a translation. */
    label?: string
    /** Badge on items that are not built yet (`later`); pass a translation. */
    laterLabel?: string
    /** Component for items that carry `to`; defaults to the one given to `provideLinkComponent`. */
    linkAs?: string | Component
  }>(),
  { label: 'Account', laterLabel: 'Later' },
)

const injectedLink = useLinkComponent()
const routedLink = computed(() => props.linkAs ?? injectedLink ?? 'a')

defineSlots<{
  /** Pinned to the bottom of the sidebar under a divider, above the identity block; drawn only when provided. */
  footer?: () => unknown
}>()

function isLink(item: AccountNavItem) {
  const hasTarget = item.href !== undefined || item.to !== undefined
  return hasTarget && (!item.later || item.current)
}

function linkAttrs(item: AccountNavItem) {
  return {
    ...(item.to !== undefined ? { to: item.to } : { href: item.href }),
    'aria-current': item.current ? 'page' : undefined,
  }
}

function itemClasses(item: AccountNavItem) {
  return [
    'flex min-h-[35.5px] items-center justify-between gap-2 rounded-control px-2 pointer-coarse:min-h-touch',
    item.nested ? 'pl-[22px] text-body' : 'text-ui',
    item.current ? 'bg-surface font-bold text-ink' : item.later ? 'text-ink-disabled' : 'text-ink hover:bg-surface',
  ]
}
</script>

<template>
  <nav
    :aria-label="label"
    class="flex min-h-full flex-col bg-surface-muted p-4"
  >
    <div class="flex flex-col gap-5">
      <section
        v-for="group in groups"
        :key="group.id"
        :aria-label="group.label"
      >
        <h2
          v-if="group.label"
          class="mb-1.5 px-2 text-eyebrow-md uppercase text-ink-muted"
        >
          {{ group.label }}
        </h2>
        <ul class="flex flex-col gap-px">
          <li
            v-for="item in group.items"
            :key="item.id"
          >
            <component
              :is="item.to !== undefined ? routedLink : SmartLink"
              v-if="isLink(item)"
              v-bind="linkAttrs(item)"
              :class="[itemClasses(item), focusRing]"
            >
              <span class="flex min-w-0 items-center gap-2.5">
                <span
                  v-if="item.badge"
                  class="inline-flex size-6 shrink-0 items-center justify-center rounded-control border-1.5 border-ink text-2xs font-bold leading-none"
                  aria-hidden="true"
                >{{ item.badge }}</span>
                <component
                  :is="item.icon"
                  v-else-if="item.icon"
                  class="size-5 shrink-0"
                  aria-hidden="true"
                />
                <span class="truncate">{{ item.label }}</span>
              </span>
              <span
                v-if="item.external"
                class="shrink-0 text-body-sm text-ink-muted"
                aria-hidden="true"
              >↗</span>
              <span
                v-else-if="item.later"
                class="shrink-0 text-tag uppercase leading-4 tracking-[0.04em] text-ink-subtle"
              >{{ laterLabel }}</span>
            </component>
            <span
              v-else
              :aria-disabled="item.current ? undefined : 'true'"
              :aria-current="item.current ? 'page' : undefined"
              :class="itemClasses(item)"
            >
              <span class="truncate">{{ item.label }}</span>
              <span class="shrink-0 text-tag uppercase leading-4 tracking-[0.04em] text-ink-subtle">{{ laterLabel }}</span>
            </span>
          </li>
        </ul>
      </section>
    </div>
    <div
      v-if="$slots.footer || user"
      class="mt-auto flex flex-col gap-4 border-t border-line px-2 pt-3"
    >
      <slot name="footer" />
      <div
        v-if="user"
        class="flex items-center gap-3"
        data-identity
      >
        <Avatar :initials="user.initials" />
        <div class="min-w-0">
          <p class="truncate text-body-lg font-bold">
            {{ user.name }}
          </p>
          <p
            v-if="user.summary"
            class="text-body-sm text-ink-muted"
          >
            {{ user.summary }}
          </p>
        </div>
      </div>
    </div>
  </nav>
</template>
