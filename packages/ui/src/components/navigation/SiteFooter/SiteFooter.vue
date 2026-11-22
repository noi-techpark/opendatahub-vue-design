<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import logoSrc from '../../../assets/odh-logo.svg'
import { container, focusRing } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

export interface FooterLink {
  /** Visible link text; also the link's key within its group, so keep it unique there. */
  label: string
  /** Link target; an internal path goes through the app's link component, anything else is a plain anchor (`mailto:` works). */
  href: string
  /** Leaves the platform: opens in a new tab and shows the arrow. */
  external?: boolean
  /** Bold and underlined, to single out the main link of a group. */
  emphasis?: boolean
}

export interface FooterGroup {
  /** Column heading; it also names that column's navigation landmark, so keep titles unique. */
  title: string
  /** Links of the column, top to bottom. */
  links: FooterLink[]
}

withDefaults(
  defineProps<{
    /** Link columns shown beside the logo block. */
    groups: FooterGroup[]
    /** Short sentence under the logo; omitted when empty. */
    tagline?: string
    /** Alt text of the logo; pass a translation. */
    logoAlt?: string
    /** Accessible name of the footer landmark; pass a translation. */
    label?: string
  }>(),
  { logoAlt: 'Open Data Hub', label: 'Footer' },
)
</script>

<template>
  <footer
    :aria-label="label"
    class="border-t border-line bg-surface"
  >
    <div :class="[container, 'grid gap-10 py-10 md:grid-cols-3 lg:grid-cols-[1.39fr_1fr_1fr_1fr] lg:gap-6 lg:py-12']">
      <div class="md:col-span-3 lg:col-span-1">
        <img
          :src="logoSrc"
          :alt="logoAlt"
          class="h-[42px] w-auto"
        >
        <p
          v-if="tagline"
          class="mt-3 text-body text-ink-muted"
        >
          {{ tagline }}
        </p>
      </div>
      <nav
        v-for="group in groups"
        :key="group.title"
        :aria-label="group.title"
      >
        <h2 class="text-body font-bold">
          {{ group.title }}
        </h2>
        <ul class="mt-3.5 flex flex-col gap-1">
          <li
            v-for="link in group.links"
            :key="link.label"
          >
            <SmartLink
              :href="link.href"
              :target="link.external ? '_blank' : undefined"
              :class="[
                'inline-flex min-h-6 items-center text-body pointer-coarse:min-h-touch',
                link.emphasis ? 'font-bold underline underline-offset-2' : 'hover:underline',
                focusRing,
              ]"
            >
              {{ link.label }}<template v-if="link.external">
                <span
                class="ml-1"
                aria-hidden="true"
              >↗</span>
              </template>
            </SmartLink>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
</template>
