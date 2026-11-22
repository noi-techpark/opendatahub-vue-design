<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { stretchedLink } from '../../../utils/classes'
import SmartLink from '../../actions/SmartLink/SmartLink.vue'

defineProps<{
  /** Category line above the title, shown uppercase. */
  eyebrow: string
  /** Name of the use case, drawn as the card heading. */
  title: string
  /** Supporting paragraph under the title. */
  description?: string
  /** Destination of the card; the link label is stretched over the whole card, so the card is one click target. */
  href: string
  /** Call to action beside the arrow, e.g. "See the example"; also the link's accessible name. */
  linkLabel: string
  /** Opens in a new tab, for a target outside the platform. */
  external?: boolean
}>()
</script>

<template>
  <article class="relative flex h-full flex-col rounded-control bg-primary p-5 text-primary-on md:p-[21px]">
    <p class="text-tag uppercase tracking-widest">
      {{ eyebrow }}
    </p>
    <h3 class="mt-3 text-title-md">
      {{ title }}
    </h3>
    <p
      v-if="description"
      class="mt-4 text-body"
    >
      {{ description }}
    </p>
    <p class="mt-auto pt-6 text-eyebrow-lg uppercase tracking-widest">
      <SmartLink
        :href="href"
        :target="external ? '_blank' : undefined"
        :class="[stretchedLink, 'inline-flex items-center gap-1.5']"
      >
        {{ linkLabel }}
        <ArrowRight
          class="size-3.5"
          aria-hidden="true"
        />
      </SmartLink>
    </p>
  </article>
</template>
