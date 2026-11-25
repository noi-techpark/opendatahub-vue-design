<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { isInternalPath, useLinkComponent } from '../../../utils/link'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  /** Destination; an internal path uses the app's link component, anything else a plain anchor. */
  href: string
  /** Anchor target; a value other than `_self` forces a plain anchor, and `_blank` adds `rel="noopener noreferrer"` unless `rel` is passed. */
  target?: string
}>()

defineSlots<{
  /** Anchor content; the element is the router link or a plain anchor depending on `href`. */
  default?: () => unknown
}>()

const linkComponent = useLinkComponent()
const attrs = useAttrs()

// A new tab or a download must stay a real anchor even for an internal path.
const routed = computed(
  () =>
    linkComponent !== undefined &&
    isInternalPath(props.href) &&
    (!props.target || props.target === '_self') &&
    attrs.download === undefined,
)

const rel = computed(() => (attrs.rel as string | undefined) ?? (props.target === '_blank' ? 'noopener noreferrer' : undefined))
</script>

<template>
  <component
    :is="linkComponent"
    v-if="routed"
    v-bind="$attrs"
    :to="href"
  >
    <slot />
  </component>
  <a
    v-else
    v-bind="$attrs"
    :href="href"
    :target="target"
    :rel="rel"
  >
    <slot />
  </a>
</template>
