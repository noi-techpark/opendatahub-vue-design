<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed } from 'vue'
import ActionMenu from '../../actions/ActionMenu/ActionMenu.vue'
import type { ActionMenuItem } from '../../actions/ActionMenu/ActionMenu.vue'
import Button from '../../actions/Button/Button.vue'
import Avatar from '../../data-display/Avatar/Avatar.vue'

export interface UserMenuUser {
  /** Full name shown beside the avatar. */
  name: string
  /** Letters shown in the avatar, usually one or two. */
  initials: string
}

export interface UserMenuTool {
  /** Stable identifier; also the list key, so keep it unique. */
  id: string
  /** Visible link text; pass a translation. */
  label: string
  /** Where the tool lives; only `http:` and `https:` URLs are shown, anything else is dropped. */
  url: string
}

const props = withDefaults(
  defineProps<{
    /** `bar` is the header on large screens, `menu` the stacked list in the small-screen drawer; use the `placement` of the header's `actions` slot. */
    placement: 'bar' | 'menu'
    /** The signed-in person; leave it out for an anonymous visitor, who gets a sign-in button instead. */
    user?: UserMenuUser
    /** The tools the person can open, in display order; links, not buttons, so they open in a new tab too. */
    tools?: UserMenuTool[]
    /** Target of the account link; left out when empty or not an `http:` or `https:` URL. */
    accountHref?: string
    /** Text of the sign-in button; pass a translation. */
    signInLabel?: string
    /** Text of the sign-out entry; pass a translation. */
    signOutLabel?: string
    /** Text of the account link; pass a translation. */
    accountLabel?: string
    /** Accessible name of the menu and its trigger; pass a translation. */
    menuLabel?: string
    /** Eyebrow above the tools in the stacked list; pass a translation. */
    toolsLabel?: string
    /** The whole sentence naming the person in the stacked list ("Signed in as Edda Editor"); pass a translation. */
    signedInLabel?: string
  }>(),
  {
    tools: () => [],
    signInLabel: 'Sign in',
    signOutLabel: 'Sign out',
    accountLabel: 'Account',
    menuLabel: 'User menu',
    toolsLabel: 'Tools',
  },
)

const emit = defineEmits<{
  /** Fires when an anonymous visitor asks to sign in. */
  signIn: []
  /** Fires when the person picks sign out. */
  signOut: []
}>()

// A tool's URL comes from outside the app; a `javascript:` or `data:` link would run in this page.
function isWebUrl(url: string): boolean {
  try {
    const { protocol } = new URL(url)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

const webTools = computed(() => props.tools.filter((tool) => isWebUrl(tool.url)))
const account = computed(() => (props.accountHref && isWebUrl(props.accountHref) ? props.accountHref : undefined))

const toolPrefix = 'tool:'

const items = computed<ActionMenuItem[]>(() => [
  ...webTools.value.map((tool) => ({
    value: `${toolPrefix}${tool.id}`,
    label: tool.label,
    href: tool.url,
  })),
  ...(account.value
    ? [
        {
          value: 'account',
          label: props.accountLabel,
          href: account.value,
          separated: webTools.value.length > 0,
        },
      ]
    : []),
  { value: 'signOut', label: props.signOutLabel, separated: true },
])

function select(value: string): void {
  if (value === 'signOut') emit('signOut')
}
</script>

<template>
  <Button
    v-if="!user"
    variant="primary"
    :block="placement === 'menu'"
    @click="emit('signIn')"
  >
    {{ signInLabel }}
  </Button>

  <div
    v-else-if="placement === 'bar'"
    class="flex items-center gap-2"
  >
    <Avatar
      :initials="user.initials"
      size="sm"
    />
    <span
      class="text-ui"
      data-testid="user-name"
    >{{ user.name }}</span>
    <ActionMenu
      :label="menuLabel"
      :items="items"
      orientation="horizontal"
      @select="select"
    />
  </div>

  <nav
    v-else
    :aria-label="menuLabel"
    class="flex flex-col gap-2"
  >
    <p
      class="mt-2 text-ui font-bold"
      data-testid="user-name"
    >
      {{ signedInLabel ?? `Signed in as ${user.name}` }}
    </p>
    <template v-if="webTools.length > 0">
      <p class="mt-2 text-eyebrow uppercase text-ink-muted">
        {{ toolsLabel }}
      </p>
      <ul class="flex flex-col gap-1">
        <li
          v-for="tool in webTools"
          :key="tool.id"
        >
          <Button
            variant="ghost"
            block
            :href="tool.url"
          >
            {{ tool.label }}
          </Button>
        </li>
      </ul>
    </template>
    <Button
      v-if="account"
      variant="ghost"
      block
      :href="account"
    >
      {{ accountLabel }}
    </Button>
    <Button
      variant="secondary"
      block
      @click="emit('signOut')"
    >
      {{ signOutLabel }}
    </Button>
  </nav>
</template>
